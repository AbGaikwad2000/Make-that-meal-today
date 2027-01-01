import { useEffect, useState } from 'react'
import db from '../firebase/settings'
import { collection, getDocs } from "firebase/firestore";
import { useDispatch, useSelector } from 'react-redux';
import { toggleCategory } from '../redux/slices/categoryFilter';
import LoadingSpinner from './LoadingSpinner';

export default function Category() {
  const [info, setInfo] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const selectedCategoryIds = useSelector((state) => state.categoryFilter.selectedCategoryIds);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "categories"));
        setInfo(querySnapshot.docs.map((doc) => ({
          id: doc.id,
          categoryName: doc.data().categoryName,
        })));
      } catch (err) {
        console.error('Unable to fetch categories.', err);
        setError('Categories could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, []);

  return (
    <div className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm shadow-orange-950/5 sm:p-5">
            <h2 className="mb-4 text-base font-extrabold text-emerald-950 sm:text-lg">
              Categories
            </h2>

            <div className="space-y-1">
              {loading && <LoadingSpinner label="Loading categories..." className="min-h-24 py-4" />}
              {error && <p className="px-2 text-sm text-red-600">{error}</p>}
              {!loading && info.map((obj) => (
                <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm text-slate-600 transition hover:bg-orange-50 hover:text-emerald-950" key={obj.id}>
                  <input
                    type="checkbox"
                    className="size-4 accent-orange-500"
                    checked={selectedCategoryIds.includes(obj.id)}
                    onChange={() => dispatch(toggleCategory({ id: obj.id, name: obj.categoryName }))}
                  />
                  {obj.categoryName}
                </label>
              ))}
            </div>
          </div>
  )
}
