import {
  WifiOff,
  AlertCircle,
  RefreshCw,
  X
} from 'lucide-react';

type ErrorNoticeProps = {
  type: 'offline' | 'snackbar' | 'input' | 'retry';
  message?: string;
  onRetry?: () => void;
  onClose?: () => void;
};

export default function ErrorNotice({
  type,
  message,
  onRetry,
  onClose
}: ErrorNoticeProps) {

  if (type === 'offline') {
    return (
      <div className="notice-offline">
        <WifiOff size={16} />
        <span>인터넷 연결이 끊겼어요</span>
        <button onClick={onRetry}>다시 시도</button>
      </div>
    );
  }

  if (type === 'snackbar') {
    return (
      <div className="notice-snackbar">
        <AlertCircle size={18} />
        <span>
          {message || '잠시 문제가 생겼어요.'}
        </span>
        <button onClick={onClose} aria-label="닫기">
          <X size={16} />
        </button>
      </div>
    );
  }

  if (type === 'input') {
    return (
      <div className="notice-input">
        <AlertCircle size={14} />
        <span>
          {message || '입력 내용을 확인해 주세요.'}
        </span>
      </div>
    );
  }

  return (
    <div className="notice-retry">
      <RefreshCw size={24} />
      <b>정보를 불러오지 못했어요</b>
      <p>
        {message || '잠시 후 다시 시도해 주세요.'}
      </p>
      <button onClick={onRetry}>
        다시 불러오기
      </button>
    </div>
  );
}