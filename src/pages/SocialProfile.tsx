import { useState } from "react";
import api from "../services/api";

interface SocialProfileProps {
  onSuccess: () => void;
}

export default function SocialProfile({
  onSuccess,
}: SocialProfileProps) {
  const [major, setMajor] = useState("");
  const [grade, setGrade] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (loading) return;

    if (!grade) {
      setError("학년을 선택해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.put(
        "/api/v1/users/me/info",
        {
          major: major.trim(),
          grade,
        }
      );

      if (response.data.success) {
        onSuccess();
      } else {
        setError("회원 정보 저장에 실패했습니다.");
      }
    } catch {
      setError("회원 정보 저장에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen login-screen">
      <div className="login-heading">
        <h1>추가 정보를 입력해주세요</h1>
        <p>
          나에게 맞는 교양 과목을 추천받기 위해
          필요한 정보예요.
        </p>
      </div>

      <form
        className="login-form"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <label htmlFor="social-major">
          전공 (선택)
        </label>

        <input
          id="social-major"
          value={major}
          placeholder="전공을 입력해주세요"
          onChange={(e) => setMajor(e.target.value)}
        />

        <label htmlFor="social-grade">
          학년 (필수)
        </label>

        <select
          id="social-grade"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        >
          <option value="">학년 선택</option>
          <option value="GRADE_1">1학년</option>
          <option value="GRADE_2">2학년</option>
          <option value="GRADE_3">3학년</option>
          <option value="GRADE_4">4학년</option>
          <option value="EXTRA_SEMESTER">
            초과학기
          </option>
          <option value="OTHER">기타</option>
        </select>

        {error && (
          <p className="login-error">{error}</p>
        )}

        <button
          type="submit"
          className="primary login-submit"
          disabled={loading}
        >
          {loading ? "저장 중..." : "시작하기"}
        </button>
      </form>
    </main>
  );
}