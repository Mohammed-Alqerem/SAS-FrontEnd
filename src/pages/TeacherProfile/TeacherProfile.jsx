import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ContactPageIcon from '@mui/icons-material/ContactPage';
import EditIcon from '@mui/icons-material/Edit';
import EmailIcon from '@mui/icons-material/Email';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import GroupsIcon from '@mui/icons-material/Groups';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import SchoolIcon from '@mui/icons-material/School';
import {
  TEACHER_AVATAR_PALETTES,
  TEACHER_COURSE_PALETTES,
} from '@/theme/theme';
import { TeacherProfileEditDialog } from './TeacherProfileEditDialog';
import { teacherProfileStyles } from './TeacherProfile.styles';
import { useTeacherProfile } from './useTeacherProfile';

const profilePalette = TEACHER_COURSE_PALETTES[0];
const secondaryProfilePalette = TEACHER_COURSE_PALETTES[1];

function getInitials(name) {
  const nameParts = name.trim().split(/\s+/).filter(Boolean);

  if (nameParts.length === 0) {
    return '?';
  }

  return nameParts
    .slice(0, 2)
    .map((namePart) => namePart.charAt(0).toUpperCase())
    .join('');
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

function ContactRow({ icon, label, value }) {
  return (
    <Box sx={teacherProfileStyles.contactRow}>
      <Box sx={teacherProfileStyles.contactIcon}>{icon}</Box>
      <Box>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}
        >
          {label}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          {value || 'Not provided'}
        </Typography>
      </Box>
    </Box>
  );
}

function StatisticCard({ icon, value, label, palette }) {
  return (
    <Card elevation={0} sx={teacherProfileStyles.statisticCard}>
      <Box
        sx={{
          ...teacherProfileStyles.statisticIcon,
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

export default function TeacherProfile() {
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
  } = useTeacherProfile();

  const contactRows = profile ? [
    { icon: <EmailIcon fontSize="small" />, label: 'Email', value: profile.email },
    { icon: <PhoneIcon fontSize="small" />, label: 'Phone', value: profile.phoneNumber },
    { icon: <LocationOnIcon fontSize="small" />, label: 'Office', value: profile.officeLocation },
    { icon: <AccessTimeIcon fontSize="small" />, label: 'Office Hours', value: profile.officeHours },
    { icon: <CalendarMonthIcon fontSize="small" />, label: 'Joined', value: formatJoinedDate(profile.joinedAtUtc) },
  ] : [];

  return (
    <Box sx={teacherProfileStyles.root}>
      <Box>
        <Typography component="h1" variant="h5" sx={teacherProfileStyles.pageTitle}>
          My Profile
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Manage your personal information and preferences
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
        <Box sx={teacherProfileStyles.loadingState}>
          <CircularProgress aria-label="Loading teacher profile" />
        </Box>
      ) : null}

      {profile && !isLoading ? (
        <>
          <Card elevation={0} sx={teacherProfileStyles.heroCard}>
            <Box
              sx={{
                ...teacherProfileStyles.heroBanner,
                background: `linear-gradient(135deg, ${profilePalette.main}, ${secondaryProfilePalette.main})`,
              }}
            />
            <Box sx={teacherProfileStyles.heroBody}>
              <Box sx={teacherProfileStyles.avatarWrapper}>
                <Box
                  sx={{
                    ...teacherProfileStyles.avatarRing,
                    background: `linear-gradient(135deg, ${profilePalette.main}, ${secondaryProfilePalette.main})`,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 96,
                      height: 96,
                      backgroundColor: profilePalette.main,
                      border: '3px solid #fff',
                      color: '#fff',
                      fontSize: '1.7rem',
                      fontWeight: 800,
                    }}
                  >
                    {getInitials(profile.name)}
                  </Avatar>
                </Box>
                <Box component="span" sx={teacherProfileStyles.onlineIndicator} title="Online" />
              </Box>
              <Box sx={teacherProfileStyles.heroIdentity}>
                <Typography component="h2" variant="h5" sx={{ fontWeight: 800 }}>
                  {profile.name}
                </Typography>
                <Typography variant="body2" sx={{ color: profilePalette.text, fontWeight: 600, mt: 0.5 }}>
                  {[profile.professionalTitle, profile.department].filter(Boolean).join(' · ')}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  @{profile.userName}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={openEditDialog}
                sx={teacherProfileStyles.profileEditButton}
              >
                Edit Profile
              </Button>
            </Box>
          </Card>

          <Box sx={teacherProfileStyles.statisticsGrid}>
            <StatisticCard
              icon={<SchoolIcon />}
              value={profile.statistics.courseCount}
              label="Assigned courses"
              palette={TEACHER_COURSE_PALETTES[0]}
            />
            <StatisticCard
              icon={<GroupsIcon />}
              value={profile.statistics.studentCount}
              label="Distinct students"
              palette={TEACHER_COURSE_PALETTES[1]}
            />
            <StatisticCard
              icon={<FactCheckIcon />}
              value={`${Math.round(profile.statistics.averageAttendanceRate)}%`}
              label="Average attendance"
              palette={TEACHER_COURSE_PALETTES[3]}
            />
          </Box>

          <Box sx={teacherProfileStyles.informationGrid}>
            <Card elevation={0} sx={teacherProfileStyles.contentCard}>
              <Box sx={teacherProfileStyles.cardHeader}>
                <ContactPageIcon color="primary" />
                <Typography variant="subtitle1" fontWeight={700}>Contact Information</Typography>
              </Box>
              <Box sx={teacherProfileStyles.contactList}>
                {contactRows.map((contactRow) => (
                  <ContactRow key={contactRow.label} {...contactRow} />
                ))}
              </Box>
            </Card>

            <Card elevation={0} sx={teacherProfileStyles.contentCard}>
              <Box sx={teacherProfileStyles.cardHeader}>
                <PersonIcon color="primary" />
                <Typography variant="subtitle1" fontWeight={700}>
                  About Me
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
                {profile.bio || 'No biography has been added yet.'}
              </Typography>
            </Card>

            <Card
              elevation={0}
              sx={{ ...teacherProfileStyles.contentCard, ...teacherProfileStyles.expertiseCard }}
            >
              <Box sx={teacherProfileStyles.cardHeader}>
                <SchoolIcon color="primary" />
                <Typography variant="subtitle1" fontWeight={700}>Areas of Expertise</Typography>
              </Box>
              <Box sx={teacherProfileStyles.expertiseList}>
                {profile.expertise.length > 0 ? profile.expertise.map((expertise, expertiseIndex) => {
                  const expertisePalette = TEACHER_AVATAR_PALETTES[
                    expertiseIndex % TEACHER_AVATAR_PALETTES.length
                  ];

                  return (
                    <Chip
                      key={expertise}
                      label={expertise}
                      sx={{
                        backgroundColor: expertisePalette.background,
                        color: expertisePalette.text,
                      }}
                    />
                  );
                }) : (
                  <Typography variant="body2" color="text.secondary">
                    No areas of expertise have been added yet.
                  </Typography>
                )}
              </Box>
            </Card>
          </Box>
        </>
      ) : null}

      <TeacherProfileEditDialog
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

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={4000}
        onClose={clearSuccessMessage}
        message={successMessage}
      />
    </Box>
  );
}
