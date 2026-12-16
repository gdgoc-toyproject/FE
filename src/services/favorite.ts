
import api from "./api";

// 관심 과목 데이터 형식
export interface Favorite {
  favoriteId: number;
  courseId: number;
  courseName: string;
  sectionId: number;
  sectionNumber: number;
  professorId: number;
  professorName: string;
  year: number;
  semester: number;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// 관심 과목 추가
export const addFavorite = async (sectionId: number) => {
  const response = await api.post<ApiResponse<Favorite>>(
    `/api/v1/users/me/favorites/${sectionId}`
  );

  return response.data;
};

// 관심 과목 목록 조회
export const getFavorites = async () => {
  const response = await api.get<ApiResponse<Favorite[]>>(
    "/api/v1/users/me/favorites"
  );

  return response.data;
};

// 관심 과목 삭제
export const deleteFavorite = async (sectionId: number) => {
  const response = await api.delete<ApiResponse<string>>(
    `/api/v1/users/me/favorites/${sectionId}`
  );

  return response.data;
};
