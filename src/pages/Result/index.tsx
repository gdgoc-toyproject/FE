import { Link } from 'react-router-dom';

function Result() {
  return (
    <main>
      <h1>나의 성향 분석 결과</h1>
      <p>테스트를 통해 분석한 나의 학습 성향입니다.</p>

      <section>
        <h2>분석 결과</h2>
        <p>나의 주요 관심 분야와 학습 성향이 여기에 표시됩니다.</p>
      </section>

      <Link to="/recommendation">
        맞춤 교양 과목 확인하기
      </Link>
    </main>
  );
}

export default Result;