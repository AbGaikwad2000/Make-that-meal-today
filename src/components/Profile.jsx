import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import db from '../firebase/settings';
import { collection, query, where, orderBy, getDocs, doc, getDoc } from "firebase/firestore";
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);

const formatOrderDate = (timestamp) => {
  if (!timestamp) return 'Just now';
  try {
    let date;
    if (timestamp?.toDate) date = timestamp.toDate(); // Firestore Timestamp
    else if (timestamp?.seconds) date = new Date(timestamp.seconds * 1000);
    else date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'Just now';
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return 'Just now';
  }
};

const getOrderTimestamp = (order) => {
  const timestamp = order?.createdAt;
  if (!timestamp) return 0;
  if (typeof timestamp?.toMillis === 'function') return timestamp.toMillis();
  if (typeof timestamp?.seconds === 'number') return timestamp.seconds * 1000;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};

const sortOrdersNewestFirst = (orderList, recentOrderId) =>
  [...orderList].sort((first, second) => {
    if (recentOrderId && first.id === recentOrderId) return -1;
    if (recentOrderId && second.id === recentOrderId) return 1;
    return getOrderTimestamp(second) - getOrderTimestamp(first);
  });

const mergeOrdersNewestFirst = (savedOrders, placedOrder) => {
  const mergedOrders = [...savedOrders];

  if (placedOrder) {
    const alreadySaved = mergedOrders.some((order) => order.id === placedOrder.id);
    if (!alreadySaved) mergedOrders.unshift(placedOrder);
  }

  return sortOrdersNewestFirst(mergedOrders, placedOrder?.id);
};

const hydrateOrderImages = async (orderList) => {
  const productIds = [...new Set(
    orderList.flatMap((order) =>
      (order.items || [])
        .filter((item) => !item.image && item.productId)
        .map((item) => item.productId)
    )
  )];

  const productImageEntries = await Promise.all(
    productIds.map(async (productId) => {
      try {
        const snap = await getDoc(doc(db, "products", productId));
        return [productId, snap.exists() ? (snap.data().image || '') : ''];
      } catch {
        return [productId, ''];
      }
    })
  );
  const productImages = new Map(productImageEntries);

  return orderList.map((order) => ({
    ...order,
    items: (order.items || []).map((item) => ({
      ...item,
      image: item.image || productImages.get(item.productId) || '',
    })),
  }));
};

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  const placedOrder = location.state?.placedOrder;
  const ordersSectionRef = useRef(null);
  const [orders, setOrders] = useState(() => placedOrder ? [placedOrder] : []);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoadingOrders(false);
      return undefined;
    }

    let active = true;
    const fetchOrders = async () => {
      setLoadingOrders(true);
      setError('');
      try {
        const q = query(
          collection(db, "orders"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        const savedOrders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        const hydratedOrders = await hydrateOrderImages(savedOrders);

        if (active) {
          const recentOrder = placedOrder ? await hydrateOrderImages([placedOrder]) : [];
          setOrders(mergeOrdersNewestFirst(hydratedOrders, recentOrder[0]));
        }
      } catch (fetchError) {
        console.error('Unable to load your order history.', fetchError);
        if (fetchError.code === 'failed-precondition') {
          try {
            const q2 = query(collection(db, "orders"), where("userId", "==", user.uid));
            const snap2 = await getDocs(q2);
            const saved2 = snap2.docs.map(d => ({ id: d.id, ...d.data() }));
            const hydratedFallback = await hydrateOrderImages(saved2);
            const recentOrder = placedOrder ? await hydrateOrderImages([placedOrder]) : [];
            if (active) setOrders(mergeOrdersNewestFirst(hydratedFallback, recentOrder[0]));
            if (active) setError('');
            return;
          } catch (e2) {
            console.error(e2);
          }
        }
        if (active) setError('Unable to load orders. Please try again later.');
      } finally {
        if (active) setLoadingOrders(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, [placedOrder, user]);

  useEffect(() => {
    if (placedOrder) {
      ordersSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [placedOrder]);

  if (authLoading) {
    return <LoadingSpinner label="Loading your profile..." className="min-h-[50vh] flex-1" />;
  }

  if (!user) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-12">
        <section className="w-full rounded-3xl border border-orange-100 bg-white p-7 text-center shadow-sm sm:p-10">
          <h1 className="text-2xl font-extrabold text-emerald-950">Sign in to view your profile</h1>
          <p className="mt-2 text-slate-500">Your placed orders will appear here.</p>
          <Link to="/login" className="mt-6 inline-flex rounded-xl bg-emerald-950 px-6 py-3 font-semibold text-white transition hover:bg-orange-500">
            Sign in with Google
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <section className="flex flex-col items-start gap-4 rounded-3xl bg-gradient-to-br from-orange-50 to-amber-50 p-5 sm:flex-row sm:items-center sm:p-7">
        {user.photoURL ? (
          <img src={user.photoURL} alt="" className="size-16 rounded-full border-2 border-white object-cover shadow sm:size-20" />
        ) : (
          <div className="flex size-16 items-center justify-center rounded-full bg-orange-200 text-2xl font-bold text-orange-800 sm:size-20">
            {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Your account</p>
          <h1 className="mt-1 break-words text-2xl font-extrabold text-emerald-950 sm:text-3xl">
            {user.displayName || 'Food lover'}
          </h1>
          <p className="mt-1 break-all text-sm text-slate-600">{user.email}</p>
        </div>
      </section>

      <section ref={ordersSectionRef} id="orders" className="mt-8 scroll-mt-24">
        {placedOrder && (
          <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            Order placed successfully. It is listed below.
          </p>
        )}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Your order history</p>
            <h2 className="mt-1 text-2xl font-extrabold text-emerald-950">My placed orders</h2>
          </div>
          <Link to="/" className="text-sm font-bold text-orange-700 transition hover:text-orange-900">
            Browse dishes
          </Link>
        </div>

        {loadingOrders && <LoadingSpinner label="Loading your orders..." className="min-h-40" />}
        {error && <p role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
        {!loadingOrders && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-orange-100 bg-white p-7 text-center sm:p-10">
            <p className="font-semibold text-emerald-950">No orders yet</p>
            <p className="mt-1 text-sm text-slate-500">Your placed orders will show up here.</p>
            <Link to="/" className="mt-5 inline-flex rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600">
              Explore dishes
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-orange-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order</p>
                  <p className="break-all font-bold text-emerald-950">#{order.id}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatOrderDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold capitalize text-emerald-700">
                    {order.status || 'Placed'}
                  </span>
                  <p className="mt-2 font-extrabold text-emerald-950">{formatCurrency(order.total || 0)}</p>
                  <p className="text-xs text-slate-500">Demo order · no payment charged</p>
                </div>
              </div>
              <ul className="mt-4 space-y-3">
                {(order.items || []).map((item, index) => (
                  <li key={`${item.productId}-${index}`} className="flex items-center gap-3 text-sm">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.productName || 'Dish'}
                        className="size-14 shrink-0 rounded-xl border border-orange-100 bg-orange-50 object-cover sm:size-16"
                      />
                    ) : (
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-xl sm:size-16" aria-hidden="true">
                        🍽️
                      </div>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-slate-800">{item.productName}</span>
                      <span className="text-xs text-slate-500">{item.serving || item.unitServing || 2} serves · Qty {item.quantity || 1}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-slate-700">{formatCurrency(item.lineTotal || 0)}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}