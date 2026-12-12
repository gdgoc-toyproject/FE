import { useState } from "react";
import { login } from "../services/auth";

interface LoginProps {
  onSuccess: () => void;
  onSignup: () => void;
  onBack: () => void;
}

export default function Login({
  onSuccess,
  onSignup,
  onBack,
}: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await login({
        email,
        password,
      });

      if (result.success && result.data?.accessToken) {
        sessionStorage.setItem(
          "accessToken",
          result.data.accessToken
        );

        sessionStorage.setItem(
          "nickname",
          result.data.nickname
        );

        onSuccess();
      } else {
        setError("로그인에 실패했습니다.");
      }
    } catch {
      setError("로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen">
      <header className="nav">
        <button onClick={onBack}>‹</button>
        <b>로그인</b>
        <span />
      </header>

      <h1>로그인</h1>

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

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <button
          className="primary"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>

        <p className="muted center">
          아직 계정이 없으신가요?
        </p>

        <button
          className="outline"
          onClick={onSignup}
        >
          회원가입
        </button>
      </div>
    </main>
  );
}