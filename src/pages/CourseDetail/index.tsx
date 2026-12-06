import { useNavigate } from 'react-router-dom';

function CourseDetail() {
  const navigate = useNavigate();

  return (
    <main className="screen gray">
      <div className="nav">
        <button onClick={() => navigate(-1)}>‹</button>
        <b>과목 상세 정보</b>
      </div>

      <h1>심리학의 이해</h1>

      <p>김성신 교수 · 02분반 · 3학점</p>

      <section className="panel">
        <h2>적합도 92%</h2>
        <p>나의 학습 성향과 잘 맞는 과목이에요.</p>
      </section>

      <section className="panel">
        <h2>이 과목이 맞는 이유</h2>
        <p>✓ 개인 보고서 중심으로 평가해요.</p>
        <p>✓ 팀 과제가 없어요.</p>
        <p>✓ 관심 분야와 일치해요.</p>
      </section>
    </main>
  );
}

export default CourseDetail;