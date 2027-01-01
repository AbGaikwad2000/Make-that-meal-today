import React from 'react'
import { Link } from 'react-router'

export default function Pagenotfound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-12 text-center sm:px-6">

      {/* 404 Image / Number */}
      <h1 className="text-7xl font-extrabold tracking-tight text-orange-100 sm:text-9xl">
        404
      </h1>

      {/* Message */}
      <h2 className="mt-4 text-2xl font-extrabold text-emerald-950 sm:text-3xl">
        Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
        Sorry! The page you are looking for doesn't exist
        or may have been moved.
      </p>

      {/* Back to Home */}
      <Link
        to="/"
        className="mt-8 rounded-xl bg-emerald-950 px-8 py-3 font-semibold text-white transition hover:bg-orange-500"
      >
        Back to Home
      </Link>

    </div>
  )
}
