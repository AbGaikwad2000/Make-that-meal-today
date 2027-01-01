import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from 'firebase/auth';
import { setSearchTerm } from '../redux/slices/searchFilter';
import { auth } from '../firebase/settings';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function Header() {
  const [query, setQuery] = useState("");
  const [showSearchNotice, setShowSearchNotice] = useState(false);
  const searchNoticeTimeout = useRef(null);
  const { user, loading: authLoading } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const searchTerm = useSelector((state) => state.searchFilter.searchTerm);
  const cartItemCount = useSelector((state) => state.cart.items.length);
  const greetingName = user?.displayName?.trim() || user?.email?.split('@')[0] || 'there';

  useEffect(() => () => window.clearTimeout(searchNoticeTimeout.current), []);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setSearchTerm(query));
    window.clearTimeout(searchNoticeTimeout.current);
    if (query.trim()) {
      setShowSearchNotice(true);
      searchNoticeTimeout.current = window.setTimeout(() => {
        setShowSearchNotice(false);
        searchNoticeTimeout.current = null;
      }, 11000);
    } else {
      setShowSearchNotice(false);
      searchNoticeTimeout.current = null;
    }
    navigate('/');
  };

  const clearSearch = () => {
    setQuery("");
    dispatch(setSearchTerm(""));
    window.clearTimeout(searchNoticeTimeout.current);
    searchNoticeTimeout.current = null;
    setShowSearchNotice(false);
    navigate('/');
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/');
      showToast('You have been logged out');
    } catch (error) {
      console.error('Unable to sign out.', error);
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  return (
    <header className="sticky top-0 z-20 w-full border-b border-orange-100 bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6 xl:gap-x-6 xl:px-8">

        {/* Logo */}
        <Link to="/" className="hidden shrink-0 truncate whitespace-nowrap text-base font-extrabold tracking-tight text-emerald-950 sm:text-2xl xl:inline-flex">
          Make-that-meal-today<span className="text-orange-500"></span>
        </Link>

        {/* Mobile brand and account actions */}
        <div className="flex w-full items-center justify-between gap-3 xl:hidden">
          <div className="min-w-0 flex-1">
            {!authLoading && user && (
              <p className="max-w-full truncate text-xs font-semibold text-emerald-950" title={`Hi, ${greetingName}`}>
                Hi, {greetingName}
              </p>
            )}
            <Link to="/" className="block max-w-full truncate text-sm font-extrabold tracking-tight text-emerald-950">
              Make-that-meal-today<span className="text-orange-500">.</span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/cart"
              aria-label={`Cart, ${authLoading ? 'loading' : `${cartItemCount} items`}`}
              className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-800 transition hover:bg-orange-200"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 8H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-emerald-950 px-1 text-[10px] font-bold text-white">
                {authLoading ? '…' : cartItemCount}
              </span>
            </Link>
            {authLoading ? (
              <span className="text-xs text-slate-400">...</span>
            ) : user ? (
              <button onClick={handleSignOut} className="rounded-full bg-emerald-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800">
                Logout
                </button>
            ) : (
              <Link to="/login" className="rounded-full bg-emerald-950 px-3 py-2 text-xs font-semibold text-white">
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Desktop search */}
        <form onSubmit={handleSearch} className="mx-4 hidden min-w-0 max-w-lg flex-1 items-center xl:flex">
          <div className="flex w-full items-center overflow-hidden rounded-full border border-orange-100 bg-orange-50/60 focus-within:border-orange-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-100">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes/meals..."
              className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm outline-none placeholder:text-slate-400"
            />
            {query && (
              <button type="button" onClick={clearSearch} className="px-3 py-2 text-sm text-slate-500 transition hover:text-orange-700">
                Clear
              </button>
            )}
            <button type="submit" className="shrink-0 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600">
              Search
            </button>
          </div>
        </form>

        {/* Right Links - Desktop */}
        <div className="hidden shrink-0 items-center gap-3 text-sm font-semibold xl:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `rounded-full px-3 py-2 transition ${
              isActive ? 'bg-orange-100 text-orange-800' : 'text-slate-600 hover:text-orange-600'
            }`}
          >
            Home
          </NavLink>
          {!authLoading && user && (
            <NavLink
              to="/profile"
              end
              className={({ isActive }) => `rounded-full px-3 py-2 transition ${
                isActive ? 'bg-orange-100 text-orange-800' : 'text-slate-600 hover:text-orange-600'
              }`}
            >
              My Account
            </NavLink>
          )}
          {/* <Link to="/add-category" className="text-slate-600 transition hover:text-orange-600">Add Category</Link> */}
            
          {/* <Link to="/add-product" className="text-slate-600 transition hover:text-orange-600">Add Product</Link> */}

          <Link to="/cart" className="rounded-full bg-red-100 px-4 py-2 text-orange-800 transition hover:bg-orange-200">
            Cart 🛒 ({authLoading ? '…' : cartItemCount})
          </Link>

          {authLoading ? (
            <span className="text-xs text-slate-400">Account...</span>
          ) : user ? (
            <>
              <span className="max-w-40 truncate text-emerald-950" title={`Hi, ${greetingName}`}>
                Hi, {greetingName}
              </span>
              <button onClick={handleSignOut} className="rounded-full bg-emerald-950 px-4 py-2 text-white transition hover:bg-emerald-800">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-emerald-950 px-4 py-2 text-white transition hover:bg-emerald-800">
              Login
            </Link>
          )}
        </div>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="flex w-full xl:hidden">
          <div className="flex w-full items-center overflow-hidden rounded-full border border-orange-100 bg-orange-50/60 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes/meals..."
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none sm:px-4"
            />
            {query && (
              <button type="button" onClick={clearSearch} className="shrink-0 px-2 py-2 text-xs text-slate-500 sm:px-3">
                Clear
              </button>
            )}
            <button type="submit" className="shrink-0 bg-orange-500 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600 sm:px-4 sm:text-sm">
              Search
            </button>
          </div>
        </form>

        {/* Mobile navigation links */}
        <div className="order-last flex w-full flex-wrap items-center gap-x-5 gap-y-2 border-t border-orange-100 pt-2 text-sm font-semibold xl:hidden">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `rounded-full px-3 py-1.5 transition ${
              isActive ? 'bg-orange-100 text-orange-800' : 'text-slate-600 hover:text-orange-600'
            }`}
          >
            Home
          </NavLink>
          {!authLoading && user && (
            <NavLink
              to="/profile"
              end
              className={({ isActive }) => `rounded-full px-3 py-1.5 transition ${
                isActive ? 'bg-orange-100 text-orange-800' : 'text-slate-600 hover:text-orange-600'
              }`}
            >
              My Account
            </NavLink>
          )}
          {/* <Link to="/add-category" className="text-slate-600 transition hover:text-orange-600">Add Category</Link> */}
          {/* <Link to="/add-brand" className="text-slate-600 transition hover:text-orange-600">Add Brand</Link> */}
          {/* <Link to="/add-product" className="text-slate-600 transition hover:text-orange-600">Add Product</Link> */}
        </div>

      </nav>
      {searchTerm && showSearchNotice && (
        <p role="status" aria-live="polite" className="mx-auto max-w-screen-2xl px-4 pb-2 text-xs text-slate-500 sm:px-6 lg:px-8">
          Search results for “{searchTerm}”
        </p>
      )}
    </header>
  )
}