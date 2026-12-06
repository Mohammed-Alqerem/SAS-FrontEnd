import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';

function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function ExportAttendanceDialog({
  open,
  isExporting,
  errorMessage,
  onClose,
  onExport,
}) {
  const [fromDate, setFromDate] = useState(todayIsoDate);
  const [toDate, setToDate] = useState(todayIsoDate);
  const [format, setFormat] = useState('xlsx');

  const isRangeValid = Boolean(fromDate) && Boolean(toDate) && fromDate <= toDate;

  return (
    <Dialog open={open} onClose={isExporting ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle fontWeight={800}>Export attendance</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
          <TextField
            type="date"
            label="From"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <TextField
            type="date"
            label="To"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            error={Boolean(fromDate) && Boolean(toDate) && fromDate > toDate}
            helperText={fromDate > toDate ? 'The end date must not be before the start date.' : ' '}
            fullWidth
          />
          <TextField
            select
            label="Format"
            value={format}
            onChange={(event) => setFormat(event.target.value)}
            fullWidth
          >
            <MenuItem value="xlsx">Excel workbook (.xlsx)</MenuItem>
            <MenuItem value="csv">CSV file (.csv)</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={isExporting}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!isRangeValid || isExporting}
          startIcon={isExporting ? <CircularProgress size={16} color="inherit" /> : <DownloadRoundedIcon />}
          onClick={() => onExport({ fromDate, toDate, format })}
        >
          {isExporting ? 'Exporting…' : 'Export'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
