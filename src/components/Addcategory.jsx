import { useState } from 'react'
import db from '../firebase/settings'
import { collection, addDoc } from "firebase/firestore";
import { useFormik } from 'formik';
import * as Yup from 'yup';

export default function Addcategory() {
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', msg: '' }

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 2500);
  };

  async function categroyAdd(values) {
    try {
      const docRef = await addDoc(collection(db, "categories"), {
        categoryName: values.categoryName,
      });
      console.log("Category Added ", docRef.id);
      showToast('success', 'Category Added Successfully!');
    } catch (e) {
      console.error(e);
      showToast('error', 'Something went wrong. Please try again.');
    }
  }

  const formik = useFormik({
    initialValues: { categoryName: '' },
    validationSchema: Yup.object({
      categoryName: Yup.string().min(2, 'Must be 2 characters or more').required('Required')
    }),
    onSubmit: (values, { resetForm }) => {
      categroyAdd(values);
      resetForm();
    },
  });

  return (
    <div className="relative mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">

      {/* --- MIDDLE TOAST --- */}
      {toast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          {/* Dimmed backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>

          {/* toast card */}
          <div className="relative mx-4 flex min-w-0 flex-col items-center gap-2 rounded-2xl bg-white px-8 py-6 shadow-2xl animate-[pop_0.3s_ease-out] sm:min-w-[300px]">
            <div className={`flex size-14 items-center justify-center rounded-full text-3xl ${toast.type === 'success' ? 'bg-green-100' : 'bg-red-100'}`}>
              {toast.type === 'success' ? '✅' : '❌'}
            </div>
            <h3 className="font-bold text-lg text-gray-900">{toast.type === 'success' ? 'Success!' : 'Error!'}</h3>
            <p className="text-gray-600 text-sm">{toast.msg}</p>
          </div>

          <style>{`@keyframes pop { from { transform: scale(0.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }`}</style>
        </div>
      )}

      <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Kitchen dashboard</p>
      <h1 className="mb-6 mt-1 text-3xl font-extrabold text-emerald-950 sm:mb-8 sm:text-4xl">Add New Category</h1>
      <form onSubmit={formik.handleSubmit}>
        <label className="mb-3 block text-base font-semibold text-slate-700 sm:text-lg">Category Name</label>
        <input
          id="categoryName" name="categoryName" type="text"
          onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.categoryName}
          placeholder="Enter category name"
          className="w-full rounded-xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-base outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 sm:px-5 sm:py-4 sm:text-lg"
        />
        {formik.touched.categoryName && formik.errors.categoryName ? (
          <div className="mt-2 text-sm text-rose-600">{formik.errors.categoryName}</div>
        ) : null}

        <button type="submit" className="mt-6 w-full rounded-xl bg-emerald-950 px-8 py-3.5 text-base font-bold text-white transition hover:bg-orange-500 sm:w-auto sm:py-4 sm:text-lg">
          Add Category
        </button>
      </form>
      </div>
    </div>
  )
}