import { useEffect, useState } from 'react';
import {
  getFavorites,
  deleteFavorite,
  type Favorite
} from '../services/favorite';

interface FavoritesProps {
  onCourseClick: (favorite: Favorite) => void;
}
export default function Favorites({
  onCourseClick
}: FavoritesProps) {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      try {
        const result = await getFavorites();

        if (!result.success) {
          throw new Error('관심 과목 조회 실패');
        }

        if (active) {
          setFavorites(result.data || []);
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
  try {
    const result = await deleteFavorite(sectionId);

    if (!result.success) {
      throw new Error('관심 과목 취소 실패');
    }

    setFavorites((prev) =>
      prev.filter((favorite) => favorite.sectionId !== sectionId)
    );
  } catch (err) {
    console.error('관심 과목 취소 실패:', err);
    alert('관심 과목 취소에 실패했어요.');
  }
}
  return (
    <main className="screen gray">
      <h2>관심 과목</h2>

      {loading ? (
        <p>관심 과목을 불러오는 중...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>
  <p>총 {favorites.length}개의 관심 과목</p>

  {favorites.length === 0 ? (
    <p>아직 저장한 관심 과목이 없어요.</p>
  ) : (
    favorites.map((favorite) => (
      <section
        className="card"
        key={favorite.favoriteId}
      >
        <h3>
  <button
   onClick={() => onCourseClick(favorite)}
    style={{
      background: 'none',
      border: 'none',
      padding: 0,
      color: 'inherit',
      font: 'inherit',
      cursor: 'pointer',
      textAlign: 'left'
    }}
  >
    {favorite.courseName}
  </button>
</h3>
        <p>교수명: {favorite.professorName}</p>
        <p>분반: {favorite.sectionNumber}</p>
        <button
  className="favorite-delete-btn"
  onClick={() => handleDelete(favorite.sectionId)}
>
  관심 과목 취소
</button>
      </section>
    ))
  )}
</>
      )}
    </main>
  );
}