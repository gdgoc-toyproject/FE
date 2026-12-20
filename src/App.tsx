
import { useState, useEffect } from 'react';
import { House, BookOpen, Heart, UserRound } from 'lucide-react';
import './App.css';
import Signup from './pages/Signup';
import ResetPassword from "./pages/ResetPassword";
import Login from './pages/Login';
import OAuthCallback from './pages/OAuthCallback';
import SocialProfile from './pages/SocialProfile';
import ErrorScreen from './components/ErrorScreen';
import ErrorNotice from './components/ErrorNotice';
import { logout, withdraw } from './services/auth';
import Survey from './pages/Survey';
import MyPage from './pages/MyPage';
import Favorites from './pages/Favorites';
import owlImage from './assets/owl.png';
import beeImage from './assets/bee.png';
import parrotImage from './assets/parrot.png';
import beaverImage from './assets/beaver.png';
import cheetahImage from './assets/cheetah.png';

import {
  getInterests,
  updateInterests
} from './services/interest';
import {
  saveSurveyAnswers,
  analyzeProfile,
  getLatestProfile
} from './services/survey';

import {
  createRecommendation,
  getRecommendation,
  getMyRecommendations
} from './services/recommendation';
import {
  getCourseDetail,
  getCourseSections,
  getSectionDetail,
  getCourseReviews
} from './services/course';

import {
  addFavorite,
  getFavorites,
  deleteFavorite,
  type Favorite
} from './services/favorite';

const fields = [
  '심리', '철학', '경제', '역사',
  '문학', '예술', '사회', '과학',
  '환경', '미디어', '경영', '언어',
  '체육', 'IT·코딩', '법·정치', '음악'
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
  
const [page, setPage] = useState(() => {
  if (window.location.pathname === '/oauth/callback') {
    return 'oauthCallback';
  }

  const accessToken =
    sessionStorage.getItem('accessToken') ||
    localStorage.getItem('accessToken');

  if (
    accessToken &&
    sessionStorage.getItem('profileRequired') === 'true'
  ) {
    return 'socialProfile';
  }

  return accessToken ? 'home' : 'login';
});
  const [detailBackPage, setDetailBackPage] =
  useState<'recommendation' | 'favorites'>('recommendation');

 const [isLoggedIn, setIsLoggedIn] = useState(
  Boolean(
    sessionStorage.getItem('accessToken') ||
    localStorage.getItem('accessToken')
  )
);

 const [nickname, setNickname] = useState(
  sessionStorage.getItem('nickname') ||
  localStorage.getItem('nickname') ||
  ''
);

 const [interests, setInterests] = useState<string[]>([]);

const [profile, setProfile] = useState<{
  profileId: number;
  answerId: number;
  userId: number;
  profileData: {
    scores: Record<string, number>;
    levels: Record<string, string>;
    weights: Record<string, number>;
    avoidances: string[];
  };
  summary: string | null;
  analyzedAt: string;
} | null>(null);
  const [interestLoading, setInterestLoading] = useState(false);
  const [interestSaving, setInterestSaving] = useState(false);
  const [interestError, setInterestError] = useState('');
  
  const [progress, setProgress] = useState(0);
  const [recommendSort, setRecommendSort] = useState(0);
  const [errorType, setErrorType] = useState<
  'offline' | 'server' | 'analysis' | 'notFound' | null
>(null);
const [retryAnswerId, setRetryAnswerId] = useState<number | null>(null);
const [isOffline, setIsOffline] = useState(!navigator.onLine);
useEffect(() => {
  const handleOffline = () => {
    setIsOffline(true);
  };

  const handleOnline = () => {
    setIsOffline(false);
  };

  window.addEventListener('offline', handleOffline);
  window.addEventListener('online', handleOnline);

  setIsOffline(!navigator.onLine);

  return () => {
    window.removeEventListener('offline', handleOffline);
    window.removeEventListener('online', handleOnline);
  };
}, []);
  
const [saved, setSaved] = useState<number[]>([]);
const [favoriteLoading, setFavoriteLoading] = useState(true);
const [favoriteSaving, setFavoriteSaving] = useState(false);
const [favoriteError, setFavoriteError] = useState('');

  const [recommendedCourses, setRecommendedCourses] = useState<{
  recommendationItemId: number;
  courseId: number;
  courseName: string;
  sectionId: number | null;
  sectionNumber: number | null;
  professorId: number;
  professorName: string;
  courseAnalysisId: number;
  matchScore: number;
  rankOrder: number;
  reason: string;
  cautions: string[];
}[]>([]);

const [recommendationLoading, setRecommendationLoading] = useState(false);
const [recommendationError, setRecommendationError] = useState('');
const [selectedCourse, setSelectedCourse] =
  useState<(typeof recommendedCourses)[number] | Favorite | null>(null);
const selectedRecommendation = selectedCourse
  ? 'matchScore' in selectedCourse
    ? selectedCourse
    : recommendedCourses.find(
        item =>
          item.courseId === selectedCourse.courseId &&
          item.sectionId === selectedCourse.sectionId
      ) ?? null
  : null;
const [courseDetail, setCourseDetail] = useState<{
  courseId: number;
  courseCode: string;
  courseName: string;
  category: string;
  credits: number;
  description: string | null;
  averageRating: number | null;
  reviewCount: number;
} | null>(null);

const [detailLoading, setDetailLoading] = useState(false);
const [detailError, setDetailError] = useState('');
const [courseAnalysis, setCourseAnalysis] = useState<{
  courseAnalysisId: number;
  courseId: number;
  sectionId: number | null;
  professorId: number | null;
  analysisScope: string;
  reviewCount: number;
  analyzedReviewCount: number;
  insufficientData: boolean;
  scores: Record<string, number | null>;
  avoidanceCounts: Record<string, number | null>;
  featureStatics: Record<string, {
    category: string;
    mention_count: number;
    present_count: number;
    absent_count: number;
    frequency_distribution: Record<string, number>;
    value_distribution: Record<string, number>;
  }>;
  analyzedAt: string;
} | null>(null);
const [, setSections] = useState<{
  sectionId: number;
  courseId: number;
  professorId: number;
  professorName: string;
  sectionNumber: number;
  year: number;
  semester: string;
}[]>([]);
 
 const [, setReviews] = useState<{
  reviewId: number;
  courseId: number;
  sectionId: number | null;
  professorId: number;
  professorName: string;
  content: string;
  rating: number | null;
  createdAt: string;
  updatedAt: string;
}[]>([]);

  const [favoriteBackPage, setFavoriteBackPage] =
  useState('home');

function go(next: string) {
  if (
    next === 'favorites' &&
    page !== 'favorites' &&
    page !== 'detail'
  ) {
    setFavoriteBackPage(page);
  }

  setPage(next);
  window.scrollTo(0, 0);
}

  // 프로필 만들기 버튼
   async function loadLatestProfile() {
  try {
    const result = await getLatestProfile();
    console.log("성향 프로필 데이터:", result.data);

    if (result.success && result.data?.profileData) {
      setProfile(result.data);
      console.log('기존 성향 프로필 조회 성공');
      go('result');
    } else {
      go('interest');
    }
  } catch (error) {
    console.error('성향 프로필 조회 실패:', error);
    go('interest');
  }
}

function startProfile() {
  if (isLoggedIn) {
    void loadLatestProfile();
  } else {
    go('login');
  }
}
 // 로그인 성공 처리
function handleLoginSuccess() {
  setIsLoggedIn(true);

  setNickname(
    sessionStorage.getItem('nickname') ||
    localStorage.getItem('nickname') ||
    ''
  );

  go('home');
}

  // 로그아웃 처리
  function clearLoginState() {
  sessionStorage.removeItem('profileRequired');
  sessionStorage.removeItem('codeVerifier');
  sessionStorage.removeItem('rememberMe');
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('nickname');

  localStorage.removeItem('accessToken');
  localStorage.removeItem('nickname');

    setIsLoggedIn(false);
    setNickname('');
    setInterests([]);
    setProfile(null);
    setRecommendedCourses([]);
setSelectedCourse(null);
setCourseDetail(null);
setSections([]);
setReviews([]);
setCourseAnalysis(null);

setRecommendationLoading(false);
setRecommendationError('');
setDetailLoading(false);
setDetailError('');
    setInterestError('');
    setInterestLoading(false);
    setInterestSaving(false);
    
    setProgress(0);
    
    setSaved([]);
   

   go('login');
  }
async function handleLogout() {
  try {
    const result = await logout();

    if (!result.success) {
      throw new Error('로그아웃 실패');
    }

    clearLoginState();
  } catch (error) {
    console.error('로그아웃 실패:', error);
    alert('로그아웃에 실패했습니다. 다시 시도해주세요.');
  }
}

async function handleWithdraw() {
  const confirmed = window.confirm(
    '정말 탈퇴하시겠습니까? 모든 회원 정보와 관련 데이터가 삭제되며 복구할 수 없습니다.'
  );

  if (!confirmed) return;

  try {
    const result = await withdraw();

    if (!result.success) {
      throw new Error('회원탈퇴 실패');
    }

    clearLoginState();
    alert('회원탈퇴가 완료되었습니다.');
  } catch (error) {
    console.error('회원탈퇴 실패:', error);
    alert('회원탈퇴에 실패했습니다. 다시 시도해주세요.');
  }
}
// 인증 만료 시 자동 로그아웃
useEffect(() => {
  function handleAuthExpired() {
    clearLoginState();
  }

  window.addEventListener('auth-expired', handleAuthExpired);
  return () => {
    window.removeEventListener(
      'auth-expired',
      handleAuthExpired
    );
  };
}, []);

// 마이페이지 진입 시 기존 성향 프로필 조회
useEffect(() => {
  if (
  !isLoggedIn ||
  !['home', 'mypage', 'recommendation'].includes(page)
) return;

  let active = true;

  async function loadMyPageProfile() {
    try {
      const result = await getLatestProfile();

      if (active && result.success) {
        setProfile(
          result.data?.profileData ? result.data : null
        );
      }
    } catch (error) {
      console.error('마이페이지 성향 조회 실패:', error);
    }
  }

  void loadMyPageProfile();

  return () => {
    active = false;
  };
}, [page, isLoggedIn]);



// 기존 추천 결과 조회
useEffect(() => {
  if (!isLoggedIn) return;

  if (page === 'recommendation' || page === 'mypage') {
    void loadLatestRecommendation();
  }
}, [page, isLoggedIn]);

// 기존 관심 과목 불러오기
useEffect(() => {
  if (
    !isLoggedIn ||
    (page !== 'detail' && page !== 'mypage')
  ) return;

  let active = true;

  async function loadFavorites() {
    setFavoriteLoading(true);
    setFavoriteError('');

    try {
      const result = await getFavorites();

      if (!active) return;

      if (!result.success || !Array.isArray(result.data)) {
        throw new Error('관심 과목 조회 실패');
      }

      setSaved(
        result.data.map(item => item.sectionId)
      );
    } catch (error) {
      if (!active) return;

      console.error('관심 과목 조회 실패:', error);
      setFavoriteError('관심 과목을 불러오지 못했어요.');
    } finally {
      if (active) {
        setFavoriteLoading(false);
      }
    }
  }

  void loadFavorites();

  return () => {
    active = false;
  };
}, [isLoggedIn, page]);
  // 기존 관심 분야 불러오기
  useEffect(() => {
    if (page !== 'interest' || !isLoggedIn) return;

    let active = true;

    async function loadInterests() {
      setInterestLoading(true);
      setInterestError('');

      try {
        const result = await getInterests();

        if (!active) return;

        if (result.success && Array.isArray(result.data?.interests)) {
          setInterests(result.data.interests);

          console.log(
            '관심 분야 조회 성공:',
            result.data.interests
          );
        } else {
          setInterestError(
            '관심 분야를 불러오지 못했어요.'
          );
        }
      } catch (error) {
        if (!active) return;

        console.error('관심 분야 조회 실패:', error);

        setInterestError(
          '관심 분야를 불러오지 못했어요.'
        );
      } finally {
        if (active) {
          setInterestLoading(false);
        }
      }
    }

    void loadInterests();

    return () => {
      active = false;
    };
  }, [page, isLoggedIn]);

  // 관심 분야 저장
  async function saveInterests(
    selectedInterests: string[]
  ) {
    if (interestLoading || interestSaving) return;

    setInterestSaving(true);
    setInterestError('');

    try {
      const result = await updateInterests(
        selectedInterests
      );

      if (result.success) {
        setInterests(selectedInterests);

        console.log(
          '관심 분야 저장 성공:',
          result.data
        );

        go('survey');
      } else {
        setInterestError(
          '관심 분야 저장에 실패했어요.'
        );
      }
    } catch (error) {
      console.error('관심 분야 저장 실패:', error);

      setInterestError(
        '관심 분야 저장에 실패했어요. 다시 시도해주세요.'
      );
    } finally {
      setInterestSaving(false);
    }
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
    if (interestLoading || interestSaving) return;

    if (interests.includes(field)) {
      setInterests(interests.filter(v => v !== field));
    } else if (interests.length < 5) {
      setInterests([...interests, field]);
    }
  }


async function handleSurveyComplete(data: {
  preferences: Record<string, number>;
  weights: Record<string, number>;
  avoidances: string[];
}) {
  const answerResult = await saveSurveyAnswers(data);

  if (!answerResult.success || !answerResult.data?.answerId) {
    throw new Error('성향 테스트 저장 실패');
  }

  const answerId = answerResult.data.answerId;
  setRetryAnswerId(answerId);

  console.log('성향 테스트 저장 성공');

  try {
    const profileResult = await analyzeProfile(answerId);

    if (!profileResult.success || !profileResult.data) {
      throw new Error('성향 분석 실패');
    }

    setProfile(profileResult.data);

    console.log('성향 분석 성공:', profileResult.data);

    go('result');

  } catch (error) {
    console.error('성향 분석 실패:', error);

    setErrorType(
      !navigator.onLine ? 'offline' : 'analysis'
    );
  }
}

async function retryAnalysis() {
  if (retryAnswerId === null) return;

  try {
    const result = await analyzeProfile(retryAnswerId);

    if (!result.success || !result.data) {
      throw new Error('성향 재분석 실패');
    }

    setProfile(result.data);
    setRetryAnswerId(null);
    setErrorType(null);

    go('result');

  } catch (error) {
    console.error('성향 재분석 실패:', error);

    setErrorType(
      !navigator.onLine ? 'offline' : 'analysis'
    );
  }
}
// 기존 추천 결과 불러오기
async function loadLatestRecommendation() {
  setRecommendationLoading(true);
  setRecommendationError('');

  try {
    const history = await getMyRecommendations();

    if (!history.success || !Array.isArray(history.data)) {
      throw new Error('추천 기록 조회 실패');
    }

    const latest = history.data.find(
      (item: { completedAt: string | null }) =>
        item.completedAt != null
    );

    if (!latest) {
      setRecommendedCourses([]);
      return;
    }

    const result = await getRecommendation(
      latest.recommendationId
    );

    if (
      !result.success ||
      !Array.isArray(result.data?.recommendations)
    ) {
      throw new Error('추천 결과 조회 실패');
    }

    setRecommendedCourses(result.data.recommendations);

    console.log('기존 추천 결과 조회 성공:', result.data);
  } catch (error) {
    console.error('추천 결과 조회 실패:', error);
    setRecommendationError(
      '기존 추천 결과를 불러오지 못했어요.'
    );
  } finally {
    setRecommendationLoading(false);
  }
}


async function handleRecommendation() {
  if (!profile || recommendationLoading) return;

  setRecommendationLoading(true);
  setRecommendationError('');
  setRecommendedCourses([]);

  try {
    const result = await createRecommendation(profile.profileId);

    if (!result.success || !result.data?.recommendationId) {
      throw new Error('추천 요청 실패');
    }

    const recommendationId = result.data.recommendationId;

    for (let i = 0; i < 30; i++) {
      const detail = await getRecommendation(recommendationId);

      if (!detail.success || !detail.data) {
        throw new Error('추천 결과 조회 실패');
      }

      if (detail.data.status === 'COMPLETED') {
        console.table(
  detail.data.recommendations.map(
    (item: (typeof recommendedCourses)[number]) => ({
      courseName: item.courseName,
      reason: item.reason
    })
  )
);
        setRecommendedCourses(detail.data.recommendations ?? []);
        go('recommendation');
        return;
      }

      if (detail.data.status === 'FAILED') {
        throw new Error('AI 추천 처리 실패');
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    throw new Error('추천 처리 시간 초과');

  } catch (error) {
    console.error('AI 추천 실패:', error);
    const status =
  typeof error === 'object' &&
  error !== null &&
  'response' in error
    ? (error.response as { status?: number })?.status
    : undefined;

if (!navigator.onLine) {
  setErrorType('offline');
  return;
}

if (status !== undefined && status >= 500 && status < 600) {
  setErrorType('server');
  return;
}
    if (
  typeof error === 'object' &&
  error !== null &&
  'response' in error &&
  (error.response as { status?: number })?.status === 401
) {
  setRecommendationError(
    '인증에 실패했어요. 다시 로그인해주세요.'
  );
} else {
  setRecommendationError(
    '추천 과목을 불러오지 못했어요. 다시 시도해주세요.'
  );
}
  } finally {
    setRecommendationLoading(false);
  }
}

async function handleCourseClick(
  item: (typeof recommendedCourses)[number] | Favorite
) {
  setDetailBackPage(
  page === 'favorites' ? 'favorites' : 'recommendation'
);
  console.log('선택한 과목 데이터:', item);
setSelectedCourse(item);
  setSelectedCourse(item);
  setCourseDetail(null);
  setSections([]);
  setReviews([]);
  setCourseAnalysis(null);
  setDetailLoading(true);
  setDetailError('');

  go('detail');

  try {
    const result = await getCourseDetail(item.courseId);

    if (!result.success || !result.data) {
      throw new Error('과목 상세 조회 실패');
    }

    
   setCourseDetail(result.data);

console.log('과목 상세 조회 성공:', result.data);

const sectionsResult = await getCourseSections(item.courseId);

if (
  sectionsResult.success &&
  Array.isArray(sectionsResult.data)
) {
  setSections(sectionsResult.data);

  console.log(
    '분반 목록 조회 성공:',
    sectionsResult.data
  );
} else {
  console.warn('분반 목록 조회 실패');
}

const reviewsResult = await getCourseReviews(item.courseId);

if (
  reviewsResult.success &&
  Array.isArray(reviewsResult.data?.reviews)
) {
 setReviews(
  item.sectionId == null
    ? reviewsResult.data.reviews
    : reviewsResult.data.reviews.filter(
        (review: { professorId: number }) =>
          review.professorId === item.professorId
      )
);

  console.log(
    '강의평 조회 성공:',
    reviewsResult.data.reviews
  );
} else {
  console.warn('강의평 조회 실패');
}

const targetSectionId = item.sectionId;

if (targetSectionId != null) {
  const sectionResult = await getSectionDetail(
    item.courseId,
    targetSectionId
  );

  if (sectionResult.success && sectionResult.data) {
    setCourseAnalysis(
      sectionResult.data.analysis ?? null
    );

    console.log(
      '강의평 AI 분석 조회 성공:',
      sectionResult.data.analysis
    );
  } else {
    console.warn('분반 상세 조회 실패');
  }
}

  } catch (error) {
    console.error('과목 상세 조회 실패:', error);

    const status =
  typeof error === 'object' &&
  error !== null &&
  'response' in error
    ? (error.response as { status?: number })?.status
    : undefined;

if (status === 404) {
  setErrorType('notFound');
  return;
}

    if (
  typeof error === 'object' &&
  error !== null &&
  'response' in error &&
  (error.response as { status?: number })?.status === 401
) {
  setDetailError(
    '인증에 실패했어요. 다시 로그인해주세요.'
  );
} else {
  setDetailError(
    '과목 정보를 불러오지 못했어요. 다시 시도해주세요.'
  );
}
  } finally {
    setDetailLoading(false);
  }
}

async function toggleSave() {
  if (
    !selectedCourse ||
    !isLoggedIn ||
    favoriteLoading ||
    favoriteSaving
  ) return;

  const sectionId = selectedCourse.sectionId;

  if (sectionId == null) {
    setFavoriteError('분반 정보가 없는 과목은 저장할 수 없어요.');
    return;
  }

  setFavoriteSaving(true);
  setFavoriteError('');

  try {
    if (saved.includes(sectionId)) {
      const result = await deleteFavorite(sectionId);

      if (!result.success) {
        throw new Error('관심 과목 삭제 실패');
      }

      setSaved(old =>
        old.filter(id => id !== sectionId)
      );
    } else {
      const result = await addFavorite(sectionId);

      if (!result.success) {
        throw new Error('관심 과목 등록 실패');
      }

      setSaved(old => [...old, sectionId]);
    }
  } catch (error) {
    console.error('관심 과목 처리 실패:', error);

    setFavoriteError(
      '관심 과목 처리에 실패했어요. 다시 시도해주세요.'
    );
  } finally {
    setFavoriteSaving(false);
  }
}

 
const learningTypes = {
  owl: {
    name: '차근차근 혼자 탐구형',
    image: owlImage,
    description: '혼자 깊이 파고드는 공부를 좋아하고, 과제로 실력을 보여줄 때 힘이 나는 타입이에요.'
  },
  bee: {
    name: '으쌰으쌰 함께 협업형',
    image: beeImage,
    description: '팀플에서 힘이 나고, 함께 의견을 나누며 역할을 분담하는 활동을 좋아해요.'
  },
  parrot: {
    name: '자신만만 무대 발표형',
    image: parrotImage,
    description: '발표와 토론을 즐기고, 자신의 생각을 말로 정리하며 배우는 타입이에요.'
  },
  beaver: {
    name: '손으로 익히는 실습형',
    image: beaverImage,
    description: '직접 만들고 체험하면서 배우는 것이 편하고, 실습 중심 수업이 잘 맞아요.'
  },
  cheetah: {
    name: '한 번에 몰입하는 집중형',
    image: cheetahImage,
    description: '짧고 굵게 집중하는 공부와 시험 중심의 평가 방식을 선호하는 타입이에요.'
  }
};
 const scores = profile?.profileData.scores;

const selectedType = scores
  ? [
      {
        type: learningTypes.owl,
        score: ((6 - scores.B) + scores.C + (6 - scores.D)) / 3
      },
      {
        type: learningTypes.bee,
        score: scores.B
      },
      {
        type: learningTypes.parrot,
        score: scores.A
      },
      {
        type: learningTypes.beaver,
        score: scores.D
      },
      {
        type: learningTypes.cheetah,
        score: 6 - scores.C
      }
    ].sort((a, b) => b.score - a.score)[0].type
  : null;
  const styles = [
  {
    id: 'A',
    title: '발표·토론',
    left: '조용히 듣기',
    right: '발표·토론 선호'
  },
  {
    id: 'B',
    title: '협업 방식',
    left: '개인 과제',
    right: '팀플 선호'
  },
  {
    id: 'C',
    title: '평가 방식',
    left: '시험형',
    right: '과제형'
  },
  {
    id: 'D',
    title: '학습 스타일',
    left: '이론 중심',
    right: '실습 중심'
  },
  {
    id: 'E',
    title: '교수님 소통',
    left: '조용히 듣기',
    right: '적극적인 소통'
  },
  {
    id: 'F',
    title: '학습 부담',
    left: '가벼운 수업',
    right: '도전적인 수업'
  },
  {
    id: 'G',
    title: '수업 구조',
    left: '자유로운 탐구',
    right: '명확한 기준'
  }
].map(item => {
  const score = profile?.profileData.scores[item.id];
  const level = profile?.profileData.levels[item.id];

  return {
    ...item,
    value: typeof score === 'number'
      ? Math.round((score - 1) * 25)
      : 0,
    label: level === 'HIGH'
      ? item.right
      : level === 'LOW'
        ? item.left
        : level
          ? '보통'
          : '분석 결과 없음',
    desc: ''
  };
});

 if (errorType) {
  return (
    <ErrorScreen
      type={errorType}
      onRetry={() => {
        if (!navigator.onLine) return;

        if (
          errorType === 'analysis' ||
          (errorType === 'offline' && retryAnswerId !== null)
        ) {
          void retryAnalysis();
          return;
        }

        setErrorType(null);

        if (errorType === 'server') {
          void handleRecommendation();
        }
      }}
      onHome={() => {
        setRetryAnswerId(null);
        setErrorType(null);
        go('home');
      }}
      onRecommendation={() => {
        setRetryAnswerId(null);
        setErrorType(null);
        go('recommendation');
      }}
    />
  );
}

return (
  <div className={`phone ${page}`}>
    {isOffline && (
      <ErrorNotice
        type="offline"
        onRetry={() => {
          setIsOffline(!navigator.onLine);
        }}
      />
    )}
    {/* 소셜 로그인 콜백 화면 */}
{page === 'oauthCallback' && (
  <OAuthCallback
    onSuccess={() => {
      sessionStorage.removeItem('profileRequired');
      window.history.replaceState(null, '', '/');
      handleLoginSuccess();
    }}
    onProfileRequired={() => {
      sessionStorage.setItem('profileRequired', 'true');
      window.history.replaceState(null, '', '/');
      go('socialProfile');
    }}
  />
)}

{/* 소셜 로그인 추가 정보 입력 화면 */}
{page === 'socialProfile' && (
  <SocialProfile
    onSuccess={() => {
      sessionStorage.removeItem('profileRequired');
      handleLoginSuccess();
    }}
  />
)}
      {/* 로그인 화면 */}
      {page === 'login' && (
        <Login
          onSuccess={handleLoginSuccess}
          onSignup={() => go('signup')}
          onResetPassword={() => go('resetPassword')}
          onBack={() => go('home')}
        />
      )}

           {/* 회원가입 화면 */}
      {page === 'signup' && (
        <Signup
          onSuccess={() => go('login')}
          onBack={() => go('login')}
        />
      )}

      {/* 비밀번호 재설정 화면 */}
      {page === 'resetPassword' && (
        <ResetPassword
          onBack={() => go('login')}
          onSuccess={() => clearLoginState()}
        />
      )}

      {/* 01 메인 화면 */}
{page === 'home' && (
  <>
    <section className="hero">
     

      <div className="between">
        <span className="pill">
          약 5분 · 35개 질문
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
  <span className="bubble first">발표?</span>

  <div className="hero-animal">
    <div className="home-profile-placeholder">
      <div className="home-profile-symbol" />
    </div>
  </div>

  <span className="home-profile-question">?</span>

  <span className="bubble second">팀플!</span>
</div>
    </section>

    <section className="home-content">
      <h3>이렇게 진행돼요</h3>

      <div className="steps">
        {[
          ['성향 테스트', '35문항'],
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
          onClick={startProfile}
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
            <button
              disabled={interestSaving}
              onClick={() => go('home')}
            >
              ‹
            </button>

            <button
              className="skip"
              disabled={interestLoading || interestSaving}
              onClick={() => void saveInterests([])}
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

          {interestLoading && (
            <p className="muted center">
              관심 분야를 불러오는 중이에요...
            </p>
          )}

          <div className="chips">
            {fields.map(field => (
              <button
                key={field}
                className={`chip ${
                  interests.includes(field) ? 'selected' : ''
                }`}
                disabled={interestLoading || interestSaving}
                onClick={() => toggleInterest(field)}
              >
                {interests.includes(field) && '✓ '}
                {field}
              </button>
            ))}
          </div>

          {interestError && (
            <p style={{ color: 'red' }}>
              {interestError}
            </p>
          )}

          <div className="bottom">
            <p className="center muted">
              <b className="purple">{interests.length}</b>
              {' / 5 선택했어요'}
            </p>

            <button
              className="primary"
              disabled={interestLoading || interestSaving}
              onClick={() => void saveInterests(interests)}
            >
              {interestSaving ? '저장 중...' : '다음'}
            </button>
          </div>
        </main>
      )}

          {/* 03 성향 테스트 */}
      {page === 'survey' && (
        <Survey
          onBack={() => go('interest')}
          onComplete={handleSurveyComplete}
        />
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
  #CBA7ED ${Math.max(0, Math.min(100, selectedRecommendation?.matchScore ?? 0))}%,
  #EAE4F2 0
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
            {nickname || '사용자'}님의 학습 성향을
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
    {/* 05 학습 성향 프로필 */}
{page === 'result' && (
  <div className="learning-result">

    <div className="learning-header">
      <div className="learning-nav">
        <button onClick={() => go('home')}>‹</button>
       <div className="learning-nav">
  <button onClick={() => go('home')}>‹</button>
</div>
      </div>

      <p>테스트 결과</p>
      <h2>나의 학습 성향 프로필</h2>
    </div>

    <main className="learning-content">

      {/* 학습 유형 */}
      <section className="learning-card learning-profile">
        {profile && selectedType ? (
          <>
            <div className="learning-profile-top">
              <img
                src={selectedType.image}
                alt={selectedType.name}
              />

              <div>
                <small>{nickname || '사용자'}님은</small>
                <h2>{selectedType.name}</h2>
              </div>
            </div>

            <p className="learning-description">
              {selectedType.description}
            </p>

            <div className="learning-tags">
              {styles
                .filter(item =>
                  item.label !== '분석 결과 없음' &&
                  item.label !== '보통'
                )
                .map(item => (
                  <span key={item.id}>
                    #{item.label}
                  </span>
                ))}
            </div>
          </>
        ) : (
          <>
            <p>학습 성향 프로필을 불러와 주세요.</p>
            <button
              className="primary"
              onClick={() => void loadLatestProfile()}
            >
              프로필 불러오기
            </button>
          </>
        )}
      </section>

      {profile && (
        <>
          {/* 학습 스타일 */}
          <section className="learning-card">
            <div className="learning-between">
              <h3>4가지 학습 스타일</h3>
              <small>28문항 기준</small>
            </div>
{styles.slice(0, 4).map(item => (
              <div
                className="learning-style"
                key={item.id}
              >
                <div className="learning-between">
                <b>
  {item.title === '발표·토론' ? '발표'
    : item.title === '협업 방식' ? '팀플'
    : item.title === '평가 방식' ? '평가'
    : item.title === '학습 스타일' ? '학습 방식'
    : item.title}
</b>

                  <span className="learning-score">
                    {item.label}{' '}
                    {item.label === '분석 결과 없음'
                      ? ''
                      : `${item.value < 50
                          ? 100 - item.value
                          : item.value}%`}
                  </span>
                </div>

                <div className="learning-bar">
                  <div
                    className="learning-bar-fill"
                    style={{
                      left: `${Math.min(50, item.value)}%`,
                      width: `${Math.abs(item.value - 50)}%`
                    }}
                  />

                  <div className="learning-bar-center" />

                  <div
                    className="learning-bar-dot"
                    style={{
                      left: `${item.value}%`
                    }}
                  />
                </div>

                <div className="learning-axis">
                  <span
                    className={
                      item.value < 50 ? 'selected' : ''
                    }
                  >
                    {item.left}
                  </span>

                  <span
                    className={
                      item.value > 50 ? 'selected' : ''
                    }
                  >
                    {item.right}
                  </span>
                </div>

                <p className="learning-style-desc">
                  {item.desc ||
                    (item.label === '보통'
                      ? '상황에 따라 괜찮아요.'
                      : `${item.label} 방식의 수업을 선호해요.`)}
                </p>
              </div>
            ))}
          </section>

          {/* 잘 맞는 수업과 주의할 수업 */}
          <section className="learning-card">
            <h3>나에게 맞는 수업 vs 주의할 수업</h3>

            <div className="learning-fit">
              <span className="learning-fit-icon">✓</span>

              <div>
                <b>잘 맞아요</b>
                <p>
                  {styles
                    .filter(item =>
                      item.label === item.left ||
                      item.label === item.right
                    )
                    .map(item => item.label)
                    .join(', ') ||
                    '다양한 방식의 수업을 경험해 보세요.'}
                </p>
              </div>
            </div>

            <div className="learning-warning">
              <span className="learning-warning-icon">!</span>

              <div>
                <b>주의해요</b>
                <p>
                  {styles
                    .filter(item =>
                      item.label === item.left ||
                      item.label === item.right
                    )
                    .map(item =>
                      item.label === item.left
                        ? item.right
                        : item.left
                    )
                    .join(', ') ||
                    '수업별 평가 방식을 확인해 보세요.'}
                </p>
              </div>
            </div>
          </section>

          <button
            className="learning-retest"
            onClick={() => go('interest')}
          >
            결과가 나와 다르다면? 테스트 다시 하기
          </button>
        </>
      )}
    </main>

    <div className="learning-footer">
      <button
        className="learning-edit"
        disabled={recommendationLoading}
        onClick={() => go('interest')}
      >
        프로필 수정
      </button>

      <button
        className="learning-recommend"
        disabled={recommendationLoading || !profile}
        onClick={() => void handleRecommendation()}
      >
        {recommendationLoading
          ? 'AI 추천 분석 중...'
          : '추천 과목 보기'}
      </button>
    </div>

    {recommendationError && (
      <p style={{ color: 'red', padding: '12px' }}>
        {recommendationError}
      </p>
    )}
  </div>
)}

      {/* 06 추천 교양 과목 */}
      {page === 'recommendation' && (
       <main className="screen gray recommendation-page">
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

           <h2>
  {selectedType?.name || '학습 성향 프로필이 없어요'}
</h2>
<div className="tags">
  {profile && styles
  .filter(item =>
  item.label !== '분석 결과 없음' &&
  item.label !== '보통'
)
    .map(item => (
      <span className="tag" key={item.id}>
        {item.label}
      </span>
    ))}
</div>
          </section>

          <h3>
  프로필에 맞는 과목
  {' '}
  <span className="purple">
    {recommendedCourses.length}
  </span>
</h3>

          <div className="tags recommendation-sort">
  {['적합도순', '후기 많은순', '과제 적은순'].map((label, index) => (
    <button
      key={label}
      type="button"
      className={`sort ${recommendSort === index ? 'active' : ''}`}
      onClick={() => setRecommendSort(index)}
    >
      {label}
    </button>
  ))}
</div>

         {recommendedCourses.length === 0 && (
  <p className="muted center">
    추천된 과목이 없어요.
  </p>
)}

{[...recommendedCourses]
 .sort((a, b) => {
  return b.matchScore - a.matchScore;
})
  .map(item => (
    <section
  className="card course-card"
  key={item.recommendationItemId}
  onClick={() => void handleCourseClick(item)}
  style={{ cursor: 'pointer' }}
>
      <div className="between">
        <div>
          <h3>{item.courseName}</h3>

         <p className="muted small">
  {item.sectionId == null
    ? '과목 단위 추천 · 분반 정보 부족'
    : `${item.professorName || '교수 정보 없음'}${
        item.sectionNumber != null
          ? ` · ${item.sectionNumber}분반`
          : ''
      }`}
</p>

{item.sectionId == null && (
  <small className="orange">
    분반별 데이터가 부족하여 과목 단위로 추천되었어요.
  </small>
)}
        </div>

        <div className="score">
          <small>적합도</small>
          <b>{Math.round(item.matchScore)}%</b>
        </div>
      </div>

      <div className="note">
        <small className="step-label">
          추천 이유
        </small>

       <p className="recommendation-reason">
  {item.reason || '추천 이유 정보가 없어요.'}
</p>
      </div>

     {item.cautions?.length > 0 && (
  <small className="orange">
    ● 주의 · {item.cautions.join(' / ')}
  </small>
)}
    </section>
  ))}
        </main>
      )}

     
     {/* 07 과목 상세 정보 */}
{page === 'detail' && (
  <main className="screen gray course-detail">
    <header className="nav course-detail-nav">
          <button
  onClick={() => go(detailBackPage)}
>
  ‹
</button>

           <button
  className="purple"
  disabled={
    favoriteLoading ||
    favoriteSaving ||
    detailLoading ||
    !!favoriteError ||
    selectedCourse?.sectionId == null
  }
  onClick={() => void toggleSave()}
>
  {saved.includes(selectedCourse?.sectionId ?? -1)
    ? '♥'
    : '♡'}
</button>
          </header>

          {detailLoading && (
  <p className="muted center">
    과목 정보를 불러오는 중이에요...
  </p>
)}

{detailError && !detailLoading && (
  <ErrorNotice
    type="retry"
    message={detailError}
    onRetry={() => {
      if (selectedCourse) {
        void handleCourseClick(selectedCourse);
      }
    }}
  />
)}

<div className="tags">
  <span className="tag">
    {courseDetail?.category || '교양'}
  </span>

  {courseDetail && (
    <span className="sort">
      {courseDetail.credits}학점
    </span>
  )}
</div>

<h1>
  {courseDetail?.courseName ||
    selectedCourse?.courseName}
</h1>
<p className="course-detail-meta">
  {selectedCourse?.professorName
    ? `${selectedCourse.professorName} 교수`
    : '교수 정보 없음'}

  {selectedCourse?.sectionNumber != null
    ? ` · ${String(selectedCourse.sectionNumber).padStart(2, '0')}분반`
    : ''}

  {courseDetail?.credits != null
    ? ` · ${courseDetail.credits}학점`
    : ''}
</p>

<p className="muted small">
  {courseDetail?.description || '과목 소개 정보 없음'}
</p>
        
   
    {selectedRecommendation && (
  <section className="card detail-match">
    <div
      className="detail-match-ring"
      style={{
        background: `conic-gradient(
  #CBA7ED ${Math.max(0, Math.min(100, selectedRecommendation.matchScore))}%,
  #EAE4F2 0
)`
      }}
    >
      <div className="detail-match-inner">
        <strong>
          {Math.round(selectedRecommendation.matchScore)}%
        </strong>
      </div>
    </div>

   <div className="detail-match-text">
  <small>적합도</small>
  <h3>
    내 학습 성향 프로필과
    <br />
    잘 맞는 과목이에요
  </h3>
  <p>'{selectedType?.name || '나의 학습 성향'}' 기준</p>
</div>
  </section>
)}
      <section className="card detail-reasons">
  <h3>이 과목이 맞는 이유</h3>

  {selectedRecommendation?.reason ? (
    <div className="detail-reason-row">
      <span className="detail-reason-check">✓</span>
      <p>{selectedRecommendation.reason}</p>
    </div>
  ) : (
    <p className="muted">
      추천 이유 정보가 없어요.
    </p>
  )}
</section>  

{!!selectedRecommendation?.cautions?.length && (
  <section className="card detail-warning">
    <h3>
      <span>⚠</span> 미리 알아두세요
    </h3>

    {selectedRecommendation.cautions.map((caution, index) => (
      <div className="detail-warning-row" key={index}>
        <span>•</span>
        <p>{caution}</p>
      </div>
    ))}
  </section>
)}



         <section className="card">
  <div className="between">
    <h3>후기 근거</h3>

    {courseAnalysis && (
      <small className="muted">
        후기 {courseAnalysis.analyzedReviewCount}개 분석
      </small>
    )}
  </div>

  {detailLoading ? (
    <p className="muted">
      AI 분석 결과를 불러오는 중이에요...
    </p>
  ) : courseAnalysis ? (
    <>
      {courseAnalysis.insufficientData && (
        <p className="orange">
          분석에 필요한 강의평이 부족해요.
        </p>
      )}

     {[
  ['assignment_regular', '정기 과제'],
  ['exam_difficulty', '시험 난이도'],
  ['presentation', '발표'],
  ['team_project', '팀플']
].map(([key, label]) => {
        const feature =
  courseAnalysis.featureStatics?.[key];

const present = feature?.present_count ?? 0;
const absent = feature?.absent_count ?? 0;
const total = present + absent;

const dominantCount = Math.max(present, absent);

let percentage =
  total > 0
    ? Math.round((dominantCount / total) * 100)
    : null;

let statusText =
  total === 0
    ? '정보 없음'
    : present === absent
      ? '의견이 나뉘어요'
      : present > absent
        ? '있어요'
        : '없어요';

if (key === 'exam_difficulty') {
  const values = Object.entries(
    feature?.value_distribution ?? {}
  )
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  const valueTotal = values.reduce(
    (sum, [, count]) => sum + count,
    0
  );

  if (values.length > 0 && valueTotal > 0) {
    const [value, count] = values[0];

    const labels: Record<string, string> = {
      easy: '쉬워요',
      normal: '보통이에요',
      medium: '보통이에요',
      moderate: '보통이에요',
      hard: '어려워요'
    };

    statusText =
      values[1]?.[1] === count
        ? '의견이 나뉘어요'
        : labels[value] || '분류 확인 필요';

    percentage = Math.round(
      (count / valueTotal) * 100
    );
  } else {
    statusText = '정보 없음';
    percentage = null;
  }
}
return (
  <div className="detail-evidence-row" key={key}>
    <div className="detail-evidence-header">
      <span className="detail-evidence-label">
        {label}
      </span>

      <b className="detail-analysis-status">
        {statusText}
      </b>

      {percentage !== null && (
        <span className="detail-analysis-percent">
          {percentage}%
        </span>
      )}
    </div>

    {percentage !== null && (
      <div className="detail-analysis-track">
        <div
          className="detail-analysis-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    )}
  </div>
);
      })}

      <div className="note">
        ⓘ 강의평을 바탕으로 AI가 분석한 결과이며,
        실제 강의 운영 방식과 다를 수 있어요.
      </div>
    </>
  ) : (
    <p className="muted">
      등록된 AI 분석 결과가 없어요.
    </p>
  )}
</section>

 <div className="bottom detail-bottom">
  {favoriteError && (
    <div className="favorite-snackbar">
      <ErrorNotice
        type="snackbar"
        message={favoriteError}
        onClose={() => setFavoriteError('')}
      />
    </div>
  )}   

  <button
    className="primary"
    disabled={
      favoriteLoading ||
      favoriteSaving ||
      detailLoading ||
      selectedCourse?.sectionId == null
    }
    onClick={() => void toggleSave()}
  >
    {favoriteLoading
      ? '관심 과목 확인 중...'
      : favoriteSaving
        ? '처리 중...'
        : selectedCourse?.sectionId == null
          ? '분반 정보 없음'
          : saved.includes(selectedCourse.sectionId)
            ? '✓ 관심 과목에 담았어요'
            : '관심 과목에 담기'}
  </button>
</div>
        </main>
      )}
    {/* 관심 과목 페이지 */}
{page === 'favorites' && isLoggedIn && (
 <Favorites
  onCourseClick={handleCourseClick}
  recommendations={recommendedCourses}
  onBack={() => go(favoriteBackPage)}
/>
)}
     {/* 마이페이지 */}
{page === 'mypage' && isLoggedIn && (
  <MyPage
  nickname={nickname}
  profile={profile}
  selectedType={selectedType}
  favoriteCount={saved.length}
    recommendationCount={recommendedCourses.length}
    onProfile={() => void loadLatestProfile()}
    onRetakeSurvey={() => go('interest')}
    onFavorites={() => go('favorites')}
    onRecommendations={() => go('recommendation')}
  onLogout={handleLogout}
onWithdraw={handleWithdraw}
/>
)}
    
     {/* 하단 네비게이션 바 */}
{['home', 'recommendation', 'favorites', 'mypage'].includes(page) &&
  isLoggedIn && (
    <nav className="bottom-nav">
      {[
        { id: 'home', label: '홈', Icon: House },
        { id: 'recommendation', label: '추천 과목', Icon: BookOpen },
        { id: 'favorites', label: '관심', Icon: Heart },
        { id: 'mypage', label: '마이', Icon: UserRound },
      ].map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`bottom-nav-item ${page === id ? 'active' : ''}`}
          onClick={() => go(id)}
        >
          <Icon />
          <span>{label}</span>
        </button>
      ))}
    </nav>
)}
    </div>
  );
}

export default App;