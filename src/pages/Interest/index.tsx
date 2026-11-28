
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Interest.css';

const interestFields = [
  {
    name: '심리학',
    description: '인간의 심리와 행동',
  },
  {
    name: '철학',
    description: '인간과 사회에 대한 사유',
  },
  {
    name: '경제학',
    description: '경제 현상과 시장',
  },
  {
    name: '사회학',
    description: '사회 구조와 인간관계',
  },
  {
    name: '역사학',
    description: '역사적 사건과 문화',
  },
  {
    name: '과학',
    description: '자연 현상과 과학적 원리',
  },
];

function Interest() {
  const navigate = useNavigate();

  const [selectedInterests, setSelectedInterests] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('selectedInterests');

      if (!saved) return [];

      const parsed: unknown = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return parsed.filter(
        (item): item is string =>
          typeof item === 'string' &&
          interestFields.some((field) => field.name === item)
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      'selectedInterests',
      JSON.stringify(selectedInterests)
    );
  }, [selectedInterests]);

  const handleSelect = (name: string) => {
    setSelectedInterests((prev) =>
      prev.includes(name)
        ? prev.filter((item) => item !== name)
        : [...prev, name]
    );
  };

  const handleNext = () => {
    if (selectedInterests.length === 0) return;

    navigate('/survey');
  };

  return (
    <main className="interest-page">
      <header className="interest-header">
        <span className="interest-label">INTEREST</span>

        <h1>어떤 분야에 관심이 있나요?</h1>

        <p>
          관심 있는 분야를 자유롭게 선택해 주세요.
          <br />
          여러 개를 선택할 수 있어요.
        </p>
      </header>

      <section className="interest-grid">
        {interestFields.map((field) => {
          const isSelected = selectedInterests.includes(field.name);

          return (
            <button
              key={field.name}
              type="button"
              className={`interest-card ${isSelected ? 'selected' : ''}`}
              onClick={() => handleSelect(field.name)}
              aria-pressed={isSelected}
            >
              <h3>{field.name}</h3>
              <p>{field.description}</p>
            </button>
          );
        })}
      </section>

      <div className="interest-footer">
        <p className="interest-count">
          선택한 분야 <strong>{selectedInterests.length}</strong>개
        </p>

        <button
          type="button"
          className="interest-next-button"
          onClick={handleNext}
          disabled={selectedInterests.length === 0}
        >
          다음 단계
        </button>
      </div>
    </main>
  );
}

export default Interest;
