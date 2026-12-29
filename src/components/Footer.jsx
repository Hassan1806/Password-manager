import React from 'react'

const Footer = () => {
  return (
    <footer className="w-full max-w-4xl mx-auto px-4 md:px-6">
      <p className="border-t border-[var(--border)] py-5 text-center text-xs text-[var(--muted)]">
        Created by Muhammad Hassan · © {new Date().getFullYear()} · All rights reserved
      </p>
    </footer>
  )
}

export default Footer