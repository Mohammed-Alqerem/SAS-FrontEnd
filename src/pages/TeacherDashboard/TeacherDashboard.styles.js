export const teacherDashboardStyles = Object.freeze({
  root: {
    width: '100%',
    maxWidth: '75rem',
    mx: 'auto',
    p: { xs: 2, md: 3 },
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
  },
  pageTitle: {
    color: 'text.primary',
    fontWeight: 800,
    letterSpacing: '-0.5px',
  },
  headerActions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 1.5,
  },
  courseSelect: {
    width: { xs: '100%', sm: 240 },
  },
  exportButton: {
    height: 40,
    whiteSpace: 'nowrap',
  },
  statisticsGrid: {
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr',
      sm: 'repeat(2, minmax(0, 1fr))',
      lg: 'repeat(4, minmax(0, 1fr))',
    },
    gap: 2,
  },
  statisticCard: {
    height: '100%',
    transition: 'transform 200ms ease, box-shadow 200ms ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
    },
  },
  statisticContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    p: '1.25rem !important',
  },
  statisticIcon: {
    width: 48,
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    borderRadius: 2.5,
  },
  reportCardContent: {
    p: { xs: '1rem !important', sm: '1.5rem !important' },
  },
  reportCardHeader: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 1,
    mb: 0.5,
  },
  studentCell: {
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
  },
  attendanceCell: {
    minWidth: 150,
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
  },
  loadingState: {
    minHeight: 360,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    minHeight: 220,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    textAlign: 'center',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    pt: 2.5,
  },
});
