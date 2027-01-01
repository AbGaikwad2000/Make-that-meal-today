import React from 'react'
import { Link } from 'react-router'

export default function Footer() {
  return (
    <footer className="mt-auto bg-emerald-950 text-white">
      <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">

          {/* Logo */}
          <Link to="/" className="text-xl font-extrabold tracking-tight sm:text-2xl">
          Make-that-meal-today<span className="text-orange-400"></span>
          </Link>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-5 text-sm text-emerald-100/70 sm:gap-6">
            <Link to="/about-page" className="transition hover:text-orange-300">
              About
            </Link>
            <Link to="/contact" className="transition hover:text-orange-300">
              Contact
            </Link>
            <Link to="/privacy" className="transition hover:text-orange-300">
              Privacy
            </Link>
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-6 border-t border-white/10 pt-5 text-center text-xs text-emerald-100/50 sm:text-sm">
          © {new Date().getFullYear()} Make-that-meal-today. All rights reserved.
        </div>

      </div>
    </footer>
  )
}
