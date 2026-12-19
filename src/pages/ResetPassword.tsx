import { useState, useEffect } from "react";
import { ChevronLeft, CheckCircle2 } from "lucide-react";
import {
  sendEmailCode,
  verifyEmailCode,
  resetPassword
} from "../services/auth";
import ErrorNotice from "../components/ErrorNotice";

type ResetPasswordProps = {
  onBack: () => void;
  onSuccess: () => void;
};

export default function ResetPassword({
  onBack,
  onSuccess
}: ResetPasswordProps) {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [verificationCode, setVerificationCode] = useState("");
const [verificationToken, setVerificationToken] = useState("");
const [emailVerified, setEmailVerified] = useState(false);
const [codeSent, setCodeSent] = useState(false);

const [sendingCode, setSendingCode] = useState(false);
const [verifyingCode, setVerifyingCode] = useState(false);
const [loading, setLoading] = useState(false);

const [codeExpiresAt, setCodeExpiresAt] = useState(0);
const [resendAvailableAt, setResendAvailableAt] = useState(0);
const [tokenExpiresAt, setTokenExpiresAt] = useState(0);

const [now, setNow] = useState(Date.now());
const [error, setError] = useState("");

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
  setVerificationCode("");
  setTokenExpiresAt(0);
  setCodeSent(false);
  setCodeExpiresAt(0);

  try {
    const result = await sendEmailCode(
      targetEmail,
      "PASSWORD_RESET"
    );

    if (!result.success) {
      throw new Error("인증번호 발송 실패");
    }

    setCodeSent(true);
    setCodeExpiresAt(Date.now() + 300000);
    setResendAvailableAt(Date.now() + 60000);

  } catch {
    setError(
      "인증번호를 발송하지 못했어요. 다시 시도해 주세요."
    );
   } finally {
    setSendingCode(false);
  }
}

async function handleVerifyEmailCode() {
  if (sendingCode || verifyingCode || loading) return;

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
      "PASSWORD_RESET",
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
async function handleResetPassword() {
  if (loading || sendingCode || verifyingCode) return;

  if (
    !emailVerified ||
    !verificationToken ||
    Date.now() >= tokenExpiresAt
  ) {
    setError("이메일 인증을 먼저 완료해 주세요.");
    return;
  }

  if (
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/.test(newPassword)
  ) {
    setError(
      "비밀번호는 영문 대·소문자, 숫자, 특수문자를 포함하여 8자 이상이어야 해요."
    );
    return;
  }

  if (newPassword !== confirmPassword) {
    setError("비밀번호가 일치하지 않아요.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    const result = await resetPassword({
      email: email.trim(),
      newPassword,
      verificationToken
    });

    if (!result.success) {
      throw new Error("비밀번호 재설정 실패");
    }

    setVerificationToken("");
    setEmailVerified(false);
    setTokenExpiresAt(0);

    alert("비밀번호가 성공적으로 변경되었어요.");

    onSuccess();

  } catch {
    setError(
      "비밀번호를 변경하지 못했어요. 다시 시도해 주세요."
    );
  } finally {
    setLoading(false);
  }
}
return (
    <main className="screen signup-screen reset-password-screen">
      <header className="signup-header">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로가기"
        >
          <ChevronLeft size={24} />
        </button>

        <b>비밀번호 찾기</b>
        <span />
      </header>

      <div className="signup-heading">
        <h1>비밀번호를 잊으셨나요?</h1>
        <p>가입한 이메일을 인증하고 새 비밀번호를 설정해 주세요.</p>
      </div>

      <div className="signup-form">
        <div className="signup-field">
          <label>이메일</label>

          <div className="signup-email-wrap">
            <input
              type="email"
              placeholder="가입한 이메일을 입력해주세요"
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
      <span>이메일 인증이 완료됐어요</span>
    </div>
  )}
</div>

<div className="signup-field">
  <label>새 비밀번호</label>
          <input
            type="password"
            placeholder="새 비밀번호를 입력해주세요"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <small className="signup-hint">
            영문 대·소문자, 숫자, 특수문자 포함 8자 이상
          </small>
        </div>

        <div className="signup-field">
          <label>새 비밀번호 확인</label>

          <input
            type="password"
            placeholder="새 비밀번호를 다시 입력해주세요"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

       {error && (
  <ErrorNotice type="input" message={error} />
)}
        <button
  type="button"
  className="primary signup-submit"
  onClick={() => void handleResetPassword()}
  disabled={
    !emailVerified ||
    !verificationToken ||
    !newPassword ||
    !confirmPassword ||
    loading ||
    sendingCode ||
    verifyingCode
  }
>
  {loading ? "변경 중..." : "비밀번호 재설정"}
</button>
      </div>
    </main>
  );
}