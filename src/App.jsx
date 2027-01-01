import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Navbar from './components/Navbar'
import Manager from './components/Manager'
import Footer from './components/Footer'
import Register from './pages/Register'
import Login from './pages/Login'
import { useState, useEffect } from 'react'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true) // wait for auth check

  useEffect(() => {
    // Asks backend if user is logged in (checks cookie)
    const checkAuth = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/me', {
          credentials: 'include' // sends cookie automatically
        })
        if (res.ok) {
          setIsLoggedIn(true)
        } else {
          setIsLoggedIn(false)
        }
      } catch {
        setIsLoggedIn(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  if (loading) {
    return (
      <div className="app-shell min-h-screen bg-[var(--bg)] [background-image:radial-gradient(ellipse_at_top,_var(--glow),_transparent_55%)] text-[var(--muted)] flex items-center justify-center">
        Loading...
      </div>
    )
  }

  return (
    <div className="app-shell min-h-screen flex flex-col bg-[var(--bg)] [background-image:radial-gradient(ellipse_at_top,_var(--glow),_transparent_55%)] text-[var(--text)]">
      <BrowserRouter>
        <Navbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 md:px-6 md:py-12">
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={isLoggedIn ? <Manager /> : <Navigate to="/login" />}
            />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </div>
  )
}

export default App