//填写自己的域名
export const API_BASE_URL = "http://aaa.bbb.top/api";

export const API_ROUTES = {
  POSTS: `${API_BASE_URL}/posts`,
  THOUGHTS: `${API_BASE_URL}/thoughts`,
  PROFILE: `${API_BASE_URL}/profile`,
  FRIENDS: `${API_BASE_URL}/friends`,
  UPLOAD: `${API_BASE_URL}/upload`,

  AUTH_REGISTER: `${API_BASE_URL}/auth/register`,
  AUTH_ADMIN_REGISTER: `${API_BASE_URL}/auth/admin/register`,
  AUTH_LOGIN: `${API_BASE_URL}/auth/token`,
  AUTH_ME: `${API_BASE_URL}/auth/me`,
  AUTH_UPDATE: `${API_BASE_URL}/auth/update`,

  COMMENTS: `${API_BASE_URL}/comments`,
  USERS: `${API_BASE_URL}/users`,  
  STATS: `${API_BASE_URL}/stats`,
};