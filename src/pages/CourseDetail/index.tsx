import { Link, useParams } from 'react-router-dom';

function CourseDetail() {
  const { id } = useParams();

  return (
    <main>
      <h1>교양 과목 상세 정보</h1>

      <section>
        <h2>과목 번호: {id}</h2>
        <p>과목명: 창의적 사고와 문제 해결</p>
        <p>과목 소개: 창의적인 아이디어를 탐구하고 문제 해결 능력을 기르는 과목입니다.</p>
      </section>

      <Link to="/recommendation">
        추천 과목 목록으로 돌아가기
      </Link>
    </main>
  );
}

export default CourseDetail;