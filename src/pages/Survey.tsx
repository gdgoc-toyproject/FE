import { useState } from "react";
import {
  surveyQuestions,
  weightQuestions,
  surveyOptions,
  weightOptions,
} from "../data/surveyQuestions";

interface SurveyProps {
  onBack: () => void;
  onComplete: (data: {
    preferences: Record<string, number>;
    weights: Record<string, number>;
    avoidances: string[];
  }) => Promise<void>;
}

// 피하고 싶은 수업 유형
const avoidanceOptions = [
  { id: "PRESENTATION", text: "발표가 있는 수업" },
  { id: "TEAM_PROJECT", text: "팀플이 있는 수업" },
  { id: "WEEKLY_ASSIGNMENT", text: "과제가 매주 있는 수업" },
  { id: "EXAM_HEAVY", text: "시험 비중이 높은 수업" },
  { id: "STRICT_ATTENDANCE", text: "출석을 엄격하게 보는 수업" },
];

// 문항 순서 섞기
function shuffleQuestions() {
  const shuffled = [...surveyQuestions];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}

export default function Survey({
  onBack,
  onComplete,
}: SurveyProps) {
  const [questions] = useState(shuffleQuestions);

  const [step, setStep] = useState<
    "preferences" | "weights" | "avoidances"
  >("preferences");

  const [index, setIndex] = useState(0);

  const [preferences, setPreferences] = useState<
    Record<string, number>
  >({});

  const [weights, setWeights] = useState<
    Record<string, number>
  >({});

  const [avoidances, setAvoidances] = useState<string[]>([]);
  const [noneSelected, setNoneSelected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalQuestions =
    questions.length + weightQuestions.length;

  const currentQuestion =
    step === "preferences"
      ? questions[index]
      : weightQuestions[index];

  const currentNumber =
    step === "preferences"
      ? index + 1
      : questions.length + index + 1;

  const completedQuestions =
    Object.keys(preferences).length +
    Object.keys(weights).length;

  const progress =
    (completedQuestions / totalQuestions) * 100;

  function selectAnswer(value: number) {
    if (!currentQuestion) return;

    if (step === "preferences") {
      setPreferences((prev) => ({
        ...prev,
        [currentQuestion.id]: value,
      }));
    } else if (step === "weights") {
      setWeights((prev) => ({
        ...prev,
        [currentQuestion.id]: value,
      }));
    }
  }

  function nextQuestion() {
    if (step === "preferences") {
      if (index === questions.length - 1) {
        setStep("weights");
        setIndex(0);
      } else {
        setIndex(index + 1);
      }
    } else if (step === "weights") {
      if (index === weightQuestions.length - 1) {
        setStep("avoidances");
        setIndex(0);
      } else {
        setIndex(index + 1);
      }
    }

    window.scrollTo(0, 0);
  }

  function previousQuestion() {
    if (loading) return;

    if (step === "avoidances") {
      setStep("weights");
      setIndex(weightQuestions.length - 1);
    } else if (step === "weights" && index === 0) {
      setStep("preferences");
      setIndex(questions.length - 1);
    } else if (step === "preferences" && index === 0) {
      onBack();
    } else {
      setIndex(index - 1);
    }

    window.scrollTo(0, 0);
  }

  function toggleAvoidance(id: string) {
    setNoneSelected(false);

    setAvoidances((prev) =>
      prev.includes(id)
        ? prev.filter((value) => value !== id)
        : [...prev, id]
    );
  }

  function selectNone() {
    setAvoidances([]);
    setNoneSelected(true);
  }

  async function handleSubmit() {
    if (loading) return;

    if (
      Object.keys(preferences).length !== 28 ||
      Object.keys(weights).length !== 7
    ) {
      setError("모든 문항에 답변해주세요.");
      return;
    }

    if (!noneSelected && avoidances.length === 0) {
      setError("피하고 싶은 수업 유형 또는 없음을 선택해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onComplete({
        preferences,
        weights,
        avoidances,
      });
    } catch {
      setError(
        "성향 분석에 실패했어요. 다시 시도해주세요."
      );
    } finally {
      setLoading(false);
    }
  }

  if (step === "avoidances") {
    return (
     <main className="screen survey-screen">
        <header className="nav">
          <button
            disabled={loading}
            onClick={previousQuestion}
          >
            ‹
          </button>

          <b>성향 테스트</b>

          <span />
        </header>

        <div className="progress">
          <i style={{ width: "100%" }} />
        </div>

        <div className="step-label">
          마지막 단계
        </div>

        <h1>
          피하고 싶은 수업
          <br />
          유형이 있나요?
        </h1>

        <p className="muted">
          여러 개 선택할 수 있어요.
        </p>

        <div className="options">
          {avoidanceOptions.map((item) => (
            <button
              key={item.id}
              disabled={loading}
              className={`option ${
                avoidances.includes(item.id)
                  ? "selected"
                  : ""
              }`}
              onClick={() =>
                toggleAvoidance(item.id)
              }
            >
              <span className="radio" />
              {item.text}
            </button>
          ))}

          <button
            disabled={loading}
            className={`option ${
              noneSelected ? "selected" : ""
            }`}
            onClick={selectNone}
          >
            <span className="radio" />
            없음
          </button>
        </div>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <div className="bottom button-row">
          <button
            className="outline"
            disabled={loading}
            onClick={previousQuestion}
          >
            이전
          </button>

          <button
            className="primary"
            disabled={
              loading ||
              (!noneSelected &&
                avoidances.length === 0)
            }
            onClick={() => void handleSubmit()}
          >
            {loading
              ? "분석 중..."
              : "성향 분석하기"}
          </button>
        </div>
      </main>
    );
  }

  const selectedValue =
    step === "preferences"
      ? preferences[currentQuestion.id]
      : weights[currentQuestion.id];

  const options =
    step === "preferences"
      ? surveyOptions
      : weightOptions;

  return (
    <main className="screen survey-screen">
      <header className="nav">
        <button onClick={previousQuestion}>
          ‹
        </button>

        <b>
          {step === "preferences"
            ? "성향 테스트"
            : "중요도 조사"}
        </b>

        <span className="muted">
          {currentNumber} / {totalQuestions}
        </span>
      </header>

      <div className="progress">
        <i style={{ width: `${progress}%` }} />
      </div>

      <div className="question-label">
        <span className="tag">
          {step === "preferences"
            ? "나의 학습 성향"
            : "중요도"}
        </span>

        <span className="step-label">
          Q{currentNumber}
        </span>
      </div>

      <h2 className="question-title">
        {currentQuestion.text}
      </h2>

      <p className="muted">
        {step === "preferences"
          ? "평소 수업을 들을 때의 나를 떠올려주세요."
          : "강의를 고를 때 이 항목이 나와 맞는 것이 얼마나 중요한가요?"}
      </p>

      <div className="options">
        {options.map((option, i) => (
          <button
            key={option}
            className={`option ${
              selectedValue === i + 1
                ? "selected"
                : ""
            }`}
            onClick={() => selectAnswer(i + 1)}
          >
            <span className="radio" />
            {option}
          </button>
        ))}
      </div>

      <div className="note">
        {step === "preferences"
          ? "정답은 없어요. 자신과 가장 가까운 답을 선택해주세요."
          : "중요도는 맞춤형 교양 추천에 반영돼요."}
      </div>

      <div className="bottom button-row">
        <button
          className="outline"
          onClick={previousQuestion}
        >
          이전
        </button>

        <button
          className="primary"
          disabled={!selectedValue}
          onClick={nextQuestion}
        >
          다음
        </button>
      </div>
    </main>
  );
}