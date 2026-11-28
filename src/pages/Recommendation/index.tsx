import { Link } from 'react-router-dom';

function Recommendation() {
  return (
    <main>
      <h1>맞춤 교양 과목 추천</h1>
      <p>나의 관심 분야와 성향을 바탕으로 추천하는 교양 과목입니다.</p>

      <section>
        <h2>추천 과목 1</h2>
        <p>창의적 사고와 문제 해결</p>
        <p>창의적인 아이디어를 탐구하는 과목입니다.</p>
        <Link to="/course/1">과목 상세 보기</Link>
      </section>

      <section>
        <h2>추천 과목 2</h2>
        <p>인공지능과 미래 사회</p>
        <p>인공지능 기술이 사회에 미치는 영향을 알아보는 과목입니다.</p>
        <Link to="/course/2">과목 상세 보기</Link>
      </section>
    </main>
  );
}

export default Recommendation;