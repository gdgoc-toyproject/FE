import { useState, useEffect } from 'react';
import './App.css';

const fields = [
  '심리', '철학', '경제', '역사',
  '문학', '예술', '사회', '과학',
  '환경', '미디어', '경영', '언어',
  '체육', 'IT·코딩', '법·정치', '음악'
];

const options = [
  '전혀 아니에요',
  '아닌 편이에요',
  '보통이에요',
  '그런 편이에요',
  '매우 그래요'
];

const questions = [
  '수업 시간에 나의 의견을 말하는 것이 즐거워요.',
  '사람들 앞에서 발표하는 것이 편해요.',
  '토론을 통해 생각을 정리하는 것이 좋아요.',
  '수업 중 적극적으로 질문하는 편이에요.',
  '발표가 있는 수업을 선호해요.',
  '팀원들과 함께 공부하는 것이 좋아요.',
  '역할을 나누어 과제를 하는 것이 편해요.',
  '다른 사람과 의견을 나누는 것이 즐거워요.',
  '팀 프로젝트에 적극적으로 참여해요.',
  '혼자보다 함께 공부하는 것이 좋아요.',
  '시험보다 보고서로 평가받는 것이 좋아요.',
  '개인 과제를 하는 것이 편해요.',
  '꾸준히 과제를 제출하는 방식이 좋아요.',
  '프로젝트에서 실력을 발휘하는 편이에요.',
  '시험보다 과제 중심 수업을 선호해요.',
  '직접 실습하며 배우는 것이 좋아요.',
  '체험 활동이 있는 수업을 선호해요.',
  '직접 만들어 보면서 배우는 것이 편해요.',
  '실제 사례를 통해 이해하는 것이 좋아요.',
  '실습 중심 수업에 더 집중할 수 있어요.'
];

const courses = [
  {
    name: '심리학의 이해',
    professor: '김성신',
    info: '02분반 · 3학점',
    score: 92,
    reason: '개인 과제 중심이라 혼자 깊게 파고드는 내 성향과 잘 맞아요.',
    warning: '중간고사 비중 40%'
  },
  {
    name: '미디어와 사회',
    professor: '이수정',
    info: '01분반 · 2학점',
    score: 87,
    reason: '관심 분야와 같고, 발표 없이 보고서로 평가해요.',
    warning: '읽기 자료가 많은 편이에요'
  },
  {
    name: '현대시 산책',
    professor: '박민영',
    info: '01분반 · 3학점',
    score: 81,
    reason: '이론을 차근차근 설명해 주는 녹화 강의예요.',
    warning: '매주 수시퀴즈가 한 번 있어요'
  }
];

const images = import.meta.glob(
  './assets/*.png',
  { eager: true, query: '?url', import: 'default' }
) as Record<string, string>;

function Animal({ name }: { name: string }) {
  const icons: Record<string, string> = {
    owl: '🦉',
    bee: '🐝',
    parrot: '🦜',
    beaver: '🦫',
    cheetah: '🐆'
  };

  const image = images[`./assets/${name}.png`];

  return image
    ? <img className="animal" src={image} alt={name} />
    : <span className={`animal emoji ${name}`}>{icons[name]}</span>;
}

function App() {
  const [page, setPage] = useState('home');
  const [interests, setInterests] = useState<string[]>([]);
  const [question, setQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [progress, setProgress] = useState(0);
  const [courseIndex, setCourseIndex] = useState(0);
  const [saved, setSaved] = useState<number[]>([]);
  const [sort, setSort] = useState(0);

  const course = courses[courseIndex];

  function go(next: string) {
    setPage(next);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (page !== 'loading') return;

    setProgress(0);

    const timer = window.setInterval(() => {
      setProgress(p => Math.min(p + 4, 100));
    }, 90);

    return () => window.clearInterval(timer);
  }, [page]);

  useEffect(() => {
    if (page === 'loading' && progress === 100) {
      setPage('result');
      window.scrollTo(0, 0);
    }
  }, [progress, page]);

  function toggleInterest(field: string) {
    if (interests.includes(field)) {
      setInterests(interests.filter(v => v !== field));
    } else if (interests.length < 5) {
      setInterests([...interests, field]);
    }
  }

  function answer(value: number) {
    const updated = [...answers];
    updated[question] = value;
    setAnswers(updated);
  }

  function nextQuestion() {
    if (question === 19) {
      go('loading');
    } else {
      setQuestion(question + 1);
    }
  }

  function previousQuestion() {
    if (question === 0) {
      go('interest');
    } else {
      setQuestion(question - 1);
    }
  }

  function toggleSave() {
    setSaved(old =>
      old.includes(courseIndex)
        ? old.filter(i => i !== courseIndex)
        : [...old, courseIndex]
    );
  }

  const categories = [
    '발표·토론', '팀플', '평가', '학습 방식'
  ];

  const styles = [
    {
      title: '발표',
      value: 68,
      label: '부담돼요',
      left: '부담돼요',
      right: '즐거워요',
      desc: '발표는 짧게 한두 번이면 괜찮아요'
    },
    {
      title: '팀플',
      value: 76,
      label: '혼자가 편해요',
      left: '혼자가 편해요',
      right: '함께가 좋아요',
      desc: '역할이 나뉜 팀 과제보다 개인 과제가 편해요'
    },
    {
      title: '평가',
      value: 76,
      label: '과제형',
      left: '시험형',
      right: '과제형',
      desc: '보고서·과제로 평가받을 때 실력이 잘 나와요'
    },
    {
      title: '학습 방식',
      value: 62,
      label: '이론 탐구',
      left: '이론 탐구',
      right: '실습·체험',
      desc: '개념을 먼저 이해하고 넘어가는 걸 좋아해요'
    }
  ];

  return (
    <div className={`phone ${page}`}>

      {/* 01 메인 화면 */}
      {page === 'home' && (
        <>
          <section className="hero">
            <span className="pill">약 5분 · 20개 질문</span>

            <h1>
              나의 학습 성향
              <br />
              프로필 만들기
            </h1>

            <p>
              간단한 테스트로 나의 학습 성향을 알아보고,
              <br />
              그 프로필로 꼭 맞는 교양 과목을 추천받아요.
            </p>

            <div className="hero-art">
              <span className="bubble first">발표?</span>

              <div className="hero-animal">
                <Animal name="owl" />
              </div>

              <span className="bubble second">팀플!</span>
            </div>
          </section>

          <section className="home-content">
            <h3>이렇게 진행돼요</h3>

            <div className="steps">
              {[
                ['성향 테스트', '20문항'],
                ['학습 성향 프로필', '나만의 결과'],
                ['교양 과목 추천', '프로필 기반'],
                ['진로 활동 추천', '스펙 쌓기']
              ].map((item, i) => (
                <div className="step-card" key={i}>
                  <span>{i + 1}</span>
                  <b>{item[0]}</b>
                  <small>{item[1]}</small>
                </div>
              ))}
            </div>

            <div className="bottom">
              <p className="muted center">
                대학생이라면 바로 시작할 수 있어요
              </p>

              <button
                className="primary"
                onClick={() => go('interest')}
              >
                프로필 만들기
              </button>
            </div>
          </section>
        </>
      )}

      {/* 02 관심 분야 선택 */}
      {page === 'interest' && (
        <main className="screen">
          <header className="nav">
            <button onClick={() => go('home')}>‹</button>

            <button
              className="skip"
              onClick={() => {
                setInterests([]);
                go('survey');
              }}
            >
              건너뛰기
            </button>
          </header>

          <div className="progress">
            <i style={{ width: '40%' }} />
          </div>

          <div className="step-label">STEP 1 / 3</div>

          <h1>
            어떤 분야에
            <br />
            관심 있나요?
          </h1>

          <p className="muted">
            관심 분야와 가까운 과목을 먼저 추천해 드려요.
            <br />
            최대 5개까지 고를 수 있어요.
          </p>

          <div className="chips">
            {fields.map(field => (
              <button
                key={field}
                className={`chip ${
                  interests.includes(field) ? 'selected' : ''
                }`}
                onClick={() => toggleInterest(field)}
              >
                {interests.includes(field) && '✓ '}
                {field}
              </button>
            ))}
          </div>

          <div className="bottom">
            <p className="center muted">
              <b className="purple">{interests.length}</b>
              {' / 5 선택했어요'}
            </p>

            <button
              className="primary"
              onClick={() => go('survey')}
            >
              다음
            </button>
          </div>
        </main>
      )}

      {/* 03 성향 테스트 */}
      {page === 'survey' && (
        <main className="screen">
          <header className="nav">
            <button onClick={previousQuestion}>‹</button>

            <b>성향 테스트</b>

            <span className="muted">
              {question + 1} / 20
            </span>
          </header>

          <div className="progress">
            <i
              style={{
                width: `${(question + 1) * 5}%`
              }}
            />
          </div>

          <div className="question-label">
            <span className="tag">
              {categories[Math.floor(question / 5)]}
            </span>

            <span className="step-label">
              Q{question + 1}
            </span>
          </div>

          <h2 className="question-title">
            {questions[question]}
          </h2>

          <p className="muted">
            지금 나와 가장 가까운 답을 골라주세요
          </p>

          <div className="options">
            {options.map((option, i) => (
              <button
                key={option}
                className={`option ${
                  answers[question] === i + 1
                    ? 'selected'
                    : ''
                }`}
                onClick={() => answer(i + 1)}
              >
                <span className="radio" />
                {option}
              </button>
            ))}
          </div>

          <div className="note">
            발표 → 팀플 → 평가 → 학습 방식 순서로 물어봐요.
            답은 언제든 고칠 수 있어요.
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
              disabled={!answers[question]}
              onClick={nextQuestion}
            >
              다음
            </button>
          </div>
        </main>
      )}

      {/* 04 성향 분석 로딩 */}
      {page === 'loading' && (
        <main className="screen loading-content">

          <div className="orbit">
            {[
              'bee',
              'parrot',
              'beaver',
              'cheetah',
              'owl'
            ].map((name, i) => (
              <div
                className={`orbit-animal animal-${i}`}
                key={name}
              >
                <Animal name={name} />
              </div>
            ))}

            <div
              className="ring"
              style={{
                background: `conic-gradient(
                  #391578 ${progress}%,
                  #eadbf7 0
                )`
              }}
            >
              <div>
                <strong>{progress}%</strong>
                <small>분석 중</small>
              </div>
            </div>
          </div>

          <h2 className="center">
            OO님의 학습 성향을
            <br />
            분석하고 있어요
          </h2>

          <p className="muted center">
            20개 답변을 바탕으로
            <br />
            나의 학습 성향 프로필을 만들고 있어요
          </p>

          <section className="card loading-list">
            {[
              '답변 20개 확인 완료',
              '발표·팀플 성향 분석',
              '평가·학습 방식 분석',
              '나에게 맞는 교양 과목 찾기'
            ].map((label, i) => (
              <div key={label}>
                <span
                  className={`check ${
                    progress >= (i + 1) * 25
                      ? 'complete'
                      : ''
                  }`}
                >
                  {progress >= (i + 1) * 25
                    ? '✓'
                    : ''}
                </span>

                {label}
              </div>
            ))}
          </section>

          <div className="tip">
            <span className="tag">TIP</span>
            같은 교양이라도 분반마다 평가 방식이 달라요.
            분반까지 비교해서 추천해 드릴게요.
          </div>
        </main>
      )}

      {/* 05 학습 성향 프로필 */}
      {page === 'result' && (
        <>
          <div className="result-header">
            <header className="nav">
              <button onClick={() => go('home')}>‹</button>
              <span>테스트 결과</span>
            </header>

            <h2>나의 학습 성향 프로필</h2>
          </div>

          <main className="screen gray result-body">

            <section className="card">
              <div className="profile">
                <Animal name="owl" />

                <div>
                  <small className="muted">OO님은</small>
                  <h2>차근차근 혼자 탐구형</h2>
                </div>
              </div>

              <p className="muted">
                혼자 깊이 파고드는 공부를 좋아하고,
                시험보다 과제로 실력을 보여줄 때
                힘이 나는 타입이에요.
              </p>

              <div className="tags">
                {[
                  '혼자 공부',
                  '과제형 평가',
                  '이론 탐구',
                  '발표 짧게'
                ].map(tag => (
                  <span className="tag" key={tag}>
                    #{tag}
                  </span>
                ))}
              </div>
            </section>

            <section className="card">
              <div className="between">
                <h3>4가지 학습 스타일</h3>

                <small className="muted">
                  20문항 기준
                </small>
              </div>

              {styles.map((item, i) => (
                <div
                  className="style-item"
                  key={item.title}
                >
                  <div className="between">
                    <b>{item.title}</b>

                    <span className="tag">
                      {item.label} {item.value}%
                    </span>
                  </div>

                  <div className="style-bar">
                    <i
                      style={{
                        left: `${
                          i === 2
                            ? item.value
                            : 100 - item.value
                        }%`
                      }}
                    />
                  </div>

                  <div className="between muted small">
                    <span>{item.left}</span>
                    <span>{item.right}</span>
                  </div>

                  <p className="muted small">
                    {item.desc}
                  </p>
                </div>
              ))}
            </section>

            <section className="card">
              <h3>나에게 맞는 수업 vs 주의할 수업</h3>

              <b className="purple">✓ 잘 맞아요</b>

              <p>
                개인 보고서·과제 중심 수업,
                이론을 차근차근 설명하는 강의
              </p>

              <b className="orange">● 주의해요</b>

              <p>
                조별 발표가 많은 수업,
                매주 토론으로 평가하는 수업
              </p>
            </section>

            <div className="bottom button-row">
              <button
                className="outline"
                onClick={() => go('interest')}
              >
                프로필 수정
              </button>

              <button
                className="primary"
                onClick={() => go('recommendation')}
              >
                추천 과목 보기
              </button>
            </div>
          </main>
        </>
      )}

      {/* 06 추천 교양 과목 */}
      {page === 'recommendation' && (
        <main className="screen gray">
          <header className="nav">
            <button onClick={() => go('result')}>‹</button>
            <b>추천 교양 과목</b>
            <span />
          </header>

          <section className="banner">
            <div className="between">
              <small>나의 학습 성향 프로필</small>

              <button onClick={() => go('result')}>
                프로필 보기 ›
              </button>
            </div>

            <h2>차근차근 혼자 탐구형</h2>

            <div className="tags">
              {[
                '과제형 평가',
                '개인 학습',
                '발표 짧게'
              ].map(tag => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </section>

          <h3>
            프로필에 맞는 과목
            {' '}
            <span className="purple">3</span>
          </h3>

          <div className="tags">
            {[
              '적합도순',
              '후기 많은순',
              '과제 적은순'
            ].map((label, i) => (
              <button
                key={label}
                className={`sort ${
                  sort === i ? 'active' : ''
                }`}
                onClick={() => setSort(i)}
              >
                {label}
              </button>
            ))}
          </div>

          {(
            sort === 1
              ? [1, 0, 2]
              : sort === 2
                ? [2, 1, 0]
                : [0, 1, 2]
          ).map(i => (
            <section
              className="card course-card"
              key={i}
              onClick={() => {
                setCourseIndex(i);
                go('detail');
              }}
            >
              <div className="between">
                <div>
                  <h3>{courses[i].name}</h3>

                  <p className="muted small">
                    {courses[i].professor} 교수 ·{' '}
                    {courses[i].info}
                  </p>
                </div>

                <div className="score">
                  <small>적합도</small>
                  <b>{courses[i].score}%</b>
                </div>
              </div>

              <div className="note">
                <small className="step-label">
                  추천 이유
                </small>

                <p>{courses[i].reason}</p>
              </div>

              <small className="orange">
                ● 주의 · {courses[i].warning}
              </small>
            </section>
          ))}
        </main>
      )}

      {/* 07 과목 상세 정보 */}
      {page === 'detail' && (
        <main className="screen gray">
          <header className="nav">
            <button
              onClick={() => go('recommendation')}
            >
              ‹
            </button>

            <button
              className="purple"
              onClick={toggleSave}
            >
              {saved.includes(courseIndex) ? '♥' : '♡'}
            </button>
          </header>

          <div className="tags">
            <span className="tag">교양선택</span>
            <span className="sort">사회과학</span>
          </div>

          <h1>{course.name}</h1>

          <p>
            {course.professor} 교수 · {course.info}
          </p>

          <p className="muted small">
            화 3·4교시 · 수정관 301호
          </p>

          <section className="card match">
            <div className="match-ring">
              {course.score}%
            </div>

            <div>
              <small className="muted">적합도</small>

              <h3>
                내 학습 성향 프로필과
                <br />
                잘 맞는 과목이에요
              </h3>
            </div>
          </section>

          <section className="card">
            <h3>이 과목이 맞는 이유</h3>

            <p>✓ 평가가 개인 보고서 60%예요</p>
            <p>✓ 팀 과제가 없어요</p>
            <p>✓ 관심 분야와 관련된 과목이에요</p>
          </section>

          <section className="card warning">
            <h3 className="orange">
              ● 미리 알아두세요
            </h3>

            <p>· {course.warning}</p>
            <p>· 출석을 꼼꼼히 확인하는 수업이에요</p>
          </section>

          <section className="card">
            <div className="between">
              <h3>후기 근거</h3>

              <small className="muted">
                예시 후기 데이터
              </small>
            </div>

            {[
              ['과제 양 적당해요', 72],
              ['시험 난이도 보통이에요', 58],
              ['발표 없어요', 90],
              ['팀플 없어요', 95]
            ].map(([label, value]) => (
              <div className="review" key={label}>
                <div className="between">
                  <p>{label}</p>

                  <b className="purple">{value}%</b>
                </div>

                <div className="progress">
                  <i style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}

            <div className="note">
              ⓘ 실제 강의 운영 방식과 다를 수 있어요.
            </div>
          </section>

          <div className="bottom">
            <button
              className="primary"
              onClick={toggleSave}
            >
              {saved.includes(courseIndex)
                ? '✓ 관심 과목에 담았어요'
                : '관심 과목에 담기'}
            </button>
          </div>
        </main>
      )}
    </div>
  );
}

export default App;