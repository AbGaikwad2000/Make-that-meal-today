import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { doc, getDoc } from "firebase/firestore";
import db from '../firebase/settings';
import { addToCart } from '../redux/slices/cartSlice';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '../contexts/ToastContext';

export default function ProductDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serving, setServing] = useState(2);
  const dispatch = useDispatch();
  const showToast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const getOne = async () => {
      try {
        const snap = await getDoc(doc(db, "products", id));
        if (snap.exists()) setP({ id: snap.id, ...snap.data() });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    getOne();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading dish..." className="min-h-[50vh] flex-1" />;
  if (!p) return <p className="text-center py-20">Dish not found. 🍽️</p>;

  // Product prices are stored for two servings.
  const price = Number(p.price || 0);
  const rawDiscount = p.discountPrice ? Number(p.discountPrice) : null;
  const hasDiscount = rawDiscount && rawDiscount > 0 && rawDiscount < price;
  const basePrice = hasDiscount ? rawDiscount : price;
  const perServingPrice = basePrice / 2;
  const totalPrice = perServingPrice * serving;
  const originalTotal = (price / 2) * serving;

  const isAvailable = p.available !== false;
  const ingredientsList = p.ingredients ? p.ingredients.split(',').map(i => i.trim()).filter(Boolean) : (p.ingredientsArray || []);
  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);

  const handleAddToCart = () => {
    dispatch(addToCart({
      id: p.id,
      productName: p.productName || 'Dish',
      image: p.image || '',
      price,
      discountPrice: hasDiscount ? basePrice : null,
      basePrice,
      perServingPrice,
      baseServing: 2,
      category: p.categoryName || p.category || '',
      type: p.type || 'Veg',
      makeTime: p.makeTime || '',
      available: isAvailable,
      serving,
      qty: 1,
    }));
    showToast(`${p.productName || 'Dish'} added to cart`);
    navigate('/cart');
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-2 rounded-full px-1 py-2 text-sm font-semibold text-slate-600 transition hover:text-orange-600"
      >
        <span aria-hidden="true" className="text-lg">←</span>
        Back
      </button>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(380px,0.92fr)] lg:gap-10">
        <section className="min-w-0 lg:sticky lg:top-28">
          <div className="relative overflow-hidden rounded-[2rem] border border-orange-100 bg-orange-50 shadow-xl shadow-orange-950/10">
            <img
              src={p.image}
              className="h-[310px] w-full object-cover sm:h-[430px] lg:h-[520px]"
              alt={p.productName}
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/35 to-transparent" />
            {hasDiscount && (
              <span className="absolute left-4 top-4 rounded-full bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white shadow-lg">
                Save {formatCurrency(originalTotal - totalPrice)}
              </span>
            )}
            {p.isBestseller && (
              <span className="absolute right-4 top-4 rounded-full border border-white/40 bg-orange-500/95 px-3.5 py-2 text-xs font-bold text-white shadow-lg backdrop-blur">
                Bestseller
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-2xl border border-orange-100 bg-white p-3 text-center shadow-sm sm:p-4">
              <span className="block text-lg">⏱️</span>
              <span className="mt-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">Prep time</span>
              <span className="mt-1 block truncate text-sm font-bold text-emerald-950">{p.makeTime || '30 min'}</span>
            </div>
            <div className="rounded-2xl border border-orange-100 bg-white p-3 text-center shadow-sm sm:p-4">
              <span className="block text-lg">🔥</span>
              <span className="mt-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">Calories</span>
              <span className="mt-1 block truncate text-sm font-bold text-emerald-950">{p.calories || '650 kcal'}</span>
            </div>
            <div className="rounded-2xl border border-orange-100 bg-white p-3 text-center shadow-sm sm:p-4">
              <span className="block text-lg">🍽️</span>
              <span className="mt-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">Plate</span>
              <span className="mt-1 block truncate text-sm font-bold text-emerald-950">{p.servingSize || '350 gm'}</span>
            </div>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-xl shadow-slate-900/5">
          <div className="p-5 sm:p-7 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">
                {p.categoryName || p.category || 'Fresh dish'}
              </span>
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${p.type === 'Veg' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                {p.type === 'Veg' ? '🟢 Veg' : '🔴 Non-Veg'}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-emerald-950 sm:text-4xl">
              {p.productName}
            </h1>

            <div className="mt-4 flex items-center gap-2">
              <span className={`size-2 rounded-full ${isAvailable ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-bold ${isAvailable ? 'text-emerald-700' : 'text-red-600'}`}>
                {isAvailable ? 'Available to order' : 'Currently unavailable'}
              </span>
            </div>

            {p.isChefSpecial && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
                👨‍🍳 Chef's Special
              </div>
            )}

            <div className="mt-6 border-t border-orange-100 pt-6">
              <h2 className="text-base font-extrabold text-emerald-950">Ingredients</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {ingredientsList.length > 0 ? ingredientsList.map(ing => (
                  <span key={ing} className="rounded-full border border-orange-100 bg-orange-50 px-3 py-2 text-sm font-medium text-slate-700">
                    {ing}
                  </span>
                )) : (
                  <span className="text-sm text-slate-400">No ingredients added</span>
                )}
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-emerald-950">Choose servings</h2>
                <span className="text-sm font-medium text-slate-500">{serving} {serving === 1 ? 'person' : 'people'}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-orange-100 bg-orange-50 p-3">
                <button
                  type="button"
                  aria-label="Decrease servings"
                  onClick={() => setServing(s => Math.max(1, s - 1))}
                  disabled={serving <= 1}
                  className="flex size-11 items-center justify-center rounded-xl border border-orange-200 bg-white text-2xl font-bold text-emerald-950 shadow-sm transition hover:border-orange-400 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <div className="text-center">
                  <span className="block text-2xl font-extrabold text-emerald-950">{serving}</span>
                  <span className="block text-xs font-bold uppercase tracking-wide text-orange-600">Serves</span>
                </div>
                <button
                  type="button"
                  aria-label="Increase servings"
                  onClick={() => setServing(s => s + 1)}
                  className="flex size-11 items-center justify-center rounded-xl border border-orange-200 bg-white text-2xl font-bold text-emerald-950 shadow-sm transition hover:border-orange-400 hover:bg-white"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4 sm:p-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Total price</p>
                  <p className="mt-1 text-3xl font-extrabold text-emerald-950">{formatCurrency(totalPrice)}</p>
                </div>
                {hasDiscount && (
                  <p className="pb-1 text-lg font-bold text-slate-400 line-through">{formatCurrency(originalTotal)}</p>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {formatCurrency(perServingPrice)} per serve × {serving} {serving === 1 ? 'serve' : 'serves'}
              </p>
            </div>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleAddToCart}
              className="mt-4 w-full rounded-2xl bg-emerald-950 px-5 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-950/15 transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isAvailable ? `Add to cart • ${formatCurrency(totalPrice)}` : 'Out of stock'}
            </button>

            {p.youtubeLink && (
              <a
                href={p.youtubeLink}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 font-bold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100"
              >
                ▶ Watch how to make it
              </a>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}