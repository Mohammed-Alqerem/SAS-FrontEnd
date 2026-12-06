import apiClient from './axiosClient';

const TOKEN_KEY = 'auth_token';
const USER_KEY  = 'auth_user';

function persistSession(data) {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify({
      userName:    data.userName,
      email:       data.email,
      roles:       data.roles,
      expiresAtUtc: data.expiresAtUtc,
    }),
  );
}

export const login = async ({ email, password }) => {
  const { data } = await apiClient.post('api/Authentication/login', {
    email,
    password,
  });
  persistSession(data);
  return data;
};

export const register = async ({ userName, email, password }) => {
  const { data } = await apiClient.post('api/Authentication/register', {
    userName,
    email,
    password,
  });
  persistSession(data);
  return data;
};

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const isTokenExpired = () => {
  const user = getStoredUser();
  if (!user?.expiresAtUtc) return true;
  return new Date(user.expiresAtUtc) <= new Date();
};

export const isAuthenticated = () => Boolean(getToken()) && !isTokenExpired();
