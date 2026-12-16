
import api from "./api";

// 학년 데이터 형식
export type Grade =
  | "GRADE_1"
  | "GRADE_2"
  | "GRADE_3"
  | "GRADE_4"
  | "EXTRA_SEMESTER"
  | "OTHER";

// 회원 기본 정보
export interface UserInfo {
  userId: number;
  email: string;
  nickname: string;
  major: string;
  grade: Grade;
  profileCompleted: boolean;
}

// 회원 정보 수정 요청
interface UpdateUserInfoRequest {
  major: string;
  grade: Grade;
}

// API 응답 형식
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// 회원 기본 정보 조회
export const getUserInfo = async () => {
  const response = await api.get<ApiResponse<UserInfo>>(
    "/api/v1/users/me/info"
  );

  return response.data;
};

// 회원 기본 정보 수정
export const updateUserInfo = async (
  data: UpdateUserInfoRequest
) => {
  const response = await api.put<ApiResponse<UserInfo>>(
    "/api/v1/users/me/info",
    data
  );

  return response.data;
};
