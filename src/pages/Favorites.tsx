import { useEffect, useState } from 'react';
import { Heart, ChevronLeft } from 'lucide-react';
import { getCourseDetail } from '../services/course';
import {
  getFavorites,
  deleteFavorite,
  addFavorite,
  type Favorite
} from '../services/favorite';

interface FavoritesProps {
  onCourseClick: (favorite: Favorite) => void;
  onBack?: () => void;

  recommendations?: {
    sectionId: number | null;
    matchScore: number;
  }[];
}
export default function Favorites({
  onCourseClick,
  onBack,
  recommendations = []
}: FavoritesProps) {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creditsByCourse, setCreditsByCourse] =
  useState<Record<number, number>>({});
  const [sortBy, setSortBy] =
  useState<'match' | 'recent' | 'credits'>('recent');
  const [removedFavorite, setRemovedFavorite] =
  useState<Favorite | null>(null);
  const [isEditing, setIsEditing] = useState(false);

const [selectedIds, setSelectedIds] =
  useState<number[]>([]);

const [batchDeleting, setBatchDeleting] =
  useState(false);
  useEffect(() => {
  if (!removedFavorite) return;

  const timer = setTimeout(() => {
    setRemovedFavorite(null);
  }, 5000);

  return () => clearTimeout(timer);
}, [removedFavorite]);

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      try {
        const result = await getFavorites();

        if (!result.success) {
          throw new Error('관심 과목 조회 실패');
        }

       const items = result.data || [];

if (active) {
  setFavorites(items);
}

const credits: Record<number, number> = {};

await Promise.all(
  [...new Set(items.map(item => item.courseId))]
    .map(async (courseId) => {
      try {
        const detail = await getCourseDetail(courseId);

        if (
          detail.success &&
          typeof detail.data?.credits === 'number'
        ) {
          credits[courseId] = detail.data.credits;
        }
      } catch (err) {
        console.error('학점 조회 실패:', err);
      }
    })
);

if (active) {
  setCreditsByCourse(credits);
}
      } catch (err) {
        console.error('관심 과목 조회 실패:', err);

        if (active) {
          setError('관심 과목을 불러오지 못했어요.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadFavorites();

    return () => {
      active = false;
    };
  }, []);
async function handleDelete(sectionId: number) {
  const target = favorites.find(
    favorite => favorite.sectionId === sectionId
  );

  if (!target) return;

  try {
    const result = await deleteFavorite(sectionId);

    if (!result.success) {
      throw new Error('관심 과목 취소 실패');
    }

    setRemovedFavorite(target);

    setFavorites(prev =>
      prev.filter(
        favorite => favorite.sectionId !== sectionId
      )
    );
  } catch (err) {
    console.error('관심 과목 취소 실패:', err);
    alert('관심 과목 취소에 실패했어요.');
  }
}
 
function getMatchScore(sectionId: number) {
  return recommendations.find(
    item => item.sectionId === sectionId
  )?.matchScore;
}

async function handleUndo() {
  if (!removedFavorite) return;

  const target = removedFavorite;

  try {
    const result = await addFavorite(target.sectionId);

    if (!result.success || !result.data) {
      throw new Error('관심 과목 복구 실패');
    }

    setFavorites(prev => [
      ...prev.filter(
        favorite => favorite.sectionId !== target.sectionId
      ),
      result.data
    ]);

    setRemovedFavorite(prev =>
      prev?.sectionId === target.sectionId ? null : prev
    );
  } catch (err) {
    console.error('관심 과목 복구 실패:', err);
    alert('관심 과목을 되돌리지 못했어요.');
  }
}

async function handleBatchDelete() {
  if (selectedIds.length === 0 || batchDeleting) return;

  const confirmed = window.confirm(
    `선택한 ${selectedIds.length}개의 관심 과목을 삭제할까요?`
  );

  if (!confirmed) return;

  setBatchDeleting(true);
  setRemovedFavorite(null);

  try {
    const results = await Promise.allSettled(
      selectedIds.map(id => deleteFavorite(id))
    );

    const successIds = selectedIds.filter((_, index) => {
      const result = results[index];

      return (
        result.status === 'fulfilled' &&
        result.value.success
      );
    });

    setFavorites(prev =>
      prev.filter(
        favorite => !successIds.includes(favorite.sectionId)
      )
    );

    setSelectedIds(prev =>
      prev.filter(id => !successIds.includes(id))
    );

    if (successIds.length === selectedIds.length) {
      setIsEditing(false);
    } else {
      alert('일부 과목 삭제에 실패했어요.');
    }
  } finally {
    setBatchDeleting(false);
  }
}
const totalCredits = favorites.reduce(
  (sum, favorite) =>
    sum + (creditsByCourse[favorite.courseId] ?? 0),
  0
);

const hasAllCredits = favorites.every(
  favorite =>
    creditsByCourse[favorite.courseId] !== undefined
);
return (
  <main className="screen gray favorites-figma">

   <header className="fav-header">
  <button
    className="fav-back"
    onClick={onBack}
    aria-label="뒤로가기"
  >
    <ChevronLeft size={22} />
  </button>

  <h2>관심 과목</h2>

  <button
    className="fav-edit"
    disabled={batchDeleting}
    onClick={() => {
      setIsEditing(!isEditing);
      setSelectedIds([]);
    }}
  >
    {isEditing ? '완료' : '편집'}
  </button>
</header>
    {/* 수강신청 준비 현황 */}
    <section className="fav-summary">
      <div className="fav-summary-header">
        <span>수강신청 준비 현황</span>
      </div>

      <div className="fav-summary-stats">
        <div>
          <strong>{favorites.length}개</strong>
          <small>담은 과목</small>
        </div>
<div>
  <strong>
    {!loading && !error && hasAllCredits
      ? `${totalCredits}학점`
      : '—'}
  </strong>
  <small>총 학점</small>
</div>

        <div>
          <strong>—</strong>
          <small>시간 겹침</small>
        </div>
      </div>
    </section>

   
   <div className="fav-sort">
 <button
  className={sortBy === 'match' ? 'active' : ''}
  onClick={() => setSortBy('match')}
>
  적합도순
</button>

  <button
    className={sortBy === 'recent' ? 'active' : ''}
    onClick={() => setSortBy('recent')}
  >
    최근 담은순
  </button>

  <button
    className={sortBy === 'credits' ? 'active' : ''}
    onClick={() => setSortBy('credits')}
  >
    학점순
  </button>

  <button disabled>요일순</button>
</div>
   
   {isEditing && favorites.length > 0 && (
  <div className="fav-edit-toolbar">
    <button
      className="fav-select-all"
      disabled={batchDeleting}
      onClick={() => {
        if (
          favorites.every(favorite =>
            selectedIds.includes(favorite.sectionId)
          )
        ) {
          setSelectedIds([]);
        } else {
          setSelectedIds(
            favorites.map(favorite => favorite.sectionId)
          );
        }
      }}
    >
      {favorites.every(favorite =>
        selectedIds.includes(favorite.sectionId)
      )
        ? '전체 해제'
        : '전체 선택'}
    </button>

    <button
      className="fav-batch-delete"
      disabled={selectedIds.length === 0 || batchDeleting}
      onClick={handleBatchDelete}
    >
      {batchDeleting
        ? '삭제 중...'
        : `${selectedIds.length}개 삭제`}
    </button>
  </div>
)}
    {/* 관심 과목 목록 */}
    {loading ? (
      <p>관심 과목을 불러오는 중...</p>
    ) : error ? (
      <p>{error}</p>
    ) : favorites.length === 0 ? (
      <p className="fav-empty">
        아직 저장한 관심 과목이 없어요.
      </p>
    ) : (
      <div className="fav-list">
     {[...favorites]
  .sort((a, b) => {
  if (sortBy === 'match') {
    return (
      (getMatchScore(b.sectionId) ?? -1) -
      (getMatchScore(a.sectionId) ?? -1)
    );
  }

  if (sortBy === 'credits') {
    return (
      (creditsByCourse[b.courseId] ?? -1) -
      (creditsByCourse[a.courseId] ?? -1)
    );
  }

  return (
    new Date(b.createdAt).getTime() -
    new Date(a.createdAt).getTime()
  );
})
  .map((favorite) => (
          <section
            className="fav-course-card"
            key={favorite.favoriteId}
          >
            <div className="fav-course-header">
              <h3 onClick={() => onCourseClick(favorite)}>
                {favorite.courseName}
              </h3>
{isEditing ? (
  <input
    type="checkbox"
    className="fav-checkbox"
    aria-label={`${favorite.courseName} 선택`}
    checked={selectedIds.includes(favorite.sectionId)}
    disabled={batchDeleting}
    onChange={(e) => {
      if (e.target.checked) {
        setSelectedIds(prev => [
          ...prev,
          favorite.sectionId
        ]);
      } else {
        setSelectedIds(prev =>
          prev.filter(id => id !== favorite.sectionId)
        );
      }
    }}
  />
) : (
  <button
    className="fav-heart"
    aria-label="관심 과목 취소"
    onClick={() => handleDelete(favorite.sectionId)}
  >
    <Heart size={17} fill="currentColor" />
  </button>
)}
            </div>

            <p className="fav-course-meta">
  {favorite.professorName} 교수
  {' · '}
  {String(favorite.sectionNumber).padStart(2, '0')}분반
  {creditsByCourse[favorite.courseId] !== undefined
    ? ` · ${creditsByCourse[favorite.courseId]}학점`
    : ''}
</p>

           {getMatchScore(favorite.sectionId) !== undefined && (
  <div className="fav-course-tags">
    <span className="fav-match-tag">
      적합도 {Math.round(
        getMatchScore(favorite.sectionId) ?? 0
      )}%
    </span>
  </div>
)}
           {!isEditing && (
  <div className="fav-course-actions">
    <button
      className="fav-cancel"
      onClick={() => handleDelete(favorite.sectionId)}
    >
      관심 취소
    </button>

    <button
      className="fav-detail"
      onClick={() => onCourseClick(favorite)}
    >
      상세 보기
    </button>
  </div>
)}
          </section>
        ))}
      </div>
    )}

    <p className="fav-guide">
      하트를 누르면 관심 과목에서 바로 빠져요.
    </p>
    {removedFavorite && (
  <div className="fav-undo-toast" role="status">
    <span>
      '{removedFavorite.courseName}'을 관심 과목에서 뺐어요
    </span>

    <button onClick={handleUndo}>
      되돌리기
    </button>
  </div>
)}

  </main>
);
}