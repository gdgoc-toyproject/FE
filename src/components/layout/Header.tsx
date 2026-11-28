import { Link } from 'react-router-dom';

function Header() {
  return (
    <header>
      <h2>
        <Link to="/">교양 추천 서비스</Link>
      </h2>

      <nav>
        <Link to="/">홈</Link>
        <Link to="/interest">관심 분야</Link>
        <Link to="/survey">성향 테스트</Link>
        <Link to="/recommendation">과목 추천</Link>
      </nav>
    </header>
  );
}

export default Header;