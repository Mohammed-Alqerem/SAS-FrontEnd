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

function applyStatusColor(cell, isAbsent) {
  const palette = getAttendanceLevelPalette(isAbsent ? 0 : 100);
  cell.font = { bold: true, color: { argb: toArgb(palette.main) } };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: toArgb(palette.light) } };
  cell.alignment = { horizontal: 'center' };
}

function addAttendanceSheet(workbook, exportResponse) {
  const sheet = workbook.addWorksheet('Attendance');
  sheet.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Student Name', key: 'studentName', width: 26 },
    { header: 'Username', key: 'studentUserName', width: 20 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Excused', key: 'excused', width: 10 },
    { header: 'Mark Source', key: 'markSource', width: 14 },
    { header: 'Notes', key: 'notes', width: 32 },
  ];
  styleHeaderRow(sheet);

  if (exportResponse.rows.length === 0) {
    sheet.addRow({ date: 'No attendance records were found for this date range.' });
    return;
  }

  exportResponse.rows.forEach((row, rowIndex) => {
    const sheetRow = sheet.addRow({
      date: row.date,
      studentName: row.studentName,
      studentUserName: row.studentUserName || 'Unavailable',
      status: row.isAbsent ? 'Absent' : 'Present',
      excused: row.isExcused ? 'Yes' : 'No',
      markSource: row.markSource,
      notes: row.notes,
    });

    styleDataRow(sheetRow, rowIndex);
    applyStatusColor(sheetRow.getCell('status'), row.isAbsent);
  });

  sheet.autoFilter = { from: 'A1', to: 'G1' };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

export function buildAttendanceExportFileName({ courseCode, fromDate, toDate }, extension) {
  return `${courseCode}-attendance-${fromDate}-to-${toDate}.${extension}`;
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

export async function downloadAttendanceExportWorkbook(exportResponse) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Smart Attendance System';
  workbook.created = new Date();

  addAttendanceSheet(workbook, exportResponse);

  const buffer = await workbook.xlsx.writeBuffer();
  downloadWorkbookBuffer(buffer, buildAttendanceExportFileName(exportResponse, 'xlsx'));
}
