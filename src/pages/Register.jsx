import React, { useEffect, useState } from 'react'
import { FaCheck, FaEye, FaEyeSlash, FaTimes } from 'react-icons/fa'
import ReCAPTCHA from 'react-google-recaptcha'
import { Link, useNavigate } from "react-router-dom"

const Register = () => {
  const [captchaValue, setCaptchaValue] = useState(null)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const passwordRequirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'At least 1 number', met: /\d/.test(password) },
    { label: 'At least 1 capital letter', met: /[A-Z]/.test(password) },
    { label: 'At least 1 special character', met: /[^A-Za-z0-9]/.test(password) }
  ]
  const isPasswordValid = passwordRequirements.every(requirement => requirement.met)

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.dataset.theme || 'dark')
      setCaptchaValue(null)
    }

    window.addEventListener('passop-theme-change', handleThemeChange)
    return () => window.removeEventListener('passop-theme-change', handleThemeChange)
  }, [])

  const handleRegister = async () => {
    if (!captchaValue || !isPasswordValid) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('http://localhost:3000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, email, password })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Registration failed')
        return
      }

      // Registration successful, redirect to login
      navigate('/login')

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
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)]">Create your account</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Start keeping your passwords in one place.</p>
        </div>

        {error && (
          <p role="alert" className="mb-5 rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2 text-sm text-[var(--accent)]">
            {error}
          </p>
        )}

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text)]" htmlFor="username">
              Username <span className="required-marker" aria-hidden="true">*</span>
            </label>
            <input
              className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
              type="text"
              id="username"
              required
              placeholder="Choose a username"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </div>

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
                placeholder="Create a password"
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
            <ul className="mt-3 space-y-2 text-sm" aria-label="Password requirements">
              {passwordRequirements.map(({ label, met }) => (
                <li
                  key={label}
                  className={`flex items-center gap-2 transition-colors duration-300 ${
                    met ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  <span
                    key={met ? 'met' : 'unmet'}
                    className="password-requirement-icon inline-flex shrink-0"
                    aria-hidden="true"
                  >
                    {met ? <FaCheck /> : <FaTimes />}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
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
            onClick={handleRegister}
            disabled={!captchaValue || !isPasswordValid || loading}
            className="h-11 w-full rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Already registered?{' '}
          <Link to={'/login'} className="font-medium text-[var(--accent)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Register