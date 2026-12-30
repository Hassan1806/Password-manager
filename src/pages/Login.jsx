import React, { useEffect, useState } from 'react'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import ReCAPTCHA from 'react-google-recaptcha'
import { Link, useNavigate } from "react-router-dom"

const Login = ({ setIsLoggedIn }) => {
  const [captchaValue, setCaptchaValue] = useState(null)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.dataset.theme || 'dark')
      setCaptchaValue(null)
    }

    window.addEventListener('passop-theme-change', handleThemeChange)
    return () => window.removeEventListener('passop-theme-change', handleThemeChange)
  }, [])

  const handleLogin = async () => {
    if (!captchaValue) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // sends cookie
        body: JSON.stringify({ email, password })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Login failed')
        return
      }

      // Login successful, redirect to dashboard
      setIsLoggedIn(true)
      navigate('/dashboard')

    } catch (err) {
      setError('Server error, try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex min-h-[calc(100vh-13rem)] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)]">Welcome back</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Sign in to access your password vault.</p>
        </div>

        {error && (
          <p role="alert" className="mb-5 rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2 text-sm text-[var(--accent)]">
            {error}
          </p>
        )}

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text)]" htmlFor="email">
              Email <span className="required-marker" aria-hidden="true">*</span>
            </label>
            <input
              className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
              type="email"
              id="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text)]" htmlFor="password">
              Password <span className="required-marker" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 pr-12 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
                type={showPassword ? "text" : "password"}
                id="password"
                required
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--muted)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <FaEyeSlash aria-hidden="true" />
                ) : (
                  <FaEye aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="recaptcha-container flex justify-center overflow-hidden" data-theme={theme}>
            <ReCAPTCHA
              key={theme}
              sitekey={"6LcRb5MrAAAAALRKAj1m20GNvlkR3-MxT8bZu0Pc"}
              onChange={(value) => setCaptchaValue(value)}
              theme={theme}
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={!captchaValue || loading}
            className="h-11 w-full rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          New user?{' '}
          <Link to={'/register'} className="font-medium text-[var(--accent)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Login