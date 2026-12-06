import { useState } from 'react';
import { downloadAndSaveFile } from '@/api/downloadBlob';
import { getCourseAttendanceExport } from '@/api/teacherAttendance.service';
import { buildAttendanceExportFileName, downloadAttendanceExportWorkbook } from './exportAttendanceReport';

function getErrorMessage(requestError, fallbackMessage) {
  if (requestError.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  return requestError.response?.data?.detail
    ?? requestError.response?.data?.title
    ?? fallbackMessage;
}

export function useAttendanceExport(courseId, courseCode) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportErrorMessage, setExportErrorMessage] = useState('');

  async function exportAttendance({ fromDate, toDate, format }) {
    setIsExporting(true);
    setExportErrorMessage('');

    try {
      if (format === 'csv') {
        const queryString = new URLSearchParams({ from: fromDate, to: toDate, format: 'csv' }).toString();
        await downloadAndSaveFile({
          url: `api/Teacher/courses/${courseId}/attendance/export?${queryString}`,
          fileName: buildAttendanceExportFileName({ courseCode, fromDate, toDate }, 'csv'),
        });
      } else {
        const exportResponse = await getCourseAttendanceExport({ courseId, from: fromDate, to: toDate });
        await downloadAttendanceExportWorkbook(exportResponse);
      }

      setIsDialogOpen(false);
    } catch (requestError) {
      setExportErrorMessage(getErrorMessage(
        requestError,
        'The attendance report could not be exported. Please try again.',
      ));
    } finally {
      setIsExporting(false);
    }
  }

  return {
    isDialogOpen,
    isExporting,
    exportErrorMessage,
    openExportDialog: () => {
      setExportErrorMessage('');
      setIsDialogOpen(true);
    },
    closeExportDialog: () => setIsDialogOpen(false),
    exportAttendance,
  };
}
