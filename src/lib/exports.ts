import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { AttendanceRecord, MarkRecord, StudentRecord } from './types';

export function exportAttendancePdf(schoolName: string, records: AttendanceRecord[]) {
  const doc = new jsPDF();
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, 210, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text(schoolName, 14, 12);
  doc.setFontSize(10);
  doc.text('Attendance Report', 14, 19);

  autoTable(doc, {
    startY: 32,
    head: [['Date', 'Student', 'Class', 'Section', 'Status', 'Remarks']],
    body: records.map((r) => [r.date, r.studentName, r.className, r.section, r.status.toUpperCase(), r.remarks || '—']),
    headStyles: { fillColor: [11, 31, 58] },
  });

  doc.save(`GHBS_Attendance_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportExcelSheet(filename: string, rows: Record<string, unknown>[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportStudentReportCardPdf(
  schoolName: string,
  student: StudentRecord,
  marks: MarkRecord[],
  attendancePct: number | null,
  trendLabel: string
) {
  const doc = new jsPDF();
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(223, 183, 78);
  doc.setFontSize(10);
  doc.text('OFFICIAL ACADEMIC REPORT CARD', 14, 11);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(schoolName, 14, 20);
  doc.setFontSize(9);
  doc.text(`Student: ${student.fullName} | Father: ${student.fatherName} | Admission: ${student.admissionNo}`, 14, 27);

  doc.setTextColor(11, 31, 58);
  doc.setFontSize(10);
  doc.text(`Class: ${student.className} - ${student.section}    Roll No: ${student.rollNo}`, 14, 42);
  doc.text(`Attendance: ${attendancePct !== null ? `${attendancePct}%` : 'No records'}    Trend: ${trendLabel}`, 14, 49);

  const totalObt = marks.reduce((s, m) => s + m.obtainedMarks, 0);
  const totalMax = marks.reduce((s, m) => s + m.maxMarks, 0);
  const overallPct = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : 0;

  autoTable(doc, {
    startY: 56,
    head: [['Assessment', 'Subject', 'Month', 'Obtained', 'Max', '%', 'Remarks']],
    body: marks.map((m) => [
      m.examTitle || m.examId,
      m.subject,
      m.academicMonth || '—',
      String(m.obtainedMarks),
      String(m.maxMarks),
      `${Math.round((m.obtainedMarks / Math.max(1, m.maxMarks)) * 100)}%`,
      m.teacherRemarks || '—',
    ]),
    foot: [['', 'Overall Total', '', String(totalObt), String(totalMax), totalMax > 0 ? `${overallPct}%` : '—', '']],
    headStyles: { fillColor: [11, 31, 58] },
    footStyles: { fillColor: [241, 245, 249], textColor: [11, 31, 58] },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 140;
  doc.setFontSize(9);
  doc.text('Class Teacher Signature: ____________________', 14, finalY + 24);
  doc.text('Principal Signature: ____________________', 125, finalY + 24);

  doc.save(`ReportCard_${student.admissionNo}_${student.fullName.replace(/\s+/g, '_')}.pdf`);
}

export function exportDigitalIdCardPdf(schoolName: string, student: StudentRecord) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [86, 54] });
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, 86, 15, 'F');
  doc.setFillColor(200, 155, 43);
  doc.rect(0, 15, 86, 1.2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(6.5);
  doc.text('STUDENT IDENTITY CARD', 43, 6, { align: 'center' });
  doc.setFontSize(7.5);
  doc.text(schoolName.slice(0, 48), 43, 11.5, { align: 'center' });

  doc.setTextColor(11, 31, 58);
  doc.setFontSize(10);
  doc.text(student.fullName, 6, 25);
  doc.setFontSize(7);
  doc.text(`Father: ${student.fatherName}`, 6, 30.5);
  doc.text(`Admission No: ${student.admissionNo}`, 6, 35.5);
  doc.text(`Class: ${student.className} (${student.section})  ·  Roll: ${student.rollNo}`, 6, 40.5);
  doc.text(`Status: ${student.status.toUpperCase()}`, 6, 45.5);
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('Authorized Digital ID · GHBS Jamal Din Wali', 43, 51, { align: 'center' });

  doc.save(`IDCard_${student.admissionNo}.pdf`);
}

export function exportCertificatePdf(schoolName: string, student: StudentRecord, title: string, reason: string) {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(2);
  doc.rect(10, 10, 277, 190);
  doc.setDrawColor(200, 155, 43);
  doc.setLineWidth(0.6);
  doc.rect(14, 14, 269, 182);

  doc.setTextColor(11, 31, 58);
  doc.setFontSize(18);
  doc.text(schoolName, 148.5, 42, { align: 'center' });
  doc.setTextColor(168, 131, 30);
  doc.setFontSize(12);
  doc.text(title.toUpperCase(), 148.5, 58, { align: 'center' });

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(13);
  doc.text('This is to certify that', 148.5, 84, { align: 'center' });
  doc.setFontSize(22);
  doc.setTextColor(11, 31, 58);
  doc.text(student.fullName, 148.5, 100, { align: 'center' });
  doc.setFontSize(12);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `son of ${student.fatherName}, Admission No. ${student.admissionNo}, ${student.className} (${student.section})`,
    148.5,
    114,
    { align: 'center' }
  );
  doc.text(reason, 148.5, 128, { align: 'center', maxWidth: 220 });

  doc.setFontSize(10);
  doc.text(`Date Issued: ${new Date().toISOString().slice(0, 10)}`, 32, 174);
  doc.text('Principal Signature: ______________________', 190, 174);

  doc.save(`Certificate_${student.admissionNo}.pdf`);
}
