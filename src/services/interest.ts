import api from "./api";

// 관심 분야 조회
export const getInterests = async () => {
  const response = await api.get(
    "/api/v1/users/me/interests"
  );

  return response.data;
};

// 관심 분야 저장 및 수정
export const updateInterests = async (
  interests: string[]
) => {
  const response = await api.put(
    "/api/v1/users/me/interests",
    {
      interests: interests,
    }
  );

  return response.data;
};