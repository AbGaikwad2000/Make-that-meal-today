import { useEffect, useState } from 'react'
import db from '../firebase/settings'
import { collection, getDocs } from "firebase/firestore";
import { useDispatch, useSelector } from 'react-redux';
import { toggleBrand } from '../redux/slices/brandFilter';

export default function Brand() {
  const [info, setInfo] = useState([]);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const selectedBrandIds = useSelector((state) => state.brandFilter.selectedBrandIds);
  
  useEffect(() => {
    const fetchBrand = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "brands"));
        setInfo(querySnapshot.docs.map((doc) => ({
          id: doc.id,
          brandName: doc.data().brandName,
        })));
      } catch (err) {
        console.error('Unable to fetch brands.', err);
        setError('Brands could not be loaded.');
      }
    };

    fetchBrand();
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 text-base font-bold text-slate-900 sm:text-lg">
              Brands
            </h2>

            <div className="space-y-1">
              {error && <p className="px-2 text-sm text-red-600">{error}</p>}
              {info.map((obj) => (
                <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-slate-900" key={obj.id}>
                  <input
                    type="checkbox"
                    className="size-4 accent-blue-600"
                    checked={selectedBrandIds.includes(obj.id)}
                    onChange={() => dispatch(toggleBrand(obj.id))}
                  />
                  {obj.brandName}
                </label>
              ))}
            </div>
          </div>
  )
}
