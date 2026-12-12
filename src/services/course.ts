import api from "./api";

// 전체 과목 목록 조회
export const getCourses = async () => {
  const response = await api.get("/api/v1/courses");
  return response.data;
};

// 과목 상세 정보 조회
export const getCourseDetail = async (courseId: number) => {
  const response = await api.get(
    `/api/v1/courses/${courseId}`
  );
  return response.data;
};

// 과목별 분반 목록 조회
export const getCourseSections = async (courseId: number) => {
  const response = await api.get(
    `/api/v1/courses/${courseId}/sections`
  );
  return response.data;
};

// 분반 상세 정보 조회
export const getSectionDetail = async (
  courseId: number,
  sectionId: number
) => {
  const response = await api.get(
    `/api/v1/courses/${courseId}/sections/${sectionId}`
  );
  return response.data;
};

// 과목별 강의평 조회
export const getCourseReviews = async (courseId: number) => {
  const response = await api.get(
    `/api/v1/courses/${courseId}/reviews`
  );
  return response.data;
};