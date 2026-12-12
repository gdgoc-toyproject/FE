import api from "./api";

// 회원가입 데이터 형식
interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
  major: string;
  gradeNum: string;
}

// 로그인 데이터 형식
interface LoginRequest {
  email: string;
  password: string;
}

// 회원가입 API
export const signup = async (data: SignupRequest) => {
  const response = await api.post("/api/v1/auth/signup", data);
  return response.data;
};

// 로그인 API
export const login = async (data: LoginRequest) => {
  const response = await api.post("/api/v1/auth/login", data);
  return response.data;
};