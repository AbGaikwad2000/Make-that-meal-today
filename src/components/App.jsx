import React from 'react'
import Header from './Header'
import Footer from './Footer'
import { Outlet } from "react-router";
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function App() {
  const { loading } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      {loading ? (
        <LoadingSpinner label="Loading your account..." className="min-h-[50vh] flex-1" />
      ) : (
        <Outlet />
      )}
      <Footer />
    </div>
  )
}
