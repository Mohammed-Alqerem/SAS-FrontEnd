import { createTheme } from '@mui/material/styles';

const blueCoursePalette = Object.freeze({
  main: '#3b82f6',
  light: '#eff6ff',
  text: '#1d4ed8',
  avatar: '#bfdbfe',
});

const purpleCoursePalette = Object.freeze({
  main: '#a855f7',
  light: '#faf5ff',
  text: '#7e22ce',
  avatar: '#e9d5ff',
});

const orangeCoursePalette = Object.freeze({
  main: '#f97316',
  light: '#fff7ed',
  text: '#c2410c',
  avatar: '#fed7aa',
});

const greenCoursePalette = Object.freeze({
  main: '#10b981',
  light: '#ecfdf5',
  text: '#065f46',
  avatar: '#a7f3d0',
});

const pinkCoursePalette = Object.freeze({
  main: '#ec4899',
  light: '#fdf2f8',
  text: '#9d174d',
  avatar: '#fbcfe8',
});

const amberCoursePalette = Object.freeze({
  main: '#f59e0b',
  light: '#fffbeb',
  text: '#92400e',
  avatar: '#fde68a',
});

export const TEACHER_COURSE_PALETTES = Object.freeze([
  blueCoursePalette,
  purpleCoursePalette,
  orangeCoursePalette,
  greenCoursePalette,
  pinkCoursePalette,
  amberCoursePalette,
]);

export const TEACHER_COURSE_PALETTE_BY_CODE = Object.freeze({
  CS101: blueCoursePalette,
  CS301: purpleCoursePalette,
  BA202: orangeCoursePalette,
  CS450: greenCoursePalette,
  CS210: pinkCoursePalette,
  SE320: amberCoursePalette,
});

export const TEACHER_AVATAR_PALETTES = Object.freeze(
  TEACHER_COURSE_PALETTES.map((coursePalette) => Object.freeze({
    background: coursePalette.avatar,
    text: coursePalette.text,
  })),
);

export const ATTENDANCE_STATUS_PALETTES = Object.freeze({
  Active: Object.freeze({ background: '#dcfce7', text: '#166534' }),
  Warning: Object.freeze({ background: '#fef9c3', text: '#854d0e' }),
  'At Risk': Object.freeze({ background: '#fee2e2', text: '#991b1b' }),
});

const attendanceLevelPalettes = Object.freeze({
  active: Object.freeze({ main: '#22c55e', light: '#f0fdf4' }),
  warning: Object.freeze({ main: '#eab308', light: '#fefce8' }),
  atRisk: Object.freeze({ main: '#ef4444', light: '#fef2f2' }),
});

export function getAttendanceLevelPalette(attendanceRate, warningThreshold = 75) {
  if (attendanceRate >= 85) {
    return attendanceLevelPalettes.active;
  }

  if (attendanceRate >= warningThreshold) {
    return attendanceLevelPalettes.warning;
  }

  return attendanceLevelPalettes.atRisk;
}

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: {
      main: '#137fec',
      light: '#60a5fa',
      dark: '#0862c9',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#10b981',
      light: '#6ee7b7',
      dark: '#047857',
      contrastText: '#ffffff',
    },
    success: {
      main: attendanceLevelPalettes.active.main,
    },
    warning: {
      main: attendanceLevelPalettes.warning.main,
    },
    error: {
      main: attendanceLevelPalettes.atRisk.main,
    },
    background: {
      default: '#f7f9fb',
      paper: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#6b7280',
    },
    divider: '#e5e7eb',
  },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: 'clamp(2rem, 5vw, 3rem)',
      fontWeight: 800,
      lineHeight: 1.15,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: 'clamp(1.75rem, 4vw, 2.25rem)',
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
    },
    h3: {
      fontSize: 'clamp(1.5rem, 3vw, 1.75rem)',
      fontWeight: 700,
      lineHeight: 1.25,
    },
    h4: {
      fontSize: '1.375rem',
      fontWeight: 700,
    },
    h5: {
      fontSize: '1.125rem',
      fontWeight: 700,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 700,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.55,
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100svh',
          backgroundColor: '#f7f9fb',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 40,
          borderRadius: 10,
          paddingInline: 18,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #f1f5f9',
          borderRadius: 16,
          boxShadow: '0 2px 16px rgba(15, 23, 42, 0.06)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 14,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#ffffff',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: '#f9fafb',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: '#6b7280',
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 6px rgba(15, 23, 42, 0.08)',
        },
      },
    },
  },
});

export default theme;
