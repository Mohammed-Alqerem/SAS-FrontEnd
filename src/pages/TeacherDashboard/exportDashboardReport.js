import ExcelJS from 'exceljs';
import { getAttendanceLevelPalette } from '@/theme/theme';

const BRAND_HEADER_ARGB = 'FF137FEC';
const HEADER_TEXT_ARGB = 'FFFFFFFF';
const ZEBRA_ROW_ARGB = 'FFF8FAFC';
const BORDER_ARGB = 'FFE2E8F0';

const THIN_BORDER = Object.freeze({
  top: { style: 'thin', color: { argb: BORDER_ARGB } },
  left: { style: 'thin', color: { argb: BORDER_ARGB } },
  bottom: { style: 'thin', color: { argb: BORDER_ARGB } },
  right: { style: 'thin', color: { argb: BORDER_ARGB } },
});

function toArgb(hexColor) {
  return `FF${hexColor.replace('#', '').toUpperCase()}`;
}

function styleHeaderRow(sheet) {
  const headerRow = sheet.getRow(1);
  headerRow.height = 20;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: HEADER_TEXT_ARGB } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_HEADER_ARGB } };
    cell.alignment = { vertical: 'middle' };
    cell.border = THIN_BORDER;
  });
}

function styleDataRow(row, rowIndex) {
  const isEvenRow = rowIndex % 2 === 0;
  row.eachCell((cell) => {
    cell.border = THIN_BORDER;
    if (isEvenRow) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA_ROW_ARGB } };
    }
  });
}

function applyAttendanceRateColor(cell, attendanceRate) {
  const palette = getAttendanceLevelPalette(attendanceRate);
  cell.font = { bold: true, color: { argb: toArgb(palette.main) } };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: toArgb(palette.light) } };
  cell.alignment = { horizontal: 'center' };
}

function addOverviewSheet(workbook, { summary, atRiskAttendanceThreshold, selectedCourse }) {
  const sheet = workbook.addWorksheet('Overview');
  sheet.columns = [
    { header: 'Metric', key: 'metric', width: 32 },
    { header: 'Value', key: 'value', width: 28 },
  ];
  styleHeaderRow(sheet);

  const averageAttendanceRate = Math.round(summary.averageAttendanceRate);
  const overviewRows = [
    { metric: 'Generated', value: new Date().toLocaleString() },
    {
      metric: 'Course Filter',
      value: selectedCourse ? `${selectedCourse.code} – ${selectedCourse.name}` : 'All Courses',
    },
    { metric: 'Total Students', value: summary.totalStudents },
    {
      metric: 'Average Attendance Rate',
      value: `${averageAttendanceRate}%`,
      highlightRate: averageAttendanceRate,
    },
    { metric: 'At-Risk Enrollments', value: summary.atRiskStudentCount, highlightRate: 0 },
    { metric: 'At-Risk Threshold', value: `${atRiskAttendanceThreshold}%` },
    { metric: 'Total Recorded Sessions', value: summary.totalSessions },
  ];

  overviewRows.forEach((overviewRow, rowIndex) => {
    const row = sheet.addRow({ metric: overviewRow.metric, value: overviewRow.value });
    styleDataRow(row, rowIndex);
    row.getCell('metric').font = { bold: true };

    if (overviewRow.highlightRate !== undefined) {
      applyAttendanceRateColor(row.getCell('value'), overviewRow.highlightRate);
    }
  });
}

function addCoursePerformanceSheet(workbook, courses) {
  const sheet = workbook.addWorksheet('Course Performance');
  sheet.columns = [
    { header: 'Course Code', key: 'code', width: 16 },
    { header: 'Course Name', key: 'name', width: 32 },
    { header: 'Students', key: 'studentCount', width: 12 },
    { header: 'Attendance Rate (%)', key: 'attendanceRate', width: 20 },
  ];
  styleHeaderRow(sheet);

  if (courses.length === 0) {
    sheet.addRow({ code: 'No course data is available for this view.' });
    return;
  }

  courses.forEach((course, courseIndex) => {
    const attendanceRate = Math.round(course.attendanceRate);
    const row = sheet.addRow({
      code: course.code,
      name: course.name,
      studentCount: course.studentCount,
      attendanceRate,
    });

    styleDataRow(row, courseIndex);
    row.getCell('studentCount').alignment = { horizontal: 'center' };
    applyAttendanceRateColor(row.getCell('attendanceRate'), attendanceRate);
  });

  sheet.autoFilter = { from: 'A1', to: 'D1' };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function addStudentsNeedingAttentionSheet(workbook, atRiskStudents) {
  const sheet = workbook.addWorksheet('Students Needing Attention');
  sheet.columns = [
    { header: 'Student Name', key: 'name', width: 24 },
    { header: 'Username', key: 'userName', width: 20 },
    { header: 'Course Code', key: 'courseCode', width: 14 },
    { header: 'Course Name', key: 'courseName', width: 28 },
    { header: 'Present Records', key: 'presentRecords', width: 16 },
    { header: 'Total Records', key: 'attendanceRecords', width: 14 },
    { header: 'Attendance Rate (%)', key: 'attendanceRate', width: 18 },
    { header: 'Status', key: 'status', width: 14 },
  ];
  styleHeaderRow(sheet);

  if (atRiskStudents.length === 0) {
    sheet.addRow({ name: 'No students are currently below the attendance threshold.' });
    return;
  }

  const atRiskPalette = getAttendanceLevelPalette(0);

  atRiskStudents.forEach((student, studentIndex) => {
    const attendanceRate = Math.round(student.attendanceRate);
    const row = sheet.addRow({
      name: student.name,
      userName: student.userName || 'Unavailable',
      courseCode: student.courseCode,
      courseName: student.courseName,
      presentRecords: student.presentRecords,
      attendanceRecords: student.attendanceRecords,
      attendanceRate,
      status: 'At Risk',
    });

    styleDataRow(row, studentIndex);
    applyAttendanceRateColor(row.getCell('attendanceRate'), attendanceRate);

    const statusCell = row.getCell('status');
    statusCell.font = { bold: true, color: { argb: toArgb(atRiskPalette.main) } };
    statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: toArgb(atRiskPalette.light) } };
    statusCell.alignment = { horizontal: 'center' };
  });

  sheet.autoFilter = { from: 'A1', to: 'H1' };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function buildExportFileName(selectedCourse) {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const courseSegment = selectedCourse ? selectedCourse.code : 'all-courses';
  return `teacher-dashboard-${courseSegment}-${dateStamp}.xlsx`;
}

function downloadWorkbookBuffer(buffer, fileName) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const downloadUrl = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = downloadUrl;
  downloadLink.download = fileName;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(downloadUrl);
}

export async function downloadTeacherDashboardWorkbook({
  summary,
  atRiskAttendanceThreshold,
  selectedCourse,
  courses,
  atRiskStudents,
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Smart Attendance System';
  workbook.created = new Date();

  addOverviewSheet(workbook, { summary, atRiskAttendanceThreshold, selectedCourse });
  addCoursePerformanceSheet(workbook, courses);
  addStudentsNeedingAttentionSheet(workbook, atRiskStudents);

  const buffer = await workbook.xlsx.writeBuffer();
  downloadWorkbookBuffer(buffer, buildExportFileName(selectedCourse));
}
