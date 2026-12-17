import { useEffect, useRef, useState } from "react";
import { socialLogin } from "../services/auth";
import api from "../services/api";

interface OAuthCallbackProps {
  onSuccess: () => void;
  onProfileRequired: () => void;
}

export default function OAuthCallback({
  onSuccess,
  onProfileRequired,
}: OAuthCallbackProps) {
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const handleCallback = async () => {
      const params = new URLSearchParams(
        window.location.hash.slice(1)
      );

      const code = params.get("code");
      const loginError = params.get("error");
      const codeVerifier =
        sessionStorage.getItem("codeVerifier");

      const rememberMe =
        sessionStorage.getItem("rememberMe") === "true";

      // URL에서 인증 코드 제거
      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );

      // 일회용 인증 정보 제거
      sessionStorage.removeItem("codeVerifier");
      sessionStorage.removeItem("rememberMe");

      if (loginError || !code || !codeVerifier) {
        setError("소셜 로그인에 실패했습니다.");
        return;
      }

      try {
        const result = await socialLogin({
          code,
          codeVerifier,
          rememberMe,
        });

        if (!result.success || !result.data?.accessToken) {
          throw new Error("인증 실패");
        }

        // 기존 로그인 정보 제거
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("nickname");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("nickname");

        // 로그인 정보 저장
        const storage = rememberMe
          ? localStorage
          : sessionStorage;

        storage.setItem(
          "accessToken",
          result.data.accessToken
        );

        if (result.data.nickname) {
          storage.setItem(
            "nickname",
            result.data.nickname
          );
        }

        // 회원 정보 조회
        const response = await api.get(
          "/api/v1/users/me/info"
        );

        if (
          response.data?.data?.profileCompleted === false
        ) {
          onProfileRequired();
        } else if (
          response.data?.data?.profileCompleted === true
        ) {
          onSuccess();
        } else {
          throw new Error("회원 정보 확인 실패");
        }
      } catch {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("nickname");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("nickname");

        setError("소셜 로그인 처리에 실패했습니다.");
      }
    };

    void handleCallback();
  }, [onSuccess, onProfileRequired]);

  return (
    <main className="screen">
      {error ? (
        <div>
          <p>{error}</p>
          <button
            onClick={() => window.location.replace("/")}
          >
            돌아가기
          </button>
        </div>
      ) : (
        <p>소셜 로그인 처리 중입니다...</p>
      )}
    </main>
  );
}