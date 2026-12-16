import {
  ChevronRight,
  Bell,
  Megaphone,
  MessageCircle,
  LogOut,
  Heart,
  BookOpen,
  FileText,
  Pencil,
  Lock
} from 'lucide-react';

import { useState, useEffect } from 'react';
import {
  getUserInfo,
  updateUserInfo,
  type UserInfo,
  type Grade
} from '../services/user';
interface MyPageProps {
    profile: {
  profileId: number;
  profileData: {
    scores: Record<string, number>;
    levels: Record<string, string>;
    weights: Record<string, number>;
    avoidances: string[];
  };
  summary: string | null;
  analyzedAt: string;
} | null;
  nickname: string;
  favoriteCount: number;
  recommendationCount: number;
  onProfile: () => void;
  onRetakeSurvey: () => void;
  onFavorites: () => void;
  onRecommendations: () => void;
  onLogout: () => void;
}

export default function MyPage({
  nickname,
  profile,
  favoriteCount,
  recommendationCount,
  onProfile,
  onRetakeSurvey,
  onFavorites,
  onRecommendations,
  onLogout
}: MyPageProps) {
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [isEditing, setIsEditing] = useState(false);
const [editMajor, setEditMajor] = useState('');
const [editGrade, setEditGrade] = useState<Grade>('GRADE_1');
const [saving, setSaving] = useState(false);
const [editError, setEditError] = useState('');

useEffect(() => {
  let active = true;

  async function loadUserInfo() {
    try {
      const result = await getUserInfo();

      if (active && result.success && result.data) {
        setUserInfo(result.data);
      }
    } catch (error) {
      console.error('회원 정보 조회 실패:', error);
    }
  }

  void loadUserInfo();

  return () => {
    active = false;
  };
}, []);
// 회원 정보 수정 시작
function startEditing() {
  if (!userInfo) return;

  setEditMajor(userInfo.major);
  setEditGrade(userInfo.grade);
  setEditError('');
  setIsEditing(true);
}

// 회원 정보 수정 저장
async function handleSaveInfo() {
  if (saving) return;

  if (!editMajor.trim()) {
    setEditError('학과를 입력해주세요.');
    return;
  }

  setSaving(true);
  setEditError('');

  try {
    const result = await updateUserInfo({
      major: editMajor.trim(),
      grade: editGrade
    });

    if (!result.success) {
      throw new Error('회원 정보 수정 실패');
    }

    const updated = await getUserInfo();

    if (!updated.success || !updated.data) {
      throw new Error('회원 정보 재조회 실패');
    }

    setUserInfo(updated.data);
    setIsEditing(false);
  } catch (error) {
    console.error('회원 정보 처리 실패:', error);
    setEditError('회원 정보 저장 또는 조회에 실패했어요.');
  } finally {
    setSaving(false);
  }
}
  return (
    <main className="screen gray mypage-screen">
      <header className="mypage-header">
        <h2>마이페이지</h2>
      </header>

      {/* 사용자 프로필 */}
     <section className="card mypage-user">
  <div className="mypage-user-top">
    <div className="mypage-avatar">
      {nickname.slice(0, 1) || 'U'}
    </div>

    <div style={{ flex: 1, minWidth: 0 }}>
      <h2>{userInfo?.nickname || nickname || '사용자'}님</h2>
      <p className="muted small">
        {userInfo?.email || '이메일 불러오는 중...'}
      </p>
    </div>

    <button
      className="mypage-edit-btn"
      onClick={startEditing}
      disabled={!userInfo || isEditing}
    >
      <Pencil size={13} />
      수정
    </button>
  </div>

  <div className="mypage-user-tags">
    <span>성신여자대학교</span>
    <span>{userInfo?.major || '—'}</span>
    <span>
      {userInfo
        ? ({
            GRADE_1: '1학년',
            GRADE_2: '2학년',
            GRADE_3: '3학년',
            GRADE_4: '4학년',
            EXTRA_SEMESTER: '초과학기',
            OTHER: '기타'
          }[userInfo.grade] || '—')
        : '—'}
    </span>
  </div>
</section>
{/* 회원 정보 수정 */}
{isEditing && (
  <section className="card mypage-edit-form">
    <h3>내 정보 수정</h3>

    <label>학과</label>
    <input
      type="text"
      value={editMajor}
      onChange={(e) => setEditMajor(e.target.value)}
      placeholder="학과를 입력해주세요"
      disabled={saving}
    />

    <label>학년</label>
    <select
      value={editGrade}
      onChange={(e) => setEditGrade(e.target.value as Grade)}
      disabled={saving}
    >
      <option value="GRADE_1">1학년</option>
      <option value="GRADE_2">2학년</option>
      <option value="GRADE_3">3학년</option>
      <option value="GRADE_4">4학년</option>
      <option value="EXTRA_SEMESTER">초과학기</option>
      <option value="OTHER">기타</option>
    </select>

    {editError && (
      <p className="mypage-edit-error">{editError}</p>
    )}

    <div className="mypage-edit-actions">
      <button
        onClick={() => setIsEditing(false)}
        disabled={saving}
      >
        취소
      </button>

      <button
        onClick={handleSaveInfo}
        disabled={saving}
      >
        {saving ? '저장 중...' : '저장'}
      </button>
    </div>
  </section>
)}
     {/* 내 정보 */}
<section className="card mypage-info">
  <div className="mypage-info-header">
    <h3>내 정보</h3>
    <small>추천에 쓰여요</small>
  </div>

  <div className="mypage-info-row">
    <span>학교</span>
    <b className="mypage-locked">
      성신여자대학교
      <Lock size={13} />
    </b>
  </div>

  <div
    className="mypage-info-row editable"
    onClick={startEditing}
  >
    <span>학과</span>
    <b>
      {userInfo?.major || '—'}
      <ChevronRight size={16} />
    </b>
  </div>

  <div
    className="mypage-info-row editable"
    onClick={startEditing}
  >
    <span>학년</span>
    <b>
      {userInfo
        ? ({
            GRADE_1: '1학년',
            GRADE_2: '2학년',
            GRADE_3: '3학년',
            GRADE_4: '4학년',
            EXTRA_SEMESTER: '초과학기',
            OTHER: '기타'
          }[userInfo.grade] || '—')
        : '—'}
      <ChevronRight size={16} />
    </b>
  </div>

  <div className="mypage-info-row">
    <span>학교 이메일</span>
    <b className="mypage-email">
      {userInfo?.email || '—'}
    </b>
  </div>
</section>

   {/* 학습 성향 프로필 */}
<section className="mypage-profile-card">
  <small>나의 학습 성향 프로필</small>

  <h2>
    {profile
      ? '나의 학습 성향 분석'
      : '아직 분석 결과가 없어요'}
  </h2>

  <p className="mypage-profile-description">
    {profile
      ? profile.summary || '학습 성향 분석이 완료되었어요.'
      : '학습 성향 테스트를 진행해 보세요.'}
  </p>

  <button onClick={onProfile}>
    {profile ? '프로필 보기' : '테스트 시작하기'}
    <ChevronRight size={16} />
  </button>

  {/* 성향 테스트 다시 하기 버튼 */}
  {profile && (
    <button
      className="mypage-retake-btn"
      onClick={onRetakeSurvey}
    >
      성향 테스트 다시 하기
      <ChevronRight size={16} />
    </button>
  )}
</section>

      {/* 활동 내역 */}
      <section className="card mypage-activity">
        <button onClick={onFavorites}>
          <Heart size={23} />
          <strong>{favoriteCount}</strong>
          <small>관심 과목</small>
        </button>

        <button onClick={onRecommendations}>
          <BookOpen size={23} />
          <strong>{recommendationCount}</strong>
          <small>추천 과목</small>
        </button>

        <button disabled>
          <FileText size={23} />
          <strong>—</strong>
          <small>작성한 후기</small>
        </button>
      </section>

      {/* 설정 메뉴 */}
      <section className="card mypage-menu">
        <button disabled>
          <Bell size={20} />
          <span>알림 설정</span>
          <ChevronRight size={18} />
        </button>

        <button disabled>
          <Megaphone size={20} />
          <span>공지사항</span>
          <ChevronRight size={18} />
        </button>

        <button disabled>
          <MessageCircle size={20} />
          <span>문의하기</span>
          <ChevronRight size={18} />
        </button>

        <button onClick={onLogout}>
          <LogOut size={20} />
          <span>로그아웃</span>
          <ChevronRight size={18} />
        </button>
      </section>
    </main>
  );
}