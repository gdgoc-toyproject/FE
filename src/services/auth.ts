import api from "./api";

// 회원가입 데이터 형식
interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
  major: string;
  grade: string;
  verificationToken: string;
}

// 로그인 데이터 형식
interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

// 이메일 인증 목적
type EmailPurpose = "SIGNUP" | "PASSWORD_RESET";

// 이메일 인증번호 발송 API
export const sendEmailCode = async (
  email: string,
  purpose: EmailPurpose
) => {
  const response = await api.post(
    "/api/v1/auth/email/send",
    { email, purpose }
  );

  return response.data;
};

// 이메일 인증번호 검증 API
export const verifyEmailCode = async (
  email: string,
  purpose: EmailPurpose,
  code: string
) => {
  const response = await api.post(
    "/api/v1/auth/email/verify",
    { email, purpose, code }
  );

  return response.data;
};

// 회원가입 API
export const signup = async (data: SignupRequest) => {
  const response = await api.post("/api/v1/auth/signup", data);
  return response.data;
};

// 비밀번호 재설정 데이터 형식
interface ResetPasswordRequest {
  email: string;
  newPassword: string;
  verificationToken: string;
}

// 비밀번호 재설정 API
export const resetPassword = async (
  data: ResetPasswordRequest
) => {
  const response = await api.post(
    "/api/v1/auth/password/reset",
    data
  );

  return response.data;
};

// 로그인 API
export const login = async (data: LoginRequest) => {
  const response = await api.post("/api/v1/auth/login", data);
  return response.data;
};

// 소셜 로그인 요청 데이터 형식
interface SocialLoginRequest {
  code: string;
  codeVerifier: string;
  rememberMe: boolean;
}

// 소셜 로그인 인증 코드 교환 API
export const socialLogin = async (data: SocialLoginRequest) => {
  const response = await api.post(
    "/api/v1/auth/social/exchange",
    data
  );

  return response.data;
};

// 로그아웃 API
export const logout = async () => {
  const response = await api.post("/api/v1/auth/logout");
  return response.data;
};

// 회원탈퇴 API
export const withdraw = async () => {
  const response = await api.delete("/api/v1/users/me");
  return response.data;
};