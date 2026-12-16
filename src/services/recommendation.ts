import api from "./api";

// AI 강의 추천 요청
export const createRecommendation = async (
  profileId: number
) => {
  const response = await api.post(
    "/api/v1/recommendations",
    {
      profileId: profileId
    }
  );

  return response.data;
};

// 추천 결과 상세 조회
export const getRecommendation = async (
  recommendationId: number
) => {
  const response = await api.get(
    `/api/v1/recommendations/${recommendationId}`
  );

  return response.data;
};

// 내 추천 기록 조회
export const getMyRecommendations = async () => {
  const response = await api.get(
    "/api/v1/users/me/recommendations"
  );

  return response.data;
};