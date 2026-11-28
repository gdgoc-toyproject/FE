
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { surveyQuestions } from './questions';
import './Survey.css';

const answerOptions = [
  '매우 그렇지 않다',
  '그렇지 않다',
  '보통이다',
  '그렇다',
  '매우 그렇다',
];

type SurveyAnswers = Record<string, number>;

function Survey() {
  const navigate = useNavigate();

  // 저장된 응답 데이터 불러오기
  const [answers, setAnswers] = useState<SurveyAnswers>(() => {
    try {
      const savedAnswers = localStorage.getItem('surveyAnswers');

      if (!savedAnswers) return {};

      const parsed: unknown = JSON.parse(savedAnswers);

      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        return {};
      }

      const restoredAnswers: SurveyAnswers = {};

      surveyQuestions.forEach((question) => {
        const key = `Q${question.id}`;
        const value = (parsed as Record<string, unknown>)[key];

        if (
          typeof value === 'number' &&
          Number.isInteger(value) &&
          value >= 1 &&
          value <= 5
        ) {
          restoredAnswers[key] = value;
        }
      });

      return restoredAnswers;
    } catch {
      return {};
    }
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  const currentQuestion = surveyQuestions[currentIndex];
  const totalQuestions = surveyQuestions.length;
  const currentKey = `Q${currentQuestion.id}`;

  const currentAnswer = answers[currentKey];

  // 모든 문항에 응답했는지 확인
  const isSurveyComplete = surveyQuestions.every(
    (question) => answers[`Q${question.id}`] !== undefined
  );

  // 현재 진행률
  const progress = ((currentIndex + 1) / totalQuestions) * 100;

  // 응답 데이터가 변경될 때마다 저장
  useEffect(() => {
    localStorage.setItem('surveyAnswers', JSON.stringify(answers));
  }, [answers]);

  // 답변 선택
  const handleAnswer = (value: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentKey]: value,
    }));
  };

  // 이전 문항 이동
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // 다음 문항 이동
  const handleNext = () => {
    if (currentAnswer === undefined) return;

    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      if (!isSurveyComplete) return;

      navigate('/result');
    }
  };

  return (
    <main className="survey-page">
      <header className="survey-header">
        <span className="survey-label">PERSONALITY TEST</span>

        <h1>나의 학습 성향 알아보기</h1>

        <p>
          각 질문을 읽고 나에게 가장 가까운 답변을 선택해 주세요.
        </p>
      </header>

      <section className="survey-container">
        <div className="survey-progress-info">
          <span>
            질문 {currentIndex + 1} / {totalQuestions}
          </span>

          <span>{Math.round(progress)}% 진행</span>
        </div>

        <div className="survey-progress-bar">
          <div
            className="survey-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="survey-question">
          <h2>QUESTION {currentQuestion.id}</h2>

          <p>{currentQuestion.question}</p>
        </div>

        <div className="survey-options">
          {answerOptions.map((option, index) => {
            const value = index + 1;
            const isSelected = currentAnswer === value;

            return (
              <button
                key={value}
                type="button"
                className={`survey-option ${isSelected ? 'selected' : ''}`}
                onClick={() => handleAnswer(value)}
                aria-pressed={isSelected}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="survey-navigation">
          <button
            type="button"
            className="survey-prev-button"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            이전
          </button>

          <button
            type="button"
            className="survey-next-button"
            onClick={handleNext}
            disabled={
              currentAnswer === undefined ||
              (currentIndex === totalQuestions - 1 && !isSurveyComplete)
            }
          >
            {currentIndex === totalQuestions - 1
              ? '결과 확인하기'
              : '다음'}
          </button>
        </div>
      </section>
    </main>
  );
}

export default Survey;
