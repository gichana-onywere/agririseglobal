import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { postsApi } from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import CategoryFilter from '../components/CategoryFilter';

export default function Blog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const categoryParam = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [data, setData] = useState({ posts: [], page: 1, totalPages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setSearchParams({ ...Object.fromEntries(searchParams), category: cat, page: '1' });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = selectedCategory === 'all' ? {} : { category: selectedCategory };
    postsApi
      .list(page, 10, params)
      .then((res) => {
        console.log('Posts API Response:', res);
        if (!cancelled) {
          // Ensure data structure is correct
          const safeData = {
            posts: res?.posts || [],
            page: res?.page || 1,
            totalPages: res?.totalPages || 0,
            total: res?.total || 0,
          };
          setData(safeData);
        }
      })
      .catch((err) => {
        console.error('Posts API Error:', err);
        if (!cancelled) {
          setError(err.error || err.message || 'Failed to load posts');
          setData({ posts: [], page: 1, totalPages: 0, total: 0 });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [page, selectedCategory]);

  return (
    <main className="min-h-[60vh] max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Blog</h1>
      <CategoryFilter selectedCategory={selectedCategory} onCategoryChange={handleCategoryChange} />
      {loading && <p className="text-slate-500">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && data.posts.length === 0 && (
        <p className="text-slate-500">No posts in this category yet.</p>
      )}
      {!loading && !error && data.posts.length > 0 && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} basePath="/blog" />
        </>
      )}
    </main>
  );
}
