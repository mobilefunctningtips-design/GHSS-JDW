import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  getDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, makeDocId, OperationType, BOOTSTRAPPED_ADMIN_EMAIL } from './firebase';
import { buildDemoDataset } from './demoData';
import type {
  AnnouncementRecord,
  AttendanceRecord,
  EventRecord,
  ExamRecord,
  FeeRecord,
  HolidayRecord,
  HomeworkRecord,
  LibraryBookRecord,
  MarkRecord,
  MeetingRecord,
  NotificationRecord,
  SchoolDataset,
  SchoolSettings,
  StaffRecord,
  StudentRecord,
  TimetableSlotRecord,
  TransportRouteRecord,
  UserProfile,
  UserRole,
} from './types';

function clamp(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string,
  photoUrl?: string
): Promise<UserProfile> {
  const userPath = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    const isBootstrapAdmin = email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    if (snap.exists()) {
      const data = snap.data() as Record<string, unknown>;
      return {
        uid,
        displayName: String(data.displayName || displayName || 'User'),
        role: (isBootstrapAdmin ? 'admin' : (data.role as UserRole)) || 'parent',
        preferredLang: data.preferredLang === 'ur' ? 'ur' : 'en',
        theme: data.theme === 'dark' ? 'dark' : 'light',
        linkedStudentIds: Array.isArray(data.linkedStudentIds) ? (data.linkedStudentIds as string[]) : [],
        photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : photoUrl,
        email,
      };
    }

    const assignedRole: UserRole = isBootstrapAdmin ? 'admin' : 'parent';
    const profilePayload: Record<string, unknown> = {
      uid,
      displayName: clamp(displayName || email.split('@')[0] || 'Portal User', 120),
      role: assignedRole,
      preferredLang: 'en',
      theme: 'light',
      linkedStudentIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoUrl && /^https?:\/\//.test(photoUrl)) {
      profilePayload.photoUrl = photoUrl.slice(0, 500);
    }

    await setDoc(ref, profilePayload);

    await setDoc(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email: clamp(email, 160),
      updatedAt: serverTimestamp(),
    });

    return {
      uid,
      displayName: String(profilePayload.displayName),
      role: assignedRole,
      preferredLang: 'en',
      theme: 'light',
      linkedStudentIds: [],
      photoUrl,
      email,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserPreferences(
  uid: string,
  updates: { displayName?: string; preferredLang?: 'en' | 'ur'; theme?: 'light' | 'dark' }
) {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName) payload.displayName = clamp(updates.displayName, 120);
    if (updates.preferredLang) payload.preferredLang = updates.preferredLang;
    if (updates.theme) payload.theme = updates.theme;
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function loadPortalDataset(user: UserProfile): Promise<SchoolDataset> {
  const isPrivileged = user.role === 'admin' || user.role === 'teacher' || user.role === 'staff';
  const uid = user.uid;

  async function safeList<T>(path: string, parentScoped = false): Promise<T[]> {
    try {
      const colRef = collection(db, path);
      const q = parentScoped
        ? query(colRef, where('parentUid', '==', uid), limit(120))
        : query(colRef, limit(120));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  async function safeNotifications(): Promise<NotificationRecord[]> {
    try {
      const colRef = collection(db, 'notifications');
      const q =
        user.role === 'admin'
          ? query(colRef, limit(80))
          : query(colRef, where('recipientUid', '==', uid), limit(80));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as NotificationRecord);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    }
  }

  async function safeMeetings(): Promise<MeetingRecord[]> {
    try {
      const colRef = collection(db, 'meetings');
      const q = isPrivileged
        ? query(colRef, limit(80))
        : query(colRef, where('parentUid', '==', uid), limit(80));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as MeetingRecord);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'meetings');
    }
  }

  async function safeSettings(): Promise<SchoolSettings> {
    try {
      const snap = await getDoc(doc(db, 'settings', 'school_config'));
      if (snap.exists()) {
        return { id: snap.id, ...(snap.data() as Omit<SchoolSettings, 'id'>) };
      }
      return {
        id: 'school_config',
        schoolName: 'Government Higher Boys Secondary School Jamal Din Wali',
        academicYear: '2026–2027',
        address: 'Jamal Din Wali, District Rahim Yar Khan, Punjab',
        emergencyContacts: 'Rescue 1122 | Police 15',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'settings/school_config');
    }
  }

  async function safeStaff(): Promise<StaffRecord[]> {
    try {
      const colRef = collection(db, 'staff');
      const q = isPrivileged
        ? query(colRef, limit(120))
        : query(colRef, where('status', '==', 'active'), limit(120));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as StaffRecord);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'staff');
    }
  }

  async function safeHolidays(): Promise<HolidayRecord[]> {
    try {
      const colRef = collection(db, 'holidays');
      const q =
        user.role === 'admin'
          ? query(colRef, limit(120))
          : query(colRef, where('confirmed', '==', true), limit(120));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as HolidayRecord);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'holidays');
    }
  }

  const [
    students,
    staff,
    attendance,
    exams,
    marks,
    homework,
    meetings,
    announcements,
    holidays,
    events,
    notifications,
    library,
    timetables,
    fees,
    transport,
    settings,
  ] = await Promise.all([
    safeList<StudentRecord>('students', !isPrivileged),
    safeStaff(),
    safeList<AttendanceRecord>('attendance', !isPrivileged),
    safeList<ExamRecord>('exams', false),
    safeList<MarkRecord>('marks', !isPrivileged),
    safeList<HomeworkRecord>('homework', false),
    safeMeetings(),
    safeList<AnnouncementRecord>('announcements', false),
    safeHolidays(),
    safeList<EventRecord>('events', false),
    safeNotifications(),
    safeList<LibraryBookRecord>('library', false),
    safeList<TimetableSlotRecord>('timetables', false),
    safeList<FeeRecord>('fees', user.role !== 'admin'),
    safeList<TransportRouteRecord>('transport', false),
    safeSettings(),
  ]);

  return {
    students,
    staff,
    attendance,
    exams,
    marks,
    homework,
    meetings,
    announcements,
    holidays,
    events,
    notifications,
    library,
    timetables,
    fees,
    transport,
    settings,
  };
}

export async function createStudentRecord(uid: string, input: Omit<StudentRecord, 'id' | 'createdBy'>): Promise<string> {
  const id = makeDocId('stu');
  try {
    await setDoc(doc(db, 'students', id), {
      fullName: clamp(input.fullName, 120),
      fatherName: clamp(input.fatherName, 120),
      admissionNo: clamp(input.admissionNo, 40),
      className: clamp(input.className, 40),
      section: clamp(input.section, 20),
      rollNo: clamp(input.rollNo, 20),
      dob: clamp(input.dob, 20),
      admissionDate: clamp(input.admissionDate, 20),
      status: input.status,
      parentUid: clamp(input.parentUid, 128),
      parentEmail: clamp(input.parentEmail, 160),
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (input.phone || input.parentPhone || input.address) {
      await setDoc(doc(db, 'students', id, 'private', 'contact'), {
        studentId: id,
        phone: clamp(input.phone, 40),
        parentPhone: clamp(input.parentPhone, 40),
        address: clamp(input.address, 300),
        parentUid: clamp(input.parentUid, 128),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `students/${id}`);
  }
}

export async function promoteStudentRecord(studentId: string, newClassName: string, newSection: string, uid: string, oldClass: string) {
  try {
    await updateDoc(doc(db, 'students', studentId), {
      className: clamp(newClassName, 40),
      section: clamp(newSection, 20),
      status: 'active',
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'students', studentId, 'history', makeDocId('his')), {
      studentId,
      academicYear: '2026–2027',
      fromClass: clamp(oldClass, 40),
      toClass: clamp(newClassName, 40),
      action: 'promoted',
      remarks: `Promoted from ${oldClass} to ${newClassName} (${newSection})`,
      date: new Date().toISOString().slice(0, 10),
      recordedBy: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `students/${studentId}`);
  }
}

export async function removeDocument(col: string, id: string) {
  try {
    await deleteDoc(doc(db, col, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${col}/${id}`);
  }
}

export async function markAttendanceRecord(uid: string, input: Omit<AttendanceRecord, 'id' | 'markedBy'>): Promise<string> {
  const safeDate = input.date.replace(/[^0-9-]/g, '');
  const id = `att_${input.studentId}_${safeDate}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  try {
    await setDoc(doc(db, 'attendance', id), {
      studentId: input.studentId,
      studentName: clamp(input.studentName, 120),
      className: clamp(input.className, 40),
      section: clamp(input.section, 20),
      date: safeDate,
      status: input.status,
      remarks: clamp(input.remarks, 300),
      parentUid: clamp(input.parentUid, 128),
      markedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.status === 'absent' && input.parentUid) {
      const nId = makeDocId('ntf');
      await setDoc(doc(db, 'notifications', nId), {
        recipientUid: input.parentUid,
        title: 'Student Absence Alert',
        message: `${input.studentName} (${input.className}-${input.section}) was marked absent on ${safeDate}.`,
        type: 'absence',
        read: false,
        relatedId: input.studentId,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `attendance/${id}`);
  }
}

export async function createExamRecord(uid: string, input: Omit<ExamRecord, 'id' | 'createdBy'>): Promise<string> {
  const id = makeDocId('exm');
  try {
    await setDoc(doc(db, 'exams', id), {
      title: clamp(input.title, 140),
      type: input.type,
      className: clamp(input.className, 40),
      section: clamp(input.section, 20),
      subject: clamp(input.subject, 80),
      examDate: clamp(input.examDate, 20),
      academicMonth: clamp(input.academicMonth, 20),
      maxMarks: Math.max(1, Math.min(1200, Number(input.maxMarks) || 100)),
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `exams/${id}`);
  }
}

export async function saveMarkRecord(uid: string, input: Omit<MarkRecord, 'id' | 'enteredBy'>): Promise<string> {
  const id = makeDocId('mrk');
  const maxMarks = Math.max(1, Math.min(1200, Number(input.maxMarks) || 100));
  const obtainedMarks = Math.max(0, Math.min(maxMarks, Number(input.obtainedMarks) || 0));
  try {
    await setDoc(doc(db, 'marks', id), {
      examId: input.examId,
      examTitle: clamp(input.examTitle, 140),
      studentId: input.studentId,
      studentName: clamp(input.studentName, 120),
      className: clamp(input.className, 40),
      section: clamp(input.section, 20),
      subject: clamp(input.subject, 80),
      academicMonth: clamp(input.academicMonth, 20),
      weekLabel: clamp(input.weekLabel, 20),
      obtainedMarks,
      maxMarks,
      teacherRemarks: clamp(input.teacherRemarks, 400),
      parentUid: clamp(input.parentUid, 128),
      enteredBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `marks/${id}`);
  }
}

export async function createGenericDoc(col: string, prefix: string, data: Record<string, unknown>): Promise<string> {
  const id = makeDocId(prefix);
  try {
    await setDoc(doc(db, col, id), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${col}/${id}`);
  }
}

export async function updateGenericDoc(col: string, id: string, data: Record<string, unknown>) {
  try {
    await updateDoc(doc(db, col, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${col}/${id}`);
  }
}

export async function markNotificationRead(id: string) {
  try {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

export async function updateSchoolSettings(uid: string, settings: SchoolSettings) {
  try {
    await setDoc(doc(db, 'settings', 'school_config'), {
      schoolName: clamp(settings.schoolName, 160),
      academicYear: clamp(settings.academicYear, 40),
      principalName: clamp(settings.principalName, 120),
      address: clamp(settings.address, 240),
      officePhone: clamp(settings.officePhone, 40),
      emergencyContacts: clamp(settings.emergencyContacts, 1000),
      demoDataSeeded: Boolean(settings.demoDataSeeded),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/school_config');
  }
}

export async function loadAllUsersForAdmin(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleByAdmin(targetUid: string, role: UserRole) {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function seedSampleDatasetToFirestore(adminUid: string) {
  const sample = buildDemoDataset();
  const batch = writeBatch(db);
  const now = serverTimestamp();

  // Strictly capped <= 5 records per collection for Quota Efficiency
  sample.students.slice(0, 5).forEach((s) => {
    const { id, phone, parentPhone, address, ...rest } = s;
    void phone; void parentPhone; void address;
    batch.set(doc(db, 'students', id), { ...rest, parentUid: adminUid, createdBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.staff.slice(0, 5).forEach((s) => {
    const { id, email, phone, address, ...rest } = s;
    void email; void phone; void address;
    batch.set(doc(db, 'staff', id), { ...rest, createdAt: now, updatedAt: now });
  });
  sample.holidays.slice(0, 6).forEach((h) => {
    const { id, ...rest } = h;
    batch.set(doc(db, 'holidays', id), { ...rest, createdBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.announcements.slice(0, 3).forEach((a) => {
    const { id, ...rest } = a;
    batch.set(doc(db, 'announcements', id), { ...rest, createdBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.events.slice(0, 3).forEach((e) => {
    const { id, ...rest } = e;
    batch.set(doc(db, 'events', id), { ...rest, createdBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.exams.slice(0, 4).forEach((e) => {
    const { id, ...rest } = e;
    batch.set(doc(db, 'exams', id), { ...rest, createdBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.marks.slice(0, 6).forEach((m) => {
    const { id, ...rest } = m;
    batch.set(doc(db, 'marks', id), { ...rest, parentUid: adminUid, enteredBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.attendance.slice(0, 5).forEach((a) => {
    const { id, ...rest } = a;
    batch.set(doc(db, 'attendance', id), { ...rest, parentUid: adminUid, markedBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.homework.slice(0, 3).forEach((h) => {
    const { id, ...rest } = h;
    batch.set(doc(db, 'homework', id), { ...rest, createdBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.meetings.slice(0, 2).forEach((m) => {
    const { id, ...rest } = m;
    batch.set(doc(db, 'meetings', id), { ...rest, parentUid: adminUid, requestedBy: adminUid, createdAt: now, updatedAt: now });
  });
  sample.library.slice(0, 3).forEach((l) => {
    const { id, ...rest } = l;
    batch.set(doc(db, 'library', id), { ...rest, createdAt: now, updatedAt: now });
  });
  sample.timetables.slice(0, 4).forEach((t) => {
    const { id, ...rest } = t;
    batch.set(doc(db, 'timetables', id), { ...rest, createdAt: now, updatedAt: now });
  });
  sample.transport.slice(0, 2).forEach((tr) => {
    const { id, ...rest } = tr;
    batch.set(doc(db, 'transport', id), { ...rest, createdAt: now, updatedAt: now });
  });
  batch.set(doc(db, 'settings', 'school_config'), {
    ...sample.settings,
    demoDataSeeded: true,
    updatedBy: adminUid,
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed_sample');
  }
}
