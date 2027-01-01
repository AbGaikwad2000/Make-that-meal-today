import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux';
import Category from './Category';
import Brand from './Brand';
import Product from './Product';

export default function Home() {
  const productsRef = useRef(null);
  const hasMounted = useRef(false);
  const selectedCategoryIds = useSelector((state) => state.categoryFilter.selectedCategoryIds);
  const searchTerm = useSelector((state) => state.searchFilter.searchTerm);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      if (!searchTerm.trim() && selectedCategoryIds.length === 0) return;
    }

    if (window.matchMedia('(max-width: 767px)').matches) {
      productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [searchTerm, selectedCategoryIds]);

  return (
    <div className="mx-auto w-full max-w-screen-2xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-gradient-to-br from-orange-50 via-amber-50 to-white px-5 py-7 sm:mb-9 sm:px-8 sm:py-9">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Our meals and choices for you</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl lg:text-5xl">Delicious foods</h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">Thoughtful picks for cooking fun.</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-7 lg:gap-9">

        {/* Sidebar - 25% */}
        <aside className="w-full space-y-4 md:sticky md:top-36 md:w-[28%] md:space-y-6 lg:w-1/4">
          <Category />
          
        </aside>

        {/* Products - 75% */}
        <main ref={productsRef} className="min-w-0 w-full scroll-mt-48 md:w-[72%] lg:w-3/4">
          <Product />
        </main>
      </div>
    </div>
  );
}