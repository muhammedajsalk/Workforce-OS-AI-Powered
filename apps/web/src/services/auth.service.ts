import { apiFetch } from '@/lib/api-client';

export type UserRole = 'admin' | 'hr_manager' | 'department_manager' | 'employee';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  mustChangePassword?: boolean;
}

interface LoginResponse {
  success: boolean;
  data: {
    accessToken: string;
    user: AuthUser;
  };
}

interface LogoutResponse {
  success: boolean;
  message: string;
}

export async function loginRequest(email: string, password: string) {
  const response = await apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return response.data;
}

export async function logoutRequest() {
  return apiFetch<LogoutResponse>('/api/auth/logout', {
    method: 'POST',
  });
}
