import api from "./api";

interface SurveyAnswerRequest {
  preferences: Record<string, number>;
  weights: Record<string, number>;
  avoidances: string[];
}

// 성향 테스트 응답 저장
export const saveSurveyAnswers = async (
  data: SurveyAnswerRequest
) => {
  const response = await api.post(
    "/api/v1/surveys/answers",
    data
  );

  return response.data;
};

// 사용자 성향 분석
export const analyzeProfile = async (
  answerId: number
) => {
  const response = await api.post(
    `/api/v1/profiles/analyze/${answerId}`
  );

  return response.data;
};

// 최신 성향 프로필 조회
export const getLatestProfile = async () => {
  const response = await api.get(
    "/api/v1/profiles/me"
  );

  return response.data;
};