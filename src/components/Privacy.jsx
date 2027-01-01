export default function Privacy() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <article className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">policy</p>
        <h1 className="mt-2 text-3xl font-extrabold text-emerald-950 sm:text-4xl">Privacy</h1>
        <p className="mt-3 text-sm text-slate-500">our terms and conditons along with privacy policy</p>

        <div className="mt-7 space-y-6 text-sm leading-6 text-slate-600">
          <section>
            <h2 className="font-bold text-emerald-950">Information we use</h2>
            <p className="mt-1">We as make-that-meal-today as a online platform may use account details, cart contents, and order information to provide our services.</p>
          </section>
          <section>
            <h2 className="font-bold text-emerald-950">How information is used</h2>
            <p className="mt-1">We use the information to sign in, keep your cart associated with your account, and show your order history.</p>
          </section>
          <section>
            <h2 className="font-bold text-emerald-950">Questions</h2>
            <p className="mt-1">For any query , contact support@makethatmealtoday@gmail.com with privacy questions.</p>
          </section>
        </div>
      </article>
    </main>
  );
}
