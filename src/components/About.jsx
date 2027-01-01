import { Link } from 'react-router-dom';

export default function About() {
  const steps = [
    { n: '1', title: 'Pick a Dish', text: 'Choose Biryani, Pizza, Momos, Shawarma - whatever you feel like cooking today.' },
    { n: '2', title: 'We Send Ingredients', text: 'We deliver fresh ingredients instantly, in exact quantity. No extra, no waste. Ready to cook.' },
    { n: '3', title: 'You Cook With Fun', text: 'Cook yourself or check on YouTube link provided in detail section . Cooking is not boring anymore, it is fun.' },
    { n: '4', title: 'Serve & Enjoy', text: 'Eat what you made with your own hands. 1 serve or 4 serves - all up to you.' },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      {/* HEADING */}
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">About Us</p>
        <h1 className="mt-2 text-3xl font-extrabold text-emerald-950 sm:text-4xl">Make That Meal Today</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          We don't deliver food. We deliver the <b>fun of cooking.</b> We supply fresh ingredients instantly, you cook it yourself - easy, fresh & fun.
        </p>
      </div>

      {/* IDEA */}
      <div className="mt-8 rounded-2xl border border-orange-100 bg-orange-50 p-5 sm:p-6">
        <h2 className="font-bold text-emerald-950">A New Idea 🔥</h2>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          Eating outside is expensive and to purchase ingredients require time and effort. We often need to wonder what to cook and spend a lot of time in the market picking up all the ingredients. So we thought of this platform make-that-meal-today - <b>why not send the ingredients?</b> You pick a dish, we send the ingredients, you cook it with fun. Fresh, affordable, and your own taste.
        </p>
      </div>

      {/* HOW IT WORKS */}
      <h2 className="mt-10 text-xl font-bold text-emerald-950">How It Works</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {steps.map((s) => (
          <div key={s.n} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <span className="flex size-9 items-center justify-center rounded-full bg-orange-500 font-bold text-white">{s.n}</span>
            <h3 className="mt-3 font-bold text-emerald-950">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{s.text}</p>
          </div>
        ))}
      </div>

      {/* WHY US */}
      <div className="mt-8 rounded-2xl bg-emerald-950 p-6 text-white sm:p-7">
        <h2 className="text-xl font-bold">Why Cooking Fun?</h2>
        <ul className="mt-3 space-y-2 text-sm text-emerald-50">
          <li>✅ <b>Instant Ingredients</b> - Fresh, exact quantity, fast delivery.</li>
          <li>✅ <b>No Waste</b> - Ingredients only for the serves you need.</li>
          <li>✅ <b>Cook Yourself</b> - Your food, your taste, your fun.</li>
        </ul>
        <Link to="/" className="mt-5 inline-flex rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600">
          Start Cooking →
        </Link>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">We supply ingredients. You make the meal.</p>
    </main>
  );
}