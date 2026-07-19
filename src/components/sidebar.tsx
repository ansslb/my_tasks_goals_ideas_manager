'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const navItems = [
  { href: '/', label: 'Dashboard', icon: '◻' },
  { href: '/tasks', label: 'Tasks', icon: '☑' },
  { href: '/goals', label: 'Goals', icon: '◎' },
  { href: '/notes', label: 'Notes', icon: '📝' },
  { href: '/questions', label: 'Questions', icon: '❓' },
  { href: '/relations', label: 'Relations', icon: '🔗' },
  { href: '/tasks/keywords', label: 'Tasks – Keywords', icon: '🔑' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-3 left-3 z-50 p-2 rounded-lg bg-zinc-800 text-white md:hidden"
        aria-label="Toggle menu"
      >
        {open ? '✕' : '☰'}
      </button>

      <nav className={`
        fixed inset-y-0 left-0 z-40 w-56 bg-zinc-900 text-zinc-300 border-r border-zinc-700
        transform transition-transform duration-200 ease-in-out
        md:translate-x-0 md:static md:z-auto
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-4 pt-14 md:pt-6">
          <h1 className="text-lg font-bold text-white mb-6">Dashboard</h1>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-zinc-700 text-white font-medium'
                        : 'hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    <span>{item.icon}</span>
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>

      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  )
}
