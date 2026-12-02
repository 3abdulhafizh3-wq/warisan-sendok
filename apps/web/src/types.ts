export type AuthMode = 'login' | 'register';

export interface LoginFormData {
  emailOrUsername: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterFormData {
  fullName: string;
  username: string;
  email: string;
  password: string;
  otpCode: string;
}

export interface AuthStateMessage {
  type: 'success' | 'error' | 'info';
  text: string;
}
