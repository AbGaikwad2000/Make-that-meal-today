import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import db from '../firebase/settings'
import { collection, getDocs } from "firebase/firestore";
import { addToCart, removeFromCart } from '../redux/slices/cartSlice';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '../contexts/ToastContext';

const PRODUCTS_PER_PAGE = 4;

export default function Product() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [pagination, setPagination] = useState({ filterKey: '', visibleCount: PRODUCTS_PER_PAGE });
  const loadMoreRef = useRef(null);
  const dispatch = useDispatch();
  const showToast = useToast();
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.items);
  const selectedCategoryIds = useSelector((state) => state.categoryFilter.selectedCategoryIds);
  const selectedCategoryNames = useSelector((state) => state.categoryFilter.selectedCategoryNames);
  const searchTerm = useSelector((state) => state.searchFilter.searchTerm).toLowerCase();

  const cartKeys = useMemo(
    () => new Set(cartItems.map((item) => `${item.id}-${item.unitServing}`)),
    [cartItems]
  );

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snap = await getDocs(collection(db, "products"));
        setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (fetchError) {
        console.error('Unable to fetch products.', fetchError);
        setError('Unable to load dishes. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = selectedCategoryIds.length === 0 || selectedCategoryIds.some((categoryId) => {
      if (categoryId === product.categoryId) return true;

      const selectedCategoryName = selectedCategoryNames[categoryId]?.trim().toLowerCase();
      if (!selectedCategoryName) return false;

      return [product.categoryName, product.category]
        .filter(Boolean)
        .some((name) => String(name).trim().toLowerCase() === selectedCategoryName);
    });
    const type = String(product.type || '').toLowerCase().replace(/[\s-]/g, '');
    const matchesType = selectedType === 'all' ||
      (selectedType === 'veg' && type === 'veg') ||
      (selectedType === 'nonveg' && type === 'nonveg');
    const searchableText = [
      product.productName,
      product.categoryName,
      product.category,
      product.ingredients,
    ].filter(Boolean).join(' ').toLowerCase();
    const matchesSearch = selectedCategoryIds.length > 0 ||
      !searchTerm ||
      searchableText.includes(searchTerm);
    return matchesCategory && matchesType && matchesSearch;
  }), [products, selectedCategoryIds, selectedCategoryNames, searchTerm, selectedType]);

  const activeSearchTerm = selectedCategoryIds.length > 0 ? '' : searchTerm;
  const filterKey = JSON.stringify([selectedCategoryIds, selectedCategoryNames, activeSearchTerm, selectedType]);
  const visibleCount = pagination.filterKey === filterKey
    ? pagination.visibleCount
    : PRODUCTS_PER_PAGE;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || visibleCount >= filteredProducts.length) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setPagination((current) => {
          const currentCount = current.filterKey === filterKey
            ? current.visibleCount
            : PRODUCTS_PER_PAGE;
          return {
            filterKey,
            visibleCount: Math.min(currentCount + PRODUCTS_PER_PAGE, filteredProducts.length),
          };
        });
      }
    }, { rootMargin: '200px' });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [filterKey, filteredProducts.length, visibleCount]);

  // Calculate the serving price from the base product price.
  const getPriceInfo = (product) => {
    const price = Number(product.price || 0);
    const rawDiscount = product.discountPrice ? Number(product.discountPrice) : null;
    const hasDiscount = rawDiscount && rawDiscount > 0 && rawDiscount < price;
    const basePrice = hasDiscount ? rawDiscount : price; // 299
    const perServingPrice = basePrice / 2; // 149.5
    const cardPrice = basePrice;
    return { price, basePrice, perServingPrice, cardPrice, hasDiscount };
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    const { price, basePrice, perServingPrice } = getPriceInfo(product);
    dispatch(addToCart({
      id: product.id,
      productName: product.productName || 'Dish',
      image: product.image || '',
      price,
      discountPrice: getPriceInfo(product).hasDiscount ? basePrice : null,
      basePrice,
      perServingPrice,
      baseServing: 2,
      category: product.categoryName || product.category || '',
      type: product.type || 'Veg',
      makeTime: product.makeTime || '',
      available: product.available !== false,
      serving: 2,
      qty: 1,
    }));
    showToast(`${product.productName || 'Dish'} added to cart`);
  };

  const handleRemove = (e, id, serving) => {
    e.stopPropagation();
    dispatch(removeFromCart({ id, serving }));
  };

  const handleSeeDetail = (e, id) => {
    e.stopPropagation();
    navigate(`/product/${id}`);
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2" aria-label="Filter products by food type">
        {[
          { value: 'all', label: 'All' },
          { value: 'veg', label: '🟢 Veg' },
          { value: 'nonveg', label: '🔴 Non-Veg' },
        ].map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={selectedType === filter.value}
            onClick={() => setSelectedType(filter.value)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              selectedType === filter.value
                ? 'border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-500/20'
                : 'border-orange-100 bg-white text-slate-700 hover:border-orange-300 hover:bg-orange-50'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
      {error && <p className="col-span-full rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && <div className="col-span-full"><LoadingSpinner label="Loading dishes..." className="min-h-[40vh]" /></div>}
      {!loading && !error && filteredProducts.length === 0 && (
        <p className="col-span-full rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-600">
          No dishes match your filters. 🍽️
        </p>
      )}
      {!loading && filteredProducts.slice(0, visibleCount).map(p => {
        const { price, basePrice, perServingPrice, cardPrice, hasDiscount } = getPriceInfo(p);
        const cardServing = 2;
        const isInCart = cartKeys.has(`${p.id}-${cardServing}`);
        const isAvailable = p.available !== false;

        return (
          <div
            key={p.id}
            onClick={() => navigate(`/product/${p.id}`)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-orange-100/80 bg-white shadow-sm shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-950/10"
          >
            {/* IMAGE + DISCOUNT */}
            <div className="relative aspect-[4/3] overflow-hidden bg-orange-50">
              <img src={p.image} alt={p.productName} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              {hasDiscount && (
                <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                  ₹{price - cardPrice} OFF
                </span>
              )}
              {!isAvailable && (
                <span className="absolute inset-0 flex items-center justify-center bg-slate-950/55 text-sm font-bold text-white">Out of Stock</span>
              )}
            </div>

            {/* DISH NAME + PRICE + 2 BUTTONS */}
            <div className="flex flex-1 flex-col p-3.5 sm:p-4">
              <h3 className="line-clamp-1 font-bold text-emerald-950 transition group-hover:text-orange-600">{p.productName}</h3>
              <div className="flex items-end gap-2 mt-2">
                <span className="text-xl font-extrabold text-emerald-950">₹{cardPrice}</span>
                {hasDiscount && <span className="text-sm text-slate-400 line-through mb-0.5">₹{price}</span>}
              </div>
              <p className="mt-1 text-xs text-slate-500">₹{perServingPrice} / 1 Serve • 2 Serve = ₹{cardPrice}</p>

              <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                {isInCart ? (
                  <button type="button" onClick={(e) => handleRemove(e, p.id, cardServing)} className="flex-1 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 active:scale-[0.98]">Remove</button>
                ) : (
                  <button type="button" disabled={!isAvailable} onClick={(e) => handleAddToCart(e, p)} className="flex-1 rounded-xl bg-emerald-950 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">Add to Cart 🛒</button>
                )}
                <button type="button" onClick={(e) => handleSeeDetail(e, p.id)} className="flex-1 rounded-xl border border-orange-200 py-2.5 text-sm font-semibold text-emerald-950 transition hover:border-orange-500 hover:bg-orange-50">See Detail</button>
              </div>
            </div>
          </div>
        );
      })}
      </div>
      {!loading && !error && visibleCount < filteredProducts.length && (
        <div ref={loadMoreRef} className="mt-4">
          <LoadingSpinner label="Loading more dishes..." className="min-h-24 py-4" />
        </div>
      )}
    </>
  );
}