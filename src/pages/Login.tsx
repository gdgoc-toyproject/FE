import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import loginCharacters from "../assets/login-characters.png";
import { login } from "../services/auth";
import ErrorNotice from '../components/ErrorNotice';

interface LoginProps {
  onSuccess: () => void;
  onSignup: () => void;
  onBack: () => void;
  onResetPassword: () => void;
}

export default function Login({
  onSuccess,
  onSignup,
  onResetPassword,
}: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

 const handleSocialLogin = async (
  provider: "google" | "kakao"
) => {
  try {
    // 랜덤 인증 문자열 생성
    const randomBytes = crypto.getRandomValues(
      new Uint8Array(32)
    );

    const base64Url = (bytes: Uint8Array) =>
      btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

    const codeVerifier = base64Url(randomBytes);

    // 인증 문자열 및 로그인 유지 여부 저장
    sessionStorage.setItem("codeVerifier", codeVerifier);
    sessionStorage.setItem("rememberMe", String(rememberMe));

    // SHA-256 해싱
    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(codeVerifier)
    );

    const challenge = base64Url(new Uint8Array(hash));

    // 백엔드 소셜 로그인 페이지로 이동
    window.location.href =
      `https://unifit-api.duckdns.org/oauth2/authorization/${provider}?app_challenge=${encodeURIComponent(challenge)}`;
  } catch {
    setError("소셜 로그인 요청에 실패했습니다.");
  }
};
  const handleLogin = async () => {
    if (loading) return;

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
  rememberMe,
});

      if (result.success && result.data?.accessToken) {
       // 기존 로그인 정보 제거
sessionStorage.removeItem("accessToken");
sessionStorage.removeItem("nickname");
localStorage.removeItem("accessToken");
localStorage.removeItem("nickname");

// 로그인 상태 유지 여부에 따라 저장소 선택
const storage = rememberMe
  ? localStorage
  : sessionStorage;

storage.setItem(
  "accessToken",
  result.data.accessToken
);

storage.setItem(
  "nickname",
  result.data.nickname
);

        onSuccess();
      } else {
        setError("로그인에 실패했습니다.");
      }
    } catch {
      setError(
        "로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen login-screen">

      {/* 상단 캐릭터 영역 */}
     <div className="login-hero">
  <div className="login-characters">
    <img
      src={loginCharacters}
      alt="학습 성향 캐릭터"
      className="login-character-image"
    />
  </div>
</div>

      {/* 로그인 제목 */}
      <div className="login-heading">
        <h1>
          내 공부 스타일로
          <br />
          꼭 맞는 교양 찾기
        </h1>

        <p>
          나의 학습 성향 프로필로 교양 과목을 추천받아요
        </p>
      </div>

      {/* 로그인 입력 영역 */}
      <form
        className="login-form"
        onSubmit={(e) => {
          e.preventDefault();
          void handleLogin();
        }}
      >
        <label htmlFor="login-email">학교 이메일</label>

        <input
          id="login-email"
          type="email"
          placeholder="학번@sungshin.ac.kr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />

        <label htmlFor="login-password">비밀번호</label>

        <div className="login-password-wrap">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호를 입력하세요"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          <button
            type="button"
            className="login-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? "비밀번호 숨기기" : "비밀번호 보기"
            }
          >
            {showPassword
              ? <Eye size={19} />
              : <EyeOff size={19} />}
          </button>
        </div>
<div className="login-options">
  <label className="login-remember">
    <input
      type="checkbox"
      checked={rememberMe}
      onChange={(e) => setRememberMe(e.target.checked)}
    />
    <span>로그인 상태 유지</span>
  </label>

 
<button
  type="button"
  className="login-forgot-password"
  onClick={onResetPassword}
>
  비밀번호 찾기
</button>
</div>
       {error && (
  <ErrorNotice
    type="input"
    message={error}
  />
)}

        <button
          type="submit"
          className="primary login-submit"
          disabled={loading}
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>

      {/* 소셜 로그인 */}
      <div className="login-social-divider">
        <span />
        <small>간편 로그인 하기</small>
        <span />
      </div>

      <div className="login-social-buttons">
      <button
  className="social-google"
  type="button"
  aria-label="구글 로그인"
  onClick={() => void handleSocialLogin("google")}
>
  <svg viewBox="0 0 48 48" width="25" height="25">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.87 46.98 24.55z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.28-3.13.78-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
</button>
<button
  className="social-kakao"
  type="button"
  aria-label="카카오 로그인"
  onClick={() => void handleSocialLogin("kakao")}
>
  <svg viewBox="0 0 32 32" width="27" height="27">
    <path
      fill="#191919"
      d="M16 4C8.8 4 3 8.5 3 14c0 3.6 2.4 6.7 6 8.5l-1.5 5 6.3-3.8c.7.1 1.5.2 2.2.2 7.2 0 13-4.5 13-10S23.2 4 16 4Z"
    />
  </svg>
</button>

      </div>

      {/* 회원가입 이동 */}
      <div className="login-signup">
        <span>처음이신가요?</span>

        <button onClick={onSignup}>
          회원가입하기
        </button>
      </div>

    </main>
  );
}