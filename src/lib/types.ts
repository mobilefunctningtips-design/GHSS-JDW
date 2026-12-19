export type UserRole = 'admin' | 'teacher' | 'student' | 'parent' | 'staff' | 'pending';
export type Language = 'en' | 'ur';
export type ThemeMode = 'light' | 'dark';

export type PortalModule =
  | 'dashboard'
  | 'students'
  | 'analytics'
  | 'attendance'
  | 'meetings'
  | 'announcements'
  | 'holidays'
  | 'exams'
  | 'staff'
  | 'homework'
  | 'events'
  | 'notifications'
  | 'operations'
  | 'settings';

export interface UserProfile {
  uid: string;
  displayName: string;
  role: UserRole;
  preferredLang: Language;
  theme: ThemeMode;
  linkedStudentIds?: string[];
  staffId?: string;
  photoUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  fatherName: string;
  admissionNo: string;
  className: string;
  section: string;
  rollNo: string;
  dob?: string;
  admissionDate?: string;
  status: 'active' | 'promoted' | 'transferred' | 'withdrawn';
  parentUid?: string;
  parentEmail?: string;
  photoUrl?: string;
  phone?: string;
  parentPhone?: string;
  address?: string;
  createdBy: string;
}

export interface BehaviorRecord {
  id: string;
  studentId: string;
  type: 'commendation' | 'note' | 'warning';
  summary: string;
  date: string;
  recordedBy: string;
  recordedByName?: string;
}

export interface HistoryRecord {
  id: string;
  studentId: string;
  academicYear?: string;
  fromClass?: string;
  toClass?: string;
  action: 'admitted' | 'promoted' | 'transferred' | 'withdrawn';
  remarks?: string;
  date: string;
  recordedBy: string;
}

export interface StaffRecord {
  id: string;
  fullName: string;
  designation: string;
  department: 'faculty' | 'administration' | 'support';
  subject?: string;
  qualification?: string;
  joiningDate?: string;
  assignedClasses?: string[];
  scheduleSummary?: string;
  status: 'active' | 'on_leave';
  userId?: string;
  photoUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  section: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'leave';
  remarks?: string;
  parentUid?: string;
  markedBy: string;
}

export interface ExamRecord {
  id: string;
  title: string;
  type: 'class_test' | 'monthly' | 'midterm' | 'final';
  className: string;
  section?: string;
  subject: string;
  examDate: string;
  academicMonth?: string;
  maxMarks: number;
  createdBy: string;
}

export interface MarkRecord {
  id: string;
  examId: string;
  examTitle?: string;
  studentId: string;
  studentName: string;
  className: string;
  section?: string;
  subject: string;
  academicMonth?: string;
  weekLabel?: string;
  obtainedMarks: number;
  maxMarks: number;
  teacherRemarks?: string;
  parentUid?: string;
  enteredBy: string;
}

export interface HomeworkRecord {
  id: string;
  title: string;
  subject: string;
  className: string;
  section?: string;
  dueDate: string;
  instructions: string;
  attachmentUrl?: string;
  attachmentName?: string;
  createdBy: string;
  creatorName?: string;
}

export interface HomeworkSubmissionRecord {
  id: string;
  studentId: string;
  studentName: string;
  parentUid?: string;
  notes?: string;
  attachmentUrl?: string;
  status: 'submitted' | 'reviewed' | 'resubmit';
  feedback?: string;
  submittedBy: string;
}

export interface MeetingRecord {
  id: string;
  studentId: string;
  studentName: string;
  parentUid?: string;
  parentName?: string;
  teacherUid?: string;
  teacherName: string;
  scheduledDate: string;
  scheduledTime: string;
  purpose: string;
  status: 'requested' | 'scheduled' | 'completed' | 'cancelled';
  teacherNotes?: string;
  parentFeedback?: string;
  followUpDate?: string;
  requestedBy: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  category: 'general' | 'exam' | 'urgent' | 'closure' | 'event' | 'holiday';
  date: string;
  attachmentUrl?: string;
  isPinned: boolean;
  createdBy: string;
}

export interface HolidayRecord {
  id: string;
  title: string;
  titleUr?: string;
  startDate: string;
  endDate: string;
  category: 'national' | 'religious' | 'cultural' | 'vacation' | 'emergency';
  description?: string;
  confirmed: boolean;
  createdBy: string;
}

export interface EventRecord {
  id: string;
  title: string;
  category: 'sports' | 'annual' | 'competition' | 'trip' | 'celebration' | 'cultural';
  eventDate: string;
  location?: string;
  description: string;
  imageUrl?: string;
  createdBy: string;
}

export interface NotificationRecord {
  id: string;
  recipientUid: string;
  title: string;
  message: string;
  type: 'absence' | 'exam' | 'homework' | 'progress' | 'meeting' | 'holiday' | 'event' | 'notice';
  read: boolean;
  relatedId?: string;
  createdBy: string;
  createdAtLabel?: string;
}

export interface LibraryBookRecord {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  category?: string;
  totalCopies: number;
  availableCopies: number;
  issuedToName?: string;
  issuedToStudentId?: string;
  dueDate?: string;
  status: 'available' | 'issued';
}

export interface TimetableSlotRecord {
  id: string;
  className: string;
  section?: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  period: string;
  startTime?: string;
  endTime?: string;
  subject: string;
  teacherName?: string;
  room?: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  parentUid?: string;
  className: string;
  title: string;
  month?: string;
  amount: number;
  status: 'paid' | 'pending' | 'exempt';
  paidDate?: string;
  receiptNo?: string;
  createdBy: string;
}

export interface TransportRouteRecord {
  id: string;
  routeName: string;
  vehicleNo?: string;
  driverName?: string;
  contactPhone?: string;
  stops?: string;
  departureTime?: string;
  returnTime?: string;
}

export interface SchoolSettings {
  id: string;
  schoolName: string;
  academicYear: string;
  principalName?: string;
  address?: string;
  officePhone?: string;
  emergencyContacts?: string;
  demoDataSeeded?: boolean;
}

export interface SchoolDataset {
  students: StudentRecord[];
  staff: StaffRecord[];
  attendance: AttendanceRecord[];
  exams: ExamRecord[];
  marks: MarkRecord[];
  homework: HomeworkRecord[];
  meetings: MeetingRecord[];
  announcements: AnnouncementRecord[];
  holidays: HolidayRecord[];
  events: EventRecord[];
  notifications: NotificationRecord[];
  library: LibraryBookRecord[];
  timetables: TimetableSlotRecord[];
  fees: FeeRecord[];
  transport: TransportRouteRecord[];
  settings: SchoolSettings;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const SCHOOL_IMAGES = {
  crest: '/src/assets/images/ghbs_school_crest_1797663262738.jpg',
  campusHero: '/src/assets/images/ghbs_campus_hero_1797663263856.jpg',
  scienceEvent: '/src/assets/images/ghbs_science_event_1797663264161.jpg',
  sportsEvent: '/src/assets/images/ghbs_sports_event_1797663264099.jpg',
  libraryHall: '/src/assets/images/ghbs_library_hall_1797663265427.jpg',
};

export const CLASS_LIST = [
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'First Year (11)',
  'Second Year (12)',
];

export const SUBJECT_LIST = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
  'Urdu',
  'Islamiyat',
  'Pakistan Studies',
];
