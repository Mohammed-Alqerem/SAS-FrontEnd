import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { teacherAttendanceStyles } from './TeacherAttendance.styles';

function serverMarkOf(entry) {
  if (entry.isAbsent === null || entry.isAbsent === undefined) {
    return null;
  }

  return entry.isAbsent ? 'absent' : 'present';
}

export function AttendanceRosterRow({
  entry,
  variant,
  isSaving,
  isDeleting,
  errorMessage,
  onSave,
  onDelete,
}) {
  const savedMark = serverMarkOf(entry);
  const [mark, setMark] = useState(savedMark);
  const [notes, setNotes] = useState(entry.notes ?? '');

  const isDirty = mark !== savedMark || notes.trim() !== (entry.notes ?? '').trim();
  const canSave = isDirty && Boolean(mark) && !isSaving;

  const studentCell = (
    <Box sx={teacherAttendanceStyles.studentCell}>
      <Typography variant="body2" fontWeight={700} noWrap>{entry.studentName}</Typography>
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
        {entry.studentUserName ? (
          <Typography variant="caption" color="text.secondary">@{entry.studentUserName}</Typography>
        ) : null}
        {entry.enrollmentStatus === 'Withdrawn' ? (
          <Chip size="small" color="error" label="Withdrawn" />
        ) : null}
        {entry.isExcused ? <Chip size="small" color="success" label="Excused" /> : null}
      </Box>
      {errorMessage ? (
        <Typography variant="caption" color="error">{errorMessage}</Typography>
      ) : null}
    </Box>
  );

  const markControl = (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={mark}
      onChange={(_event, nextMark) => {
        if (nextMark !== null) {
          setMark(nextMark);
        }
      }}
      aria-label={`Attendance mark for ${entry.studentName}`}
    >
      <ToggleButton value="present" sx={{ px: 1.75 }}>Present</ToggleButton>
      <ToggleButton value="absent" sx={{ px: 1.75 }}>Absent</ToggleButton>
    </ToggleButtonGroup>
  );

  const notesControl = (
    <TextField
      size="small"
      fullWidth
      placeholder="Notes (optional)"
      value={notes}
      onChange={(event) => setNotes(event.target.value)}
      slotProps={{ htmlInput: { maxLength: 500, 'aria-label': `Notes for ${entry.studentName}` } }}
    />
  );

  const actionControls = (
    <Box sx={teacherAttendanceStyles.rowActions}>
      <Tooltip title={entry.attendanceId ? 'Save changes' : 'Record attendance'}>
        <span>
          <IconButton
            color="primary"
            disabled={!canSave}
            aria-label={`Save attendance for ${entry.studentName}`}
            onClick={() => onSave(entry.studentId, { mark, notes })}
          >
            {isSaving ? <CircularProgress size={18} /> : <CheckRoundedIcon />}
          </IconButton>
        </span>
      </Tooltip>
      {entry.attendanceId ? (
        <Tooltip
          title={entry.hasExcuse
            ? 'Cannot remove — an excuse is attached to this record'
            : 'Remove attendance record'}
        >
          <span>
            <IconButton
              color="error"
              disabled={entry.hasExcuse || isDeleting}
              aria-label={`Remove attendance for ${entry.studentName}`}
              onClick={() => onDelete(entry.studentId, entry.attendanceId)}
            >
              {isDeleting ? <CircularProgress size={18} /> : <DeleteOutlineRoundedIcon />}
            </IconButton>
          </span>
        </Tooltip>
      ) : null}
    </Box>
  );

  if (variant === 'mobile') {
    return (
      <Box sx={teacherAttendanceStyles.mobileRow}>
        {studentCell}
        {markControl}
        {notesControl}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>{actionControls}</Box>
      </Box>
    );
  }

  return (
    <Box sx={teacherAttendanceStyles.row}>
      {studentCell}
      {markControl}
      {notesControl}
      {actionControls}
    </Box>
  );
}
