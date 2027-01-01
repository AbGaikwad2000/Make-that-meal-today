import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearCart,
  removeFromCart,
  updateCartQuantity,
} from '../redux/slices/cartSlice';
import db from '../firebase/settings';
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from '../contexts/AuthContext';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);

const getServingPrice = (item) =>
  Number(item.perServingPrice) > 0
    ? Number(item.perServingPrice)
    : Number(item.basePrice || 0) / 2;

export default function Cart() {
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const items = useSelector((state) => state.cart.items);

  // Multiply the per-serving price by servings and quantity.
  const subtotal = items.reduce(
    (total, item) =>
      total + getServingPrice(item) * (item.serving || 2) * (Number(item.quantity) || 1),
    0
  );
  const itemCount = items.length;

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    setPlacingOrder(true);
    setOrderError('');
    try {
      const orderData = {
        items: items.map((item) => ({
          productId: item.id,
          productName: item.productName,
          image: item.image || '',
          unitServing: item.unitServing ?? item.serving ?? 2,
          serving: item.serving ?? item.unitServing ?? 2,
          quantity: Number(item.quantity) || 1,
          perServingPrice: getServingPrice(item),
          lineTotal: getServingPrice(item) * (item.serving || 2) * (Number(item.quantity) || 1),
        })),
        subtotal,
        total: subtotal,
        shipping: 0,
        userId: user.uid,
        userEmail: user.email || '',
        status: 'Placed',
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, "orders"), orderData);

      dispatch(clearCart());
      navigate('/profile', { state: { placedOrder: { id: docRef.id, ...orderData } } });
    } catch (error) {
      console.error('Unable to place the demo order.', error);
      setOrderError('Unable to save your order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="mb-4 text-2xl font-extrabold text-emerald-950 sm:text-3xl">Your'S Cart</h1>
        <div className="rounded-3xl border border-orange-100 bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="mb-5 text-slate-600">Your cart is empty.</p>
          <Link to="/" className="inline-flex rounded-xl bg-emerald-950 px-5 py-3 font-semibold text-white transition hover:bg-orange-500">
            Browse new dishes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">Your'S Cart</h1>
          <p className="mt-1 text-sm text-slate-500">{itemCount} item{itemCount === 1 ? '' : 's'}</p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="text-sm font-semibold text-red-600 hover:text-red-800"
        >
          Clear cart
        </button>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="space-y-3 md:hidden">
          {items.map((item) => {
            const servingPrice = getServingPrice(item);
            const servingTotal = servingPrice * (item.serving || 2);
            const lineTotal = servingTotal * (Number(item.quantity) || 1);
            return (
              <article key={`${item.id}-${item.unitServing}`} className="rounded-2xl border border-orange-100 bg-white p-3 shadow-sm">
                <div className="flex items-start gap-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="size-20 shrink-0 rounded-xl bg-orange-50 object-cover"
                    />
                  ) : (
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-2xl" aria-hidden="true">
                      🍽️
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="line-clamp-2 break-words font-semibold text-slate-900">{item.productName}</h2>
                        <p className="mt-1 text-xs text-slate-500">{item.serving} Serve · {formatCurrency(servingTotal)}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.productName} from cart`}
                        onClick={() => dispatch(removeFromCart({ id: item.id, serving: item.unitServing }))}
                        className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.productName}`}
                          onClick={() => dispatch(updateCartQuantity({
                            productId: item.id,
                            unitServing: item.unitServing,
                            quantity: item.quantity - 1,
                          }))}
                          className="flex size-9 items-center justify-center rounded-lg border border-orange-200 text-lg leading-none text-emerald-950 transition hover:bg-orange-50"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          aria-label={`Quantity for ${item.productName}`}
                          onChange={(event) => dispatch(updateCartQuantity({
                            productId: item.id,
                            unitServing: item.unitServing,
                            quantity: event.target.value,
                          }))}
                          className="w-12 rounded-lg border border-orange-200 px-1 py-2 text-center"
                        />
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.productName}`}
                          onClick={() => dispatch(updateCartQuantity({
                            productId: item.id,
                            unitServing: item.unitServing,
                            quantity: item.quantity + 1,
                          }))}
                          className="flex size-9 items-center justify-center rounded-lg border border-orange-200 text-lg leading-none text-emerald-950 transition hover:bg-orange-50"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-right text-sm font-bold text-emerald-950">{formatCurrency(lineTotal)}</p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="hidden overflow-x-auto rounded-2xl border border-orange-100 bg-white shadow-sm md:block">
          <table className="w-full min-w-[680px] text-left">
            <thead className="bg-orange-50/70 text-sm text-emerald-950">
              <tr>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Quantity</th>
                <th className="px-5 py-4 font-semibold">Total</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const servingPrice = getServingPrice(item);
                const servingTotal = servingPrice * (item.serving || 2);
                const lineTotal = servingTotal * (Number(item.quantity) || 1);
                return (
                <tr key={`${item.id}-${item.unitServing}`}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="size-14 rounded-xl bg-orange-50 object-contain p-1 sm:size-16"
                        />
                      )}
                      <div>
                        <h2 className="font-semibold text-slate-900">{item.productName}</h2>
                        <p className="text-sm text-slate-500">{item.serving} Serve</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    {formatCurrency(servingTotal)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${item.productName}`}
                        onClick={() => dispatch(updateCartQuantity({
                          productId: item.id,
                          unitServing: item.unitServing,
                          quantity: item.quantity - 1,
                        }))}
                        className="size-8 rounded-lg border border-orange-200 text-lg leading-none text-emerald-950 transition hover:bg-orange-50"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        aria-label={`Quantity for ${item.productName}`}
                        onChange={(event) => dispatch(updateCartQuantity({
                          productId: item.id,
                          unitServing: item.unitServing,
                          quantity: event.target.value,
                        }))}
                        className="w-14 rounded-lg border border-orange-200 px-2 py-2 text-center sm:w-16"
                      />
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${item.productName}`}
                        onClick={() => dispatch(updateCartQuantity({
                          productId: item.id,
                          unitServing: item.unitServing,
                          quantity: item.quantity + 1,
                        }))}
                        className="size-8 rounded-lg border border-orange-200 text-lg leading-none text-emerald-950 transition hover:bg-orange-50"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    {formatCurrency(lineTotal)}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart({ id: item.id, serving: item.unitServing }))}
                      className="font-medium text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-36">
          <h2 className="mb-5 text-xl font-bold text-emerald-950">Order summary</h2>
          <div className="mb-3 flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="mb-4 flex justify-between text-slate-600">
            <span>Shipping</span>
            <span className="font-medium text-green-600">Free</span>
          </div>
          <div className="flex justify-between border-t border-orange-100 pt-4 text-lg font-bold text-emerald-950">
            <span>Total</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <p className={`mt-4 rounded-xl p-3 text-xs leading-5 ${user ? 'bg-amber-50 text-amber-800' : 'bg-orange-50 text-orange-800'}`}>
            {user
              ? 'Demo checkout only. No payment will be collected.'
              : 'Please sign in with Google before placing your order.'}
          </p>
          {orderError && (
            <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {orderError}
            </p>
          )}
          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={placingOrder || authLoading}
            className="mt-4 w-full rounded-xl bg-orange-500 px-5 py-3 text-center font-bold text-white transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60"
          >
            {authLoading
              ? 'Checking account...'
              : placingOrder
                ? 'Placing order...'
                : user
                  ? 'Place this order now '
                  : 'Login to place order'}
          </button>
          <Link
            to="/"
            className="mt-6 block rounded-xl bg-emerald-950 px-5 py-3 text-center font-semibold text-white transition hover:bg-orange-500"
          >
            Browse new dishes
          </Link>
        </aside>
      </div>
    </main>
  );
}