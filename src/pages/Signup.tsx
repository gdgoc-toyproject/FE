
import { useState } from "react";
import { signup } from "../services/auth";

interface SignupProps {
  onSuccess: () => void;
  onBack: () => void;
}

export default function Signup({
  onSuccess,
  onBack,
}: SignupProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [major, setMajor] = useState("");
  const [grade, setGrade] = useState("GRADE_1");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 비밀번호 유효성 검증
  const isValidPassword = (value: string) => {
    return (
      value.length >= 8 &&
      /[A-Z]/.test(value) &&
      /[a-z]/.test(value) &&
      /[0-9]/.test(value) &&
      /[^A-Za-z0-9\s]/.test(value)
    );
  };

  const handleSignup = async () => {
    if (!email || !password || !nickname || !major || !grade) {
      setError("모든 정보를 입력해주세요.");
      return;
    }

    if (!isValidPassword(password)) {
      setError(
        "비밀번호는 8자 이상이며 영문 대문자, 소문자, 숫자, 특수문자를 각각 1개 이상 포함해야 합니다."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await signup({
        email,
        password,
        nickname,
        major,
        grade,
      });

      if (result.success) {
        alert("회원가입이 완료되었습니다!");
        onSuccess();
      } else {
        setError("회원가입에 실패했습니다.");
      }
    } catch {
      setError("회원가입에 실패했습니다. 입력 정보를 확인해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen">
      <header className="nav">
        <button onClick={onBack}>‹</button>
        <b>회원가입</b>
        <span />
      </header>

      <h1>회원가입</h1>
      <p className="muted">
        나에게 맞는 교양 과목을 찾아보세요.
      </p>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        marginTop: "24px"
      }}>
        <label>이메일</label>
        <input
          type="email"
          placeholder="이메일을 입력해주세요"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>비밀번호</label>
        <input
          type="password"
          placeholder="비밀번호를 입력해주세요"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <p style={{
          fontSize: "12px",
          color: "#888",
          margin: 0
        }}>
          8자 이상, 영문 대문자·소문자·숫자·특수문자 각각 1개 이상 포함
        </p>

        <label>닉네임</label>
        <input
          type="text"
          placeholder="닉네임을 입력해주세요"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />

        <label>학과</label>
        <input
          type="text"
          placeholder="학과를 입력해주세요"
          value={major}
          onChange={(e) => setMajor(e.target.value)}
        />

        <label>학년</label>
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
        >
          <option value="GRADE_1">1학년</option>
          <option value="GRADE_2">2학년</option>
          <option value="GRADE_3">3학년</option>
          <option value="GRADE_4">4학년</option>
          <option value="EXTRA_SEMESTER">초과학기</option>
          <option value="OTHER">기타</option>
        </select>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <button
          className="primary"
          onClick={handleSignup}
          disabled={loading}
        >
          {loading ? "가입 중..." : "회원가입"}
        </button>
      </div>
    </main>
  );
}
