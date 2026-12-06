import { useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '@/constants/roles';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Avatar,
  Tooltip,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useAuth } from '@/context/AuthContext';
import styles from './DashboardLayout.module.css';

const DRAWER_WIDTH = 260;

function getInitials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function StudentNav({ onNavigate }) {
  return (
    <List disablePadding>
      <NavItem to="/student/dashboard" icon="dashboard" label="Dashboard" onNavigate={onNavigate} end />
      <NavItem to="/student/courses" icon="menu_book" label="My Courses" onNavigate={onNavigate} />
      <NavItem to="/student/take-attendance" icon="how_to_reg" label="Take Attendance" onNavigate={onNavigate} />
      <NavItem to="/student/profile" icon="person" label="My Profile" onNavigate={onNavigate} />
    </List>
  );
}

function TeacherNav({ onNavigate }) {
  return (
    <List disablePadding>
      <NavItem to="/teacher/dashboard" icon="dashboard" label="Dashboard" onNavigate={onNavigate} end />
      <NavItem to="/teacher/attendance" icon="how_to_reg" label="Take Attendance" onNavigate={onNavigate} />
      <NavItem to="/teacher/courses" icon="menu_book" label="My Courses" onNavigate={onNavigate} />
      <NavItem to="/teacher/students" icon="groups" label="Students" onNavigate={onNavigate} />
      <NavItem to="/teacher/excuses" icon="fact_check" label="Excuse Requests" onNavigate={onNavigate} />
      <NavItem to="/teacher/profile" icon="person" label="My Profile" onNavigate={onNavigate} />
    </List>
  );
}

function isNavItemActive(currentPathname, to, end) {
  return end
    ? currentPathname === to
    : currentPathname === to || currentPathname.startsWith(`${to}/`);
}

function NavItem({ to, icon, label, onNavigate, end }) {
  const { pathname } = useLocation();
  const isActive = isNavItemActive(pathname, to, end);

  return (
    <ListItem disablePadding>
      <ListItemButton
        component={NavLink}
        to={to}
        end={end}
        onClick={onNavigate}
        className={`${styles.navBtn} ${isActive ? styles.navBtnActive : ''}`}
      >
        <ListItemIcon sx={{ minWidth: 38 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 22 }}>
            {icon}
          </span>
        </ListItemIcon>
        <ListItemText disableTypography primary={<span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{label}</span>} />
      </ListItemButton>
    </ListItem>
  );
}

function DrawerContent({ role, user, onClose }) {
  return (
    <Box className={styles.drawerInner}>
      <Box className={styles.drawerBrand}>
        <Box className={styles.brandIcon} aria-hidden="true">
          <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 26 }}>
            school
          </span>
        </Box>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: '1rem' }}>
            EduTrack Pro
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
            {role?.toLowerCase()} portal
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 1 }} />

      <Box sx={{ px: 1, py: 0.5 }}>
        {role === ROLES.STUDENT
          ? <StudentNav onNavigate={onClose} />
          : <TeacherNav onNavigate={onClose} />}
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      <Divider />
      <Box className={styles.drawerUser}>
        <Avatar className={styles.userAvatar}>{getInitials(user?.userName ?? 'U')}</Avatar>
        <Box sx={{ overflow: 'hidden', flex: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.userName}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {role}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = user?.roles?.includes(ROLES.TEACHER) ? ROLES.TEACHER : ROLES.STUDENT;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const drawer = (
    <DrawerContent role={role} user={user} onClose={() => setMobileOpen(false)} />
  );

  return (
    <Box className={styles.root}>
      <AppBar
        position="fixed"
        elevation={0}
        className={styles.appBar}
        sx={{ width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, ml: { md: `${DRAWER_WIDTH}px` } }}
      >
        <Toolbar>
          {isMobile && (
            <IconButton
              edge="start"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              sx={{ mr: 1 }}
            >
              <span className="material-symbols-outlined">menu</span>
            </IconButton>
          )}

          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600, fontSize: '1rem', color: 'text.primary' }}>
            {role === ROLES.STUDENT ? 'Student Portal' : 'Teacher Portal'}
          </Typography>

          <Tooltip title="Logout">
            <IconButton onClick={handleLogout} aria-label="Logout" size="small" sx={{ ml: 1 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 22 }}>logout</span>
            </IconButton>
          </Tooltip>

          <Avatar className={styles.topBarAvatar} sx={{ ml: 1.5, width: 34, height: 34, fontSize: '0.8rem' }}>
            {getInitials(user?.userName ?? 'U')}
          </Avatar>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }} aria-label="Dashboard navigation">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        className={styles.main}
        sx={{ width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}

export default DashboardLayout;
