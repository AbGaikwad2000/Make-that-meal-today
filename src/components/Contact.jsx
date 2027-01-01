export default function Contact() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">Get in touch</p>
        <h1 className="mt-2 text-3xl font-extrabold text-emerald-950 sm:text-4xl">Contact Us</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Have a question about an order or a dish? We are here to help! Reach out to us via email, phone, or visit our address. Our team is ready to assist you with any inquiries you may have.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-orange-50 p-5">
            <h2 className="font-bold text-emerald-950">Email</h2>
            <a className="mt-2 inline-block text-orange-700 hover:underline" href="mailto:support@makethatmealtoday.example">
              support@abgforyou@gmail.com.
            </a>
          </div>
          <div className="rounded-2xl bg-orange-50 p-5">
            <h2 className="font-bold text-emerald-950">Phone</h2>
            <p className="mt-2 text-slate-700">+91 9819485862</p>
          </div>
          <div className="rounded-2xl bg-orange-50 p-5 sm:col-span-2">
            <h2 className="font-bold text-emerald-950">Address</h2>
            <p className="mt-2 text-slate-700">Galaxy tower near alphinston road , Malad, Mumbai, Maharashtra, India</p>
          </div>
        </div>
      </div>
    </main>
  );
}
