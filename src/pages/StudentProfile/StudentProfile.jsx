import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import BadgeIcon from '@mui/icons-material/Badge';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import EditIcon from '@mui/icons-material/Edit';
import EmailIcon from '@mui/icons-material/Email';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PhoneIcon from '@mui/icons-material/Phone';
import SchoolIcon from '@mui/icons-material/School';
import { TEACHER_COURSE_PALETTES } from '@/theme/theme';
import { FaceEnrollmentDialog } from './FaceEnrollmentDialog';
import { StudentProfileEditDialog } from './StudentProfileEditDialog';
import { studentProfileStyles } from './StudentProfile.styles';
import { useFaceEnrollment } from './useFaceEnrollment';
import { useStudentProfile } from './useStudentProfile';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length > 0
    ? parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('')
    : '?';
}

function formatJoinedDate(joinedAtUtc) {
  if (!joinedAtUtc) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(joinedAtUtc));
}

function StatisticCard({ icon, value, label, palette }) {
  return (
    <Card elevation={0} sx={studentProfileStyles.statisticCard}>
      <Box
        sx={{
          ...studentProfileStyles.statisticIcon,
          backgroundColor: palette.light,
          color: palette.main,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="h5" sx={{ color: palette.text, fontWeight: 800, lineHeight: 1 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {label}
        </Typography>
      </Box>
    </Card>
  );
}

function InformationItem({ icon, label, value }) {
  return (
    <Box sx={studentProfileStyles.informationItem}>
      <Box sx={studentProfileStyles.informationIcon}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
          {value || 'Not provided'}
        </Typography>
      </Box>
    </Box>
  );
}

export default function StudentProfile() {
  const {
    profile,
    profileDraft,
    validationErrors,
    isEditDialogOpen,
    isLoading,
    isSaving,
    errorMessage,
    saveErrorMessage,
    successMessage,
    profileFieldLimits,
    openEditDialog,
    closeEditDialog,
    updateDraftField,
    saveProfile,
    retryLoading,
    clearSuccessMessage,
  } = useStudentProfile();

  const {
    enrollment: faceEnrollment,
    photoUrl: facePhotoUrl,
    isDialogOpen: isFaceDialogOpen,
    isSubmitting: isFaceSubmitting,
    submitErrorMessage: faceSubmitErrorMessage,
    successMessage: faceSuccessMessage,
    openDialog: openFaceDialog,
    closeDialog: closeFaceDialog,
    submitPhoto: submitFacePhoto,
    clearSuccessMessage: clearFaceSuccessMessage,
  } = useFaceEnrollment();

  return (
    <Box sx={studentProfileStyles.root}>
      <Box>
        <Typography component="h1" variant="h5" sx={studentProfileStyles.pageTitle}>
          My Profile
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          View and manage your student information
        </Typography>
      </Box>

      {errorMessage ? (
        <Alert
          severity="error"
          action={!profile ? <Button color="inherit" onClick={retryLoading}>Try again</Button> : null}
        >
          {errorMessage}
        </Alert>
      ) : null}

      {isLoading ? (
        <Box sx={studentProfileStyles.loadingState}>
          <CircularProgress aria-label="Loading student profile" />
        </Box>
      ) : null}

      {profile && !isLoading ? (
        <>
          <Card elevation={0} sx={studentProfileStyles.heroCard}>
            <Box sx={studentProfileStyles.heroBanner} />
            <Box sx={studentProfileStyles.heroBody}>
              <Box sx={studentProfileStyles.avatarWrapper}>
                <Avatar src={facePhotoUrl || undefined} sx={studentProfileStyles.avatar}>
                  {getInitials(profile.name)}
                </Avatar>
                <Tooltip title={faceEnrollment?.isEnrolled ? 'Change profile photo' : 'Add a profile photo'}>
                  <IconButton
                    aria-label="Change profile photo"
                    onClick={openFaceDialog}
                    sx={studentProfileStyles.avatarPhotoButton}
                  >
                    <CameraAltRoundedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              <Box sx={studentProfileStyles.heroIdentity}>
                <Typography component="h2" variant="h5" fontWeight={800}>
                  {profile.name}
                </Typography>
                <Typography variant="body2" color="primary.dark" fontWeight={700} sx={{ mt: 0.5 }}>
                  {profile.grade || 'Student'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  @{profile.userName}
                </Typography>
                <Box sx={{ mt: 1 }}>
                  {faceEnrollment?.isEnrolled ? (
                    <Chip size="small" color="success" label="Face photo added" />
                  ) : (
                    <Chip
                      size="small"
                      color="warning"
                      variant="outlined"
                      label="Add a photo for attendance verification"
                      onClick={openFaceDialog}
                      sx={{ cursor: 'pointer' }}
                    />
                  )}
                </Box>
              </Box>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={openEditDialog}
                sx={studentProfileStyles.profileEditButton}
              >
                Edit Profile
              </Button>
            </Box>
          </Card>

          <Box sx={studentProfileStyles.statisticsGrid}>
            <StatisticCard
              icon={<MenuBookIcon />}
              value={profile.statistics.courseCount}
              label="Enrolled courses"
              palette={TEACHER_COURSE_PALETTES[0]}
            />
            <StatisticCard
              icon={<FactCheckIcon />}
              value={profile.statistics.totalSessions}
              label="Recorded sessions"
              palette={TEACHER_COURSE_PALETTES[1]}
            />
            <StatisticCard
              icon={<SchoolIcon />}
              value={`${Math.round(profile.statistics.attendanceRate)}%`}
              label="Attendance rate"
              palette={TEACHER_COURSE_PALETTES[3]}
            />
          </Box>

          <Card elevation={0} sx={studentProfileStyles.informationCard}>
            <Box sx={studentProfileStyles.cardHeader}>
              <BadgeIcon color="primary" />
              <Typography variant="subtitle1" fontWeight={800}>Personal Information</Typography>
            </Box>
            <Box sx={studentProfileStyles.informationGrid}>
              <InformationItem icon={<EmailIcon fontSize="small" />} label="Email" value={profile.email} />
              <InformationItem icon={<PhoneIcon fontSize="small" />} label="Phone" value={profile.phoneNumber} />
              <InformationItem icon={<SchoolIcon fontSize="small" />} label="Grade" value={profile.grade} />
              <InformationItem icon={<BadgeIcon fontSize="small" />} label="Username" value={profile.userName} />
              <InformationItem
                icon={<CalendarMonthIcon fontSize="small" />}
                label="Member since"
                value={formatJoinedDate(profile.joinedAtUtc)}
              />
            </Box>
          </Card>
        </>
      ) : null}

      <StudentProfileEditDialog
        open={isEditDialogOpen}
        profileDraft={profileDraft}
        validationErrors={validationErrors}
        fieldLimits={profileFieldLimits}
        isSaving={isSaving}
        saveErrorMessage={saveErrorMessage}
        onFieldChange={updateDraftField}
        onClose={closeEditDialog}
        onSave={saveProfile}
      />

      <FaceEnrollmentDialog
        open={isFaceDialogOpen}
        isEnrolled={Boolean(faceEnrollment?.isEnrolled)}
        isSubmitting={isFaceSubmitting}
        submitErrorMessage={faceSubmitErrorMessage}
        onClose={closeFaceDialog}
        onSubmit={submitFacePhoto}
      />

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={4000}
        onClose={clearSuccessMessage}
        message={successMessage}
      />

      <Snackbar
        open={Boolean(faceSuccessMessage)}
        autoHideDuration={4000}
        onClose={clearFaceSuccessMessage}
        message={faceSuccessMessage}
      />
    </Box>
  );
}
