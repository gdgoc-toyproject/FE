import {
  ChevronRight,
  Pencil,
  Lock,
  Sun
} from 'lucide-react';

import { useState, useEffect } from 'react';

import {
  getUserInfo,
  updateUserInfo,
  type UserInfo,
  type Grade
} from '../services/user';

interface MyPageProps {
  selectedType: {
    name: string;
    image: string;
    description: string;
  } | null;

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
onWithdraw: () => void;
}

const gradeLabels: Record<string, string> = {
  GRADE_1: '1학년',
  GRADE_2: '2학년',
  GRADE_3: '3학년',
  GRADE_4: '4학년',
  EXTRA_SEMESTER: '초과학기',
  OTHER: '기타'
};

export default function MyPage({
  nickname,
  profile,
  selectedType,
  favoriteCount,
  recommendationCount,
  onProfile,
  onRetakeSurvey,
   onFavorites,
  onRecommendations,
  onLogout,
  onWithdraw
}: MyPageProps) {

  const [userInfo, setUserInfo] =
    useState<UserInfo | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editMajor, setEditMajor] = useState('');
  const [editGrade, setEditGrade] =
    useState<Grade>('GRADE_1');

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

  function startEditing() {
    if (!userInfo) return;

    setEditMajor(userInfo.major);
    setEditGrade(userInfo.grade);
    setEditError('');
    setIsEditing(true);
  }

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
        throw new Error('회원 정보 조회 실패');
      }

      setUserInfo(updated.data);
      setIsEditing(false);

    } catch (error) {
      console.error(error);
      setEditError('회원 정보 수정에 실패했어요.');
    } finally {
      setSaving(false);
    }
  }

  // 실제 성향 결과에 따른 해시태그
  const tagDefinitions = [
    { id: 'A', low: '발표 짧게', high: '발표·토론' },
    { id: 'B', low: '혼자 공부', high: '팀플 선호' },
    { id: 'C', low: '시험형 평가', high: '과제형 평가' },
    { id: 'D', low: '이론 탐구', high: '실습·체험' },
    { id: 'E', low: '조용한 수업', high: '적극적 소통' },
    { id: 'F', low: '가벼운 수업', high: '도전적 학습' },
    { id: 'G', low: '자유로운 탐구', high: '명확한 기준' }
  ];

  const profileTags = tagDefinitions
    .map(item => {
      const level = profile?.profileData.levels[item.id];
      const score = profile?.profileData.scores[item.id];

      return {
        label:
          level === 'HIGH'
            ? item.high
            : level === 'LOW'
              ? item.low
              : '',
        strength:
          typeof score === 'number'
            ? Math.abs(score - 3)
            : 0
      };
    })
    .filter(item => item.label !== '')
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 3);

  return (
    <main className="screen gray mypage-screen mypage-figma">

      {/* 상단 헤더 */}
      <header className="mypage-header">
        <h2>마이페이지</h2>

        <button
          className="mp-theme"
          aria-label="화면 테마 설정"
          disabled
        >
          <Sun size={22} />
        </button>
      </header>

      {/* 사용자 정보 카드 */}
      <section className="card mypage-user">

        <div className="mypage-user-top">

          {selectedType ? (
            <img
              className="mp-avatar-image"
              src={selectedType.image}
              alt={selectedType.name}
            />
          ) : (
            <div className="mypage-avatar">
              {nickname.slice(0, 1) || 'U'}
            </div>
          )}

          <div className="mp-user-text">
            <h2>
              {userInfo?.nickname || nickname || '사용자'}님
            </h2>

            <p>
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
              ? gradeLabels[userInfo.grade] || '—'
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
            onChange={e => setEditMajor(e.target.value)}
            placeholder="학과를 입력해주세요"
            disabled={saving}
          />

          <label>학년</label>

          <select
            value={editGrade}
            onChange={e => setEditGrade(e.target.value as Grade)}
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
            <p className="mypage-edit-error">
              {editError}
            </p>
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
              ? gradeLabels[userInfo.grade] || '—'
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

      {/* 진한 보라색 학습 성향 프로필 카드 */}
      <section className="mp-profile-card">

        <div className="mp-profile-header">

          <small>나의 학습 성향 프로필</small>

          <button onClick={onProfile}>
            {profile ? '프로필 보기' : '테스트 시작'}
            <ChevronRight size={15} />
          </button>

        </div>

        <h2>
          {selectedType?.name ||
            '아직 분석 결과가 없어요'}
        </h2>

        {profileTags.length > 0 && (
          <div className="mp-profile-tags">

            {profileTags.map(item => (
              <span key={item.label}>
                #{item.label}
              </span>
            ))}

          </div>
        )}

        <button
          className="mp-retake"
          onClick={onRetakeSurvey}
        >
          {profile
            ? '성향 테스트 다시 하기'
            : '성향 테스트 시작하기'}
        </button>

      </section>

      {/* 활동 내역 */}
      <section className="card mp-activity">

        <button onClick={onFavorites}>
          <strong>{favoriteCount}</strong>
          <small>관심 과목</small>
        </button>

        <button onClick={onRecommendations}>
          <strong>{recommendationCount}</strong>
          <small>추천받은 과목</small>
        </button>

        <button disabled>
          <strong>—</strong>
          <small>남긴 후기</small>
        </button>

      </section>

      {/* 설정 메뉴 */}
      <section className="card mp-menu">

        <button disabled>
          <span>알림 설정</span>
          <ChevronRight size={17} />
        </button>

        <button disabled>
          <span>공지사항</span>
          <ChevronRight size={17} />
        </button>

        <button disabled>
          <span>문의하기</span>
          <ChevronRight size={17} />
        </button>

        <button
  className="mp-logout"
  onClick={onLogout}
>
  로그아웃
</button>

<button
  className="mp-withdraw"
  onClick={onWithdraw}
  style={{ color: '#999', fontSize: '13px' }}
>
  회원탈퇴
</button>

      </section>

    </main>
  );
}