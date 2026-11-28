
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import './Home.css';

function Home() {
  return (
    <main className="home">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            YOUR CLASS FINDER
          </span>

          <h1>
            나에게 맞는 교양을
            <br />
            발견하다.
          </h1>

          <p>
            나의 관심 분야와 학습 성향을 분석하고
            <br />
            나에게 어울리는 교양 과목을 찾아보세요.
          </p>

          <div className="hero-buttons">
            <Link to="/survey">
              <Button variant="primary">
                성향 테스트 시작하기
              </Button>
            </Link>

            <Link to="/interest">
              <Button variant="secondary">
                관심 분야 선택하기
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="section-heading">
          <span>HOW IT WORKS</span>
          <h2>교양 과목 찾기, 어렵지 않아요.</h2>
          <p>세 가지 단계로 나에게 맞는 교양을 찾아보세요.</p>
        </div>

        <div className="steps">
          <Card className="step-card">
            <span>01</span>
            <h3>관심 분야 선택</h3>
            <p>평소 관심 있었던 학문 분야를 선택해요.</p>
          </Card>

          <Card className="step-card">
            <span>02</span>
            <h3>성향 테스트</h3>
            <p>간단한 질문을 통해 나의 학습 성향을 알아봐요.</p>
          </Card>

          <Card className="step-card">
            <span>03</span>
            <h3>맞춤 과목 추천</h3>
            <p>분석 결과를 바탕으로 교양 과목을 추천받아요.</p>
          </Card>
        </div>
      </section>
    </main>
  );
}

export default Home;
