type ErrorType = 'offline' | 'server' | 'analysis' | 'notFound';

type ErrorScreenProps = {
  type: ErrorType;
  onRetry: () => void;
  onHome: () => void;
  onRecommendation: () => void;
};

const images = import.meta.glob(
  '../assets/*.png',
  { eager: true, query: '?url', import: 'default' }
) as Record<string, string>;

const errorData = {
  offline: {
    animal: 'owl',
    icon: '!',
    title: '인터넷 연결이 끊겼어요',
    description: '와이파이나 모바일 데이터가 켜져 있는지 확인한 뒤 다시 시도해 주세요.',
    button: '다시 시도하기',
  },
  server: {
    animal: 'beaver',
    icon: '!',
    title: '잠시 문제가 생겼어요',
    description: '저희 쪽 서버에 일시적인 문제가 있어요. 잠시 후 다시 시도해 주세요.',
    button: '다시 시도하기',
  },
  analysis: {
    animal: 'bee',
    icon: '↻',
    title: '성향 분석을 끝내지 못했어요',
    description: '분석을 완료하지 못했어요. 다시 시도해 주세요.',
    button: '다시 분석하기',
  },
  notFound: {
    animal: 'parrot',
    icon: '?',
    title: '찾는 페이지가 없어요',
    description: '주소가 바뀌었거나 더 이상 열리지 않는 과목일 수 있어요.',
    button: '추천 과목 보러 가기',
  },
};

export default function ErrorScreen({
  type,
  onRetry,
  onHome,
  onRecommendation,
}: ErrorScreenProps) {
  const data = errorData[type];

  return (
    <main className="error-screen">
      <div className="error-content">
        <div className="error-character">
          <img
            src={images[`../assets/${data.animal}.png`]}
            alt=""
          />
          <span className={`error-symbol ${type}`}>
            {data.icon}
          </span>
        </div>

        <h2>{data.title}</h2>
        <p>{data.description}</p>

        
        {type === 'server' && (
  <small>
    오류 코드 500 · 문제가 계속되면 마이페이지 &gt; 문의하기
  </small>
)}
        {type === 'notFound' && (
          <small>오류 코드 404</small>
        )}
      </div>

      <div className="error-actions">
        <button
          className="error-primary"
          onClick={
            type === 'notFound'
              ? onRecommendation
              : onRetry
          }
        >
          {data.button}
        </button>

        {type !== 'offline' && (
          <button
            className="error-secondary"
            onClick={onHome}
          >
            {type === 'analysis'
              ? '나중에 할게요'
              : '홈으로 가기'}
          </button>
        )}
      </div>
    </main>
  );
}