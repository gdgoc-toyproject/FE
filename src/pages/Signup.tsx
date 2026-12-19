import { useState, useEffect } from "react";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  X
} from "lucide-react";
import {
  signup,
  sendEmailCode,
  verifyEmailCode
} from "../services/auth";
import ErrorNotice from '../components/ErrorNotice';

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
  
];

export default function Signup({
  onSuccess,
  onBack,
}: SignupProps) {
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
const [verificationToken, setVerificationToken] = useState("");
const [codeSent, setCodeSent] = useState(false);
const [sendingCode, setSendingCode] = useState(false);
const [verifyingCode, setVerifyingCode] = useState(false);
const [codeExpiresAt, setCodeExpiresAt] = useState(0);
const [resendAvailableAt, setResendAvailableAt] = useState(0);
const [tokenExpiresAt, setTokenExpiresAt] = useState(0);
const [now, setNow] = useState(Date.now());

useEffect(() => {
  const timer = window.setInterval(() => {
    setNow(Date.now());
  }, 1000);

  return () => window.clearInterval(timer);
}, []);

const remainingCodeSeconds = Math.max(
  0,
  Math.ceil((codeExpiresAt - now) / 1000)
);

const remainingResendSeconds = Math.max(
  0,
  Math.ceil((resendAvailableAt - now) / 1000)
);

const codeMinutes = Math.floor(remainingCodeSeconds / 60);
const codeSeconds = remainingCodeSeconds % 60;

useEffect(() => {
  if (tokenExpiresAt > 0 && now >= tokenExpiresAt) {
    setEmailVerified(false);
    setVerificationToken("");
    setTokenExpiresAt(0);
    setError("이메일 인증이 만료됐어요. 다시 인증해 주세요.");
  }
}, [now, tokenExpiresAt]);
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

  async function handleSendEmailCode() {
  if (sendingCode || verifyingCode || loading) return;
  if (Date.now() < resendAvailableAt) return;

  const targetEmail = email.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
    setError("올바른 이메일 주소를 입력해 주세요.");
    return;
  }

  setSendingCode(true);
  setError("");

  setEmailVerified(false);
  setVerificationToken("");
  setTokenExpiresAt(0);
  setVerificationCode("");
  setCodeSent(false);
  setCodeExpiresAt(0);

  try {
    const result = await sendEmailCode(
      targetEmail,
      "SIGNUP"
    );

    if (!result.success) {
      throw new Error("인증번호 발송 실패");
    }

    setCodeSent(true);
    setCodeExpiresAt(Date.now() + 300000);
    setResendAvailableAt(Date.now() + 60000);

  } catch {
    setError(
      "인증번호를 발송하지 못했어요. 잠시 후 다시 시도해 주세요."
    );
  } finally {
    setSendingCode(false);
  }
}
  async function handleVerifyEmailCode() {
  if (verifyingCode || sendingCode || loading) return;

  if (!codeSent || Date.now() >= codeExpiresAt) {
    setError("인증번호가 만료됐어요. 다시 발송해 주세요.");
    return;
  }

  if (!/^\d{6}$/.test(verificationCode)) {
    setError("인증번호 6자리를 입력해 주세요.");
    return;
  }

  setVerifyingCode(true);
  setError("");

  try {
    const result = await verifyEmailCode(
      email.trim(),
      "SIGNUP",
      verificationCode
    );

    if (!result.success || !result.data?.verificationToken) {
      throw new Error("인증 실패");
    }

    setVerificationToken(result.data.verificationToken);
    setTokenExpiresAt(
      Date.now() + result.data.expiresIn * 1000
    );
    setEmailVerified(true);
    setCodeSent(false);
    setVerificationCode("");

  } catch {
    setError("인증번호가 올바르지 않거나 만료됐어요.");
  } finally {
    setVerifyingCode(false);
  }
}
const handleSignup = async () => {
    if (loading) return;
if (sendingCode || verifyingCode) return;

if (
  !emailVerified ||
  !verificationToken ||
  Date.now() >= tokenExpiresAt
) {
  setError("학교 이메일 인증을 먼저 완료해 주세요.");
  return;
}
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
  verificationToken,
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
      disabled={sendingCode || verifyingCode || loading}
      onChange={(e) => {
        setEmail(e.target.value);
        setEmailVerified(false);
        setVerificationToken("");
        setVerificationCode("");
        setCodeSent(false);
        setCodeExpiresAt(0);
        setResendAvailableAt(0);
        setTokenExpiresAt(0);
        setError("");
      }}
      autoComplete="email"
    />

    <button
      type="button"
      className="signup-verify-btn"
      disabled={
        sendingCode ||
        verifyingCode ||
        loading ||
        emailVerified ||
        !email.trim() ||
        remainingResendSeconds > 0
      }
      onClick={() => void handleSendEmailCode()}
    >
      {emailVerified
        ? "인증 완료"
        : sendingCode
          ? "발송 중..."
          : remainingResendSeconds > 0
            ? `재발송 ${remainingResendSeconds}초`
            : codeSent
              ? "재발송"
              : "인증하기"}
    </button>
  </div>

  {codeSent && !emailVerified && (
    <div className="signup-code-wrap">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="인증번호 6자리"
        maxLength={6}
        value={verificationCode}
        onChange={(e) =>
          setVerificationCode(
            e.target.value.replace(/\D/g, "").slice(0, 6)
          )
        }
        disabled={verifyingCode || sendingCode || loading}
      />

      <span className="signup-code-timer">
        {String(codeMinutes).padStart(2, "0")}:
        {String(codeSeconds).padStart(2, "0")}
      </span>

      <button
        type="button"
        className="signup-verify-btn"
        disabled={
          verificationCode.length !== 6 ||
          remainingCodeSeconds === 0 ||
          verifyingCode ||
          sendingCode ||
          loading
        }
        onClick={() => void handleVerifyEmailCode()}
      >
        {verifyingCode ? "확인 중..." : "확인"}
      </button>
    </div>
  )}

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
  <ErrorNotice
    type="input"
    message={error}
  />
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