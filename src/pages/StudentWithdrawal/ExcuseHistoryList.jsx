import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { EXCUSE_STATUS_CHIP_COLOR } from '@/constants/withdrawal';
import { studentWithdrawalStyles } from './StudentWithdrawal.styles';

export function ExcuseHistoryList({
  excuses,
  formatDate,
  formatDateTime,
  formatFileSize,
  onDownloadDocument,
}) {
  if (excuses.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        You have not submitted an excuse for this withdrawal case yet.
      </Typography>
    );
  }

  return (
    <Box sx={studentWithdrawalStyles.excuseList}>
      {excuses.map((excuse) => (
        <Box key={excuse.id} sx={studentWithdrawalStyles.excuseItem}>
          <Box sx={studentWithdrawalStyles.excuseItemHeader}>
            <Typography variant="subtitle2" fontWeight={700}>
              Absence on {formatDate(excuse.attendanceDate)}
            </Typography>
            <Chip
              size="small"
              label={excuse.status}
              color={EXCUSE_STATUS_CHIP_COLOR[excuse.status] ?? 'default'}
            />
          </Box>

          <Typography variant="caption" color="text.secondary">
            Submitted {formatDateTime(excuse.submittedAtUtc)}
          </Typography>

          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {excuse.justification}
          </Typography>

          {excuse.decisionNote ? (
            <Typography variant="body2" color="text.secondary">
              Reviewer note: {excuse.decisionNote}
            </Typography>
          ) : null}

          {excuse.reviewedAtUtc ? (
            <Typography variant="caption" color="text.secondary">
              Reviewed {formatDateTime(excuse.reviewedAtUtc)}
            </Typography>
          ) : null}

          {excuse.documents.length > 0 ? (
            <Box sx={studentWithdrawalStyles.documentRow}>
              {excuse.documents.map((excuseDocument) => (
                <Button
                  key={excuseDocument.id}
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadRoundedIcon />}
                  onClick={() => onDownloadDocument(excuse.id, excuseDocument)}
                >
                  {excuseDocument.fileName} ({formatFileSize(excuseDocument.sizeBytes)})
                </Button>
              ))}
            </Box>
          ) : null}
        </Box>
      ))}
    </Box>
  );
}
