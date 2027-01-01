import { useEffect, useState } from 'react'
import db from '../firebase/settings'
import { collection, getDocs, addDoc } from "firebase/firestore";
import { useFormik } from 'formik';
import * as Yup from 'yup';

export default function Addproduct() {
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 2500);
  };

  // Get categories dynamically
  const getCategories = async () => {
    const snap = await getDocs(collection(db, "categories"));
    const list = snap.docs.map((d) => {
      return { id: d.id, name: d.data().categoryName };
    });
    setCategories(list);
  };

  useEffect(() => {
    getCategories();
  }, []);

  // add Category in firebase
  const handleAddCategory = async () => {
    if (!newCatName.trim()) return showToast('error', 'Category name is required!');
    if (categories.find(c => c.name.toLowerCase() === newCatName.trim().toLowerCase())) return showToast('error', 'Category already exist !');
    try {
      const docRef = await addDoc(collection(db, "categories"), { categoryName: newCatName.trim() });
      setCategories(prev => [...prev, { id: docRef.id, name: newCatName.trim() }]);
      setNewCatName("");
      setShowNewCat(false);
      showToast('success', 'New category added !');
    } catch (e) {
      showToast('error', 'Something went wrong cant add !');
    }
  };
    // Handle image upload and convert to base64
  const handleImage = (e, setFieldValue) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFieldValue("image", reader.result);
    reader.readAsDataURL(file);
  };

  const formik = useFormik({
    initialValues: {
      categoryId: '', productName: '',
      price: '', discountPrice: '', image: '',
      ingredients: '', makeTime: '', type: 'Veg',
      calories: '', servingSize: '', youtubeLink: '',
      isBestseller: false, isChefSpecial: false, available: true
    },
    validationSchema: Yup.object({
      categoryId: Yup.string().required('Please select category'),
      productName: Yup.string().min(3, 'Min 3 letters').required('Required'),
      price: Yup.number().typeError('Enter a valid number').min(10, 'Price should be at least 10').required('Required'),
      discountPrice: Yup.number().typeError('Enter a valid discount price').nullable().transform((v, o) => o === "" ? null : v).lessThan(Yup.ref('price'), 'Discount price must be lower than the original price'),
      ingredients: Yup.string().min(5, 'ingredients required').required('Required'),
      makeTime: Yup.string().required('enter make time - Ex: 30 min'),
      image: Yup.string().required('upload image is mandatory'),
      youtubeLink: Yup.string().url('paste youtube url of cooking video how to make one'),
    }),
    onSubmit: async (values, { resetForm }) => {
      setLoading(true);
      try {
        const category = categories.find(c => c.id === values.categoryId);
        const price = Number(values.price);
        const discountPrice = values.discountPrice ? Number(values.discountPrice) : null;

        // SERVING LOGIC: 
        // Ex: 500 = 2 Serve, then 1 Serve = 250
        const basePrice = discountPrice || price;
        const perServingPrice = basePrice / 2;
        const finalPrice = basePrice;

        await addDoc(collection(db, "products"), {
          categoryId: values.categoryId,
          categoryName: category?.name || "",
          category: category?.name || "",
          productName: values.productName,
          price,
          discountPrice,
          finalPrice,
          basePrice,
          perServingPrice,
          baseServing: 2,
          image: values.image,
          ingredients: values.ingredients,
          ingredientsArray: values.ingredients.split(',').map(i => i.trim()).filter(Boolean),
          makeTime: values.makeTime,
          type: values.type,
          calories: values.calories,
          servingSize: values.servingSize,
          youtubeLink: values.youtubeLink,
          isBestseller: values.isBestseller,
          isChefSpecial: values.isChefSpecial,
          available: values.available,
          createdAt: new Date()
        });
        showToast('success', 'Dish Added Successfully! 🔥');
        resetForm();
      } catch (e) {
        showToast('error', 'Cant add something error !');
      } finally {
        setLoading(false);
      }
    },
  });

  const inputCls = "w-full rounded-xl border border-orange-100 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 sm:px-5 sm:py-4";
  const labelCls = "mb-1 block text-sm font-bold text-emerald-950";
  const errorCls = "mt-1 text-xs text-rose-600";

  const previewBase = Number(formik.values.discountPrice || formik.values.price || 0);
  const previewPerServing = previewBase ? previewBase / 2 : 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      {toast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/25 p-4 backdrop-blur-[2px]">
          <div className={`w-full max-w-sm rounded-2xl border bg-white p-6 text-center shadow-2xl ${toast.type === 'error' ? 'border-rose-200' : 'border-emerald-200'}`}>
            <p className={`mx-auto flex size-14 items-center justify-center rounded-full text-2xl font-bold ${toast.type === 'error' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}>
              {toast.type === 'error' ? '!' : '✓'}
            </p>
            <p className="mt-4 font-semibold text-slate-800">{toast.msg}</p>
          </div>
        </div>
      )}

      <div className="mb-6 sm:mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Kitchen dashboard</p>
        <h1 className="mt-1 text-3xl font-extrabold text-emerald-950 sm:text-4xl">Add New Dish 🍽️</h1>
        <p className="mt-2 text-sm text-slate-500">Share a delicious new dish with your customers.</p>
      </div>

      <form onSubmit={formik.handleSubmit} className="space-y-5 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm shadow-orange-950/5 sm:space-y-6 sm:p-7 lg:p-9">

        {/* CATEGORY */}
        <div>
          <label className={labelCls}>Category *</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select name="categoryId" value={formik.values.categoryId} onChange={formik.handleChange} className={`${inputCls} flex-1`}>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="button" onClick={() => setShowNewCat(!showNewCat)} className="shrink-0 rounded-xl bg-orange-500 px-5 py-3 font-bold text-white transition hover:bg-orange-600 sm:py-0">+ New</button>
          </div>
          {formik.touched.categoryId && formik.errors.categoryId && <p className={errorCls}>{formik.errors.categoryId}</p>}
          {showNewCat && (
            <div className="mt-3 flex flex-col gap-2 rounded-xl border border-orange-200 bg-orange-50 p-3 sm:flex-row">
              <input value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="New category - e.g. Momos, Shawarma..." className="min-w-0 flex-1 rounded-lg border border-orange-100 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-orange-200" />
              <button type="button" onClick={handleAddCategory} className="rounded-lg bg-emerald-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-orange-600">Add Category ✅</button>
            </div>
          )}
        </div>

        
        <div>
          <label className={labelCls}>Veg / Non-Veg *</label>
          <div className="flex gap-3">
            <button type="button" onClick={() => formik.setFieldValue('type', 'Veg')} className={`flex-1 rounded-xl border py-3 font-bold transition sm:py-4 ${formik.values.type === 'Veg' ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>🟢 Veg</button>
            <button type="button" onClick={() => formik.setFieldValue('type', 'Non-Veg')} className={`flex-1 rounded-xl border py-3 font-bold transition sm:py-4 ${formik.values.type === 'Non-Veg' ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>🔴 Non-Veg</button>
          </div>
        </div>

        <div>
          <label className={labelCls}>Dish Name *</label>
          <input name="productName" placeholder="Ex: Chicken Dum Biryani" value={formik.values.productName} onChange={formik.handleChange} className={inputCls} />
          {formik.touched.productName && formik.errors.productName && <p className={errorCls}>{formik.errors.productName}</p>}
        </div>

        
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          <div>
            <label className={labelCls}>Price (₹) * - Cost for 2 servings</label>
            <input name="price" type="number" placeholder="500 = price for 2 servings" value={formik.values.price} onChange={formik.handleChange} className={inputCls} />
            {formik.touched.price && formik.errors.price && <p className={errorCls}>{formik.errors.price}</p>}
          </div>
          <div>
            <label className={labelCls}>Discount Price (₹) - 2 Serve Discount</label>
            <input name="discountPrice" type="number" placeholder="400 = discounted price for 2 servings" value={formik.values.discountPrice} onChange={formik.handleChange} className={inputCls} />
            {formik.touched.discountPrice && formik.errors.discountPrice && <p className={errorCls}>{formik.errors.discountPrice}</p>}
          </div>
        </div>

        {previewBase > 0 && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-slate-700">
            <p className="font-bold text-orange-800">Serving Calculation:</p>
            <p className="mt-1">2 Serve = <b>₹{previewBase}</b> • 1 Serve = <b>₹{previewPerServing}</b> • 3 Serve = <b>₹{previewPerServing * 3}</b> • 4 Serve = <b>₹{previewPerServing * 4}</b></p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">
          <div>
            <label className={labelCls}>Make Time *</label>
            <input name="makeTime" placeholder="30 min" value={formik.values.makeTime} onChange={formik.handleChange} className={inputCls} />
            {formik.touched.makeTime && formik.errors.makeTime && <p className={errorCls}>{formik.errors.makeTime}</p>}
          </div>
          <div>
            <label className={labelCls}>Calories</label>
            <input name="calories" placeholder="650 kcal" value={formik.values.calories} onChange={formik.handleChange} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Serving Size</label>
            <input name="servingSize" placeholder="1 Plate - 350gm" value={formik.values.servingSize} onChange={formik.handleChange} className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Ingredients *</label>
          <textarea name="ingredients" rows="4" placeholder="Chicken, Basmati Rice, Dahi, Onion, Mint..." value={formik.values.ingredients} onChange={formik.handleChange} className={`${inputCls} resize-none`} />
          {formik.touched.ingredients && formik.errors.ingredients && <p className={errorCls}>{formik.errors.ingredients}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {formik.values.ingredients.split(',').map(i => i.trim()).filter(Boolean).map(ing => <span key={ing} className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-800">🧂 {ing}</span>)}
          </div>
        </div>

        <div>
          <label className={labelCls}>YouTube Link</label>
          <input name="youtubeLink" placeholder="https://youtube.com/watch?v=..." value={formik.values.youtubeLink} onChange={formik.handleChange} className={inputCls} />
          {formik.touched.youtubeLink && formik.errors.youtubeLink && <p className={errorCls}>{formik.errors.youtubeLink}</p>}
        </div>

        <div>
          <label className={labelCls}>Dish Image *</label>
          <input type="file" accept="image/*" onChange={(e) => handleImage(e, formik.setFieldValue)} className="w-full rounded-xl border border-orange-100 bg-orange-50/50 px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-950 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-orange-600" />
          {formik.values.image && <img src={formik.values.image} className="mt-3 size-24 rounded-xl object-cover shadow-sm" />}
          {formik.touched.image && formik.errors.image && <p className={errorCls}>{formik.errors.image}</p>}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700"><input type="checkbox" name="isBestseller" checked={formik.values.isBestseller} onChange={formik.handleChange} className="size-5 accent-orange-500" /> 🔥 Bestseller</label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700"><input type="checkbox" name="isChefSpecial" checked={formik.values.isChefSpecial} onChange={formik.handleChange} className="size-5 accent-orange-500" /> 👨‍🍳 Chef's Special</label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700"><input type="checkbox" name="available" checked={formik.values.available} onChange={formik.handleChange} className="size-5 accent-orange-500" /> ✅ Available</label>
        </div>

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-950 px-8 py-4 font-bold text-white shadow-lg shadow-emerald-950/10 transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-10">
          {loading ? 'Adding...' : 'Add Dish ✅'}
        </button>
      </form>
    </div>
  )
}