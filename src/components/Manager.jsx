import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { Bounce } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { generatePassword as createPassword } from '../utils/passwordGenerator';

const Manager = () => {
  const [form, setform] = useState({ site: '', username: '', password: '' });
  const [passwordArray, setpasswordArray] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwordLength, setPasswordLength] = useState(16);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);

  // Fetch passwords from MongoDB on load
  useEffect(() => {
    fetchPasswords();
  }, []);

  const fetchPasswords = async () => {
    try {
      const res = await fetch('http://localhost:3000/', {
        credentials: 'include'
      });
      if (!res.ok) {
        throw new Error('Failed to load passwords');
      }
      const data = await res.json();
      setpasswordArray(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error('Failed to load passwords', { theme: 'dark' });
    }
  };

  const emptyField = () => {
    if (form.site.trim() === '' || form.username.trim() === '' || form.password.trim() === '') {
      alert('Please Fill All Fields');
      return false;
    }
    return true;
  };

  const savePassword = async () => {
    if (!emptyField()) return;

    const newEntry = {
      site: form.site.trim(),
      username: form.username.trim(),
      password: form.password.trim(),
    };

    try {
      if (editingId) {
        // Delete old entry first, then save new one
        const deleteRes = await fetch('http://localhost:3000/', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ _id: editingId })
        });
        if (!deleteRes.ok) {
          throw new Error('Failed to update password');
        }
        setEditingId(null);
      }

      const saveRes = await fetch('http://localhost:3000/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newEntry)
      });
      if (!saveRes.ok) {
        throw new Error('Failed to save password');
      }

      await fetchPasswords(); // Refresh list from MongoDB
      setform({ site: '', username: '', password: '' });

      toast('Password Saved ✔!', {
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        theme: 'dark',
        transition: Bounce,
      });

    } catch (err) {
      toast.error('Failed to save password', { theme: 'dark' });
    }
  };

  const handleChange = (e) => {
    setform({ ...form, [e.target.name]: e.target.value });
  };

  const ShowPassword = () => {
    setPasswordVisible(visible => !visible);
  };

  const handleGeneratePassword = () => {
    try {
      const password = createPassword({
        length: passwordLength,
        includeNumbers,
        includeSymbols
      });
      setform(currentForm => ({ ...currentForm, password }));
      setPasswordVisible(true);
    } catch (error) {
      toast.error(error.message || 'Unable to generate a secure password', { theme: 'dark' });
    }
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    toast('Copied To Clipboard 📝!', {
      position: 'bottom-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      theme: 'dark',
      transition: Bounce,
    });
  };

  const deleteItem = async (id) => {
    let consent = confirm('Are you sure you want to delete this password?');
    if (consent) {
      try {
        const res = await fetch('http://localhost:3000/', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ _id: id })
        });
        if (!res.ok) {
          throw new Error('Failed to delete password');
        }

        await fetchPasswords(); // Refresh list

        toast('Password Deleted Successfully 🗑️!', {
          position: 'bottom-right',
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          theme: 'dark',
          transition: Bounce,
        });
      } catch (err) {
        toast.error('Failed to delete password', { theme: 'dark' });
      }
    }
  };

  const editItem = (id) => {
    const item = passwordArray.find((item) => item._id === id);
    setform({ site: item.site, username: item.username, password: item.password });
    setEditingId(id);

    toast('Editing The Selected Item ✏️!', {
      position: 'bottom-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      theme: 'dark',
      transition: Bounce,
    });
  };

  return (
    <>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        transition={Bounce}
      />

      <div className="space-y-8">
        <section className="text-center">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[var(--text)]">
            Your passwords, <span className="text-[var(--accent)]">in one place</span>
          </h1>
          <p className="mt-3 text-sm md:text-base text-[var(--muted)]">
            Store, copy, and manage your login details from one secure dashboard.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
          <div className="space-y-6">
            <div>
              <label htmlFor="weburl" className="block mb-2 text-sm font-medium text-[var(--text)]">
                Website URL <span className="required-marker" aria-hidden="true">*</span>
              </label>
              <input
                value={form.site}
                onChange={handleChange}
                type="url"
                required
                name="site"
                id="weburl"
                placeholder="https://example.com"
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="username" className="block mb-2 text-sm font-medium text-[var(--text)]">
                  Username <span className="required-marker" aria-hidden="true">*</span>
                </label>
                <input
                  value={form.username}
                  onChange={handleChange}
                  type="text"
                  required
                  name="username"
                  id="username"
                  placeholder="Enter your username"
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div>
                <label htmlFor="passwd" className="block mb-2 text-sm font-medium text-[var(--text)]">
                  Password <span className="required-marker" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    value={form.password}
                    onChange={handleChange}
                    type={passwordVisible ? 'text' : 'password'}
                    required
                    name="password"
                    id="passwd"
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 pr-12 text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]"
                  />
                  <button
                    type="button"
                    aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                    onClick={ShowPassword}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--muted)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    {passwordVisible ? (
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 4.2A10.8 10.8 0 0 1 12 4c6 0 10 8 10 8a18.7 18.7 0 0 1-2.1 3.1M6.6 6.6C3.6 8.6 2 12 2 12s4 8 10 8a9.8 9.8 0 0 0 4.1-.9" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                <div className="mt-4 space-y-4 rounded-lg border border-[var(--border)] bg-[var(--input)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label htmlFor="password-length" className="text-sm font-medium text-[var(--text)]">
                      Length: {passwordLength}
                    </label>
                    <input
                      id="password-length"
                      type="range"
                      min="12"
                      max="32"
                      value={passwordLength}
                      onChange={event => setPasswordLength(Number(event.target.value))}
                      className="w-full accent-[var(--accent)] sm:w-40"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                      <input
                        type="checkbox"
                        checked={includeNumbers}
                        onChange={event => setIncludeNumbers(event.target.checked)}
                        className="accent-[var(--accent)]"
                      />
                      Numbers
                    </label>
                    <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                      <input
                        type="checkbox"
                        checked={includeSymbols}
                        onChange={event => setIncludeSymbols(event.target.checked)}
                        className="accent-[var(--accent)]"
                      />
                      Symbols
                    </label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="ml-auto inline-flex h-9 items-center justify-center rounded-lg border border-[var(--border)] px-4 text-sm font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={savePassword}
                className="flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition hover:brightness-110 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                {editingId ? 'Update Password' : 'Add Password'}
              </button>
            </div>
          </div>
        </section>

        <section className="password-list">
          {passwordArray.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mx-auto text-[var(--muted)]">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <h2 className="mt-4 text-lg font-semibold text-[var(--text)]">No passwords saved yet</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">Add your first entry above to keep it secure.</p>
            </div>
          ) : (
            <>
              <div className="md:hidden space-y-4">
                {passwordArray.map((password, index) => (
                  <div key={index} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-sm font-medium text-[var(--muted)]">Site</span>
                        <div className="flex min-w-0 items-center gap-2">
                          <a
                            href={password.site}
                            target="_blank"
                            rel="noreferrer"
                            className="truncate text-sm text-[var(--text)] hover:text-[var(--accent)]"
                          >
                            {password.site}
                          </a>
                          <button
                            type="button"
                            aria-label="Copy website URL"
                            onClick={() => copyText(password.site)}
                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--border)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <lord-icon
                              style={{ width: '20px', height: '20px' }}
                              src="https://cdn.lordicon.com/iykgtsbt.json"
                              trigger="hover"
                              aria-hidden="true"
                            ></lord-icon>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-4">
                        <span className="text-sm font-medium text-[var(--muted)]">Username</span>
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-sm text-[var(--text)]">{password.username}</span>
                          <button
                            type="button"
                            aria-label="Copy username"
                            onClick={() => copyText(password.username)}
                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--border)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <lord-icon
                              style={{ width: '20px', height: '20px' }}
                              src="https://cdn.lordicon.com/iykgtsbt.json"
                              trigger="hover"
                              aria-hidden="true"
                            ></lord-icon>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-4">
                        <span className="text-sm font-medium text-[var(--muted)]">Password</span>
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-sm text-[var(--text)]">{password.password}</span>
                          <button
                            type="button"
                            aria-label="Copy password"
                            onClick={() => copyText(password.password)}
                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--border)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <lord-icon
                              style={{ width: '20px', height: '20px' }}
                              src="https://cdn.lordicon.com/iykgtsbt.json"
                              trigger="hover"
                              aria-hidden="true"
                            ></lord-icon>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex justify-end gap-2 border-t border-[var(--border)] pt-4">
                      <button
                        type="button"
                        aria-label="Delete password"
                        onClick={() => deleteItem(password._id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <lord-icon
                          style={{ width: '20px', height: '20px' }}
                          src="https://cdn.lordicon.com/skkahier.json"
                          trigger="hover"
                          aria-hidden="true"
                        ></lord-icon>
                      </button>
                      <button
                        type="button"
                        aria-label="Edit password"
                        onClick={() => editItem(password._id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <lord-icon
                          src="https://cdn.lordicon.com/gwlusjdu.json"
                          trigger="hover"
                          style={{ width: '20px', height: '20px' }}
                          aria-hidden="true"
                        ></lord-icon>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--muted)]">
                    <tr>
                      <th scope="col" className="px-6 py-4 font-medium">Site URL</th>
                      <th scope="col" className="px-6 py-4 font-medium">Username</th>
                      <th scope="col" className="px-6 py-4 font-medium">Password</th>
                      <th scope="col" className="px-6 py-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {passwordArray.map((password, index) => (
                      <tr key={index} className="text-[var(--text)] transition hover:bg-[var(--border)]/40">
                        <th scope="row" className="px-6 py-4 font-medium">
                          <div className="flex min-w-0 items-center gap-2">
                            <a
                              href={password.site}
                              target="_blank"
                              rel="noreferrer"
                              className="truncate hover:text-[var(--accent)]"
                            >
                              {password.site}
                            </a>
                            <button
                              type="button"
                              aria-label="Copy website URL"
                              onClick={() => copyText(password.site)}
                              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--border)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <lord-icon
                                style={{ width: '20px', height: '20px' }}
                                src="https://cdn.lordicon.com/iykgtsbt.json"
                                trigger="hover"
                                aria-hidden="true"
                              ></lord-icon>
                            </button>
                          </div>
                        </th>
                        <td className="px-6 py-4">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate">{password.username}</span>
                            <button
                              type="button"
                              aria-label="Copy username"
                              onClick={() => copyText(password.username)}
                              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--border)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <lord-icon
                                style={{ width: '20px', height: '20px' }}
                                src="https://cdn.lordicon.com/iykgtsbt.json"
                                trigger="hover"
                                aria-hidden="true"
                              ></lord-icon>
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate">{password.password}</span>
                            <button
                              type="button"
                              aria-label="Copy password"
                              onClick={() => copyText(password.password)}
                              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-[var(--border)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <lord-icon
                                style={{ width: '20px', height: '20px' }}
                                src="https://cdn.lordicon.com/iykgtsbt.json"
                                trigger="hover"
                                aria-hidden="true"
                              ></lord-icon>
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              aria-label="Delete password"
                              onClick={() => deleteItem(password._id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <lord-icon
                                style={{ width: '20px', height: '20px' }}
                                src="https://cdn.lordicon.com/skkahier.json"
                                trigger="hover"
                                aria-hidden="true"
                              ></lord-icon>
                            </button>
                            <button
                              type="button"
                              aria-label="Edit password"
                              onClick={() => editItem(password._id)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                            >
                              <lord-icon
                                src="https://cdn.lordicon.com/gwlusjdu.json"
                                trigger="hover"
                                style={{ width: '20px', height: '20px' }}
                                aria-hidden="true"
                              ></lord-icon>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
};

export default Manager;