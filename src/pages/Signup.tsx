import { useState } from "react";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  X
} from "lucide-react";
import { signup } from "../services/auth";

interface SignupProps {
  onSuccess: () => void;
  onBack: () => void;
}

const grades = [
  { value: "GRADE_1", label: "1학년" },
  { value: "GRADE_2", label: "2학년" },
  { value: "GRADE_3", label: "3학년" },
  { value: "GRADE_4", label: "4학년" },
  { value: "EXTRA_SEMESTER", label: "5학년+" },
  { value: "OTHER", label: "기타" },
];

export default function Signup({
  onSuccess,
  onBack,
}: SignupProps) {
  const [email, setEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [major, setMajor] = useState("");
  const [grade, setGrade] = useState("GRADE_1");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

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
    if (loading) return;

    if (!email.trim() || !password || !nickname.trim() || !major.trim() || !grade) {
      setError("모든 정보를 입력해주세요.");
      return;
    }

    if (!isValidPassword(password)) {
      setError(
        "비밀번호는 8자 이상이며 영문 대문자, 소문자, 숫자, 특수문자를 각각 1개 이상 포함해야 합니다."
      );
      return;
    }

    if (!agreed) {
      setError("필수 이용약관에 동의해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await signup({
        email: email.trim(),
        password,
        nickname: nickname.trim(),
        major: major.trim(),
        grade,
      });

      if (result.success) {
        alert("회원가입이 완료되었습니다!");
        onSuccess();
      } else {
        setError("회원가입에 실패했습니다.");
      }
    } catch {
      setError(
        "회원가입에 실패했습니다. 입력 정보를 확인해주세요."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="screen signup-screen">

      {/* 상단 헤더 */}
      <header className="signup-header">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로가기"
        >
          <ChevronLeft size={24} />
        </button>

        <b>회원가입</b>

        <span />
      </header>

      {/* 제목 */}
      <div className="signup-heading">
        <h1>학교 정보를 알려주세요</h1>

        <p>
          학과와 학년에 맞는 교양을 추천하는 데 써요
        </p>
      </div>

      <form
        className="signup-form"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSignup();
        }}
      >

        {/* 학교 */}
        <div className="signup-field">
          <label>
            학교
            <span className="signup-school-badge">
              현재 지원 학교
            </span>
          </label>

          <div className="signup-school">
            <span>성신여자대학교</span>
            <Lock size={16} />
          </div>
        </div>

       {/* 학교 이메일 */}
<div className="signup-field">
  <label htmlFor="signup-email">
    학교 이메일
  </label>

  <div className="signup-email-wrap">
    <input
      id="signup-email"
      type="email"
      placeholder="학번@sungshin.ac.kr"
      value={email}
      onChange={(e) => {
        setEmail(e.target.value);
        setEmailVerified(false);
      }}
      autoComplete="email"
    />

    <button
      type="button"
      className="signup-verify-btn"
      disabled
    >
      {emailVerified ? "인증 완료" : "인증하기"}
    </button>
  </div>

  {emailVerified && (
    <div className="signup-email-verified">
      <CheckCircle2 size={15} />
      <span>학교 이메일 인증이 완료됐어요</span>
    </div>
  )}
</div>

        {/* 비밀번호 */}
        <div className="signup-field">
          <label htmlFor="signup-password">
            비밀번호
          </label>

          <div className="signup-password-wrap">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              placeholder="비밀번호를 입력해주세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />

            <button
              type="button"
              className="signup-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword
                  ? "비밀번호 숨기기"
                  : "비밀번호 보기"
              }
            >
              {showPassword
                ? <Eye size={19} />
                : <EyeOff size={19} />}
            </button>
          </div>

          <small className="signup-hint">
            영문 대·소문자, 숫자, 특수문자 포함 8자 이상
          </small>
        </div>

        {/* 닉네임 */}
        <div className="signup-field">
          <label htmlFor="signup-nickname">
            닉네임
          </label>

          <input
            id="signup-nickname"
            type="text"
            placeholder="닉네임을 입력해주세요"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
        </div>

        {/* 학과 */}
        <div className="signup-field">
          <label htmlFor="signup-major">
            학과
          </label>

          <div className="signup-major-wrap">


            <input
              id="signup-major"
              type="text"
              placeholder="학과를 입력해주세요"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
            />

            {major && (
              <button
                type="button"
                className="signup-clear-major"
                onClick={() => setMajor("")}
                aria-label="학과 지우기"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* 학년 */}
        <div className="signup-field">
          <label>학년</label>

          <div className="signup-grade-buttons">
            {grades.map((item) => (
              <button
                key={item.value}
                type="button"
                className={
                  grade === item.value
                    ? "signup-grade active"
                    : "signup-grade"
                }
                aria-pressed={grade === item.value}
                onClick={() => setGrade(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* 약관 동의 */}
        <label className="signup-agreement">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />

          <span>
            [필수] 서비스 이용약관 및 개인정보 수집에 동의해요
          </span>
        </label>

        {error && (
          <p className="signup-error">
            {error}
          </p>
        )}

        {/* 회원가입 버튼 */}
        <button
          type="submit"
          className="primary signup-submit"
          disabled={loading}
        >
          {loading
            ? "가입 중..."
            : "가입하고 성향 테스트 시작하기"}
        </button>
      </form>
    </main>
  );
}