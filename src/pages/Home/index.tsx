import { Link } from 'react-router-dom';


function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <span className="tag">
            약 5분 · 20개 질문
          </span>
        </div>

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
  <div className="profile-placeholder">
    <span className="speech-bubble speech-left">
      발표?
    </span>

    <span className="profile-placeholder-text">
      나만의 프로필을
      <br />
      만들어봐요!
    </span>

    <span className="speech-bubble speech-right">
      팀플!
    </span>
  </div>
</div>
      </section>

      <main className="screen">
        <h2>이렇게 진행돼요</h2>

        <div className="steps">
          <div>
            <span>1</span>
            <b>성향 테스트</b>
            <small>20문항</small>
          </div>

          <div>
            <span>2</span>
            <b>학습 성향 프로필</b>
            <small>나만의 결과</small>
          </div>

          <div>
            <span>3</span>
            <b>교양 과목 추천</b>
            <small>프로필 기반</small>
          </div>

          <div>
            <span>4</span>
            <b>진로 활동 추천</b>
            <small>스펙 쌓기</small>
          </div>
        </div>

        <div className="bottom">
          <p className="muted small">
            대학생이라면 바로 시작할 수 있어요
          </p>

          <Link className="btn" to="/interest">
            프로필 만들기
          </Link>
        </div>
      </main>
    </>
  );
}

export default Home;