'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Route } from 'next'
import veryMark from '@/public/brand/very-mark.png'
import type { AdminTier } from '@/lib/admin/is-admin'

type NavItem = { href: Route; label: string }

/** 등급 배지 문구. null은 admin_tier()를 못 읽은 경우라 배지를 걸지 않는다. */
const TIER_LABEL: Record<AdminTier, string> = {
  lead: '학회장단',
  officer: '임원진',
}

const NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: '대시보드' },
  { href: '/admin/recruit' as Route, label: '리크루팅' },
  { href: '/admin/applications', label: '신청 큐' },
  { href: '/admin/inquiries', label: '문의' },
  { href: '/admin/alumni', label: '알럼나이' },
  { href: '/admin/partners', label: '파트너' },
  { href: '/admin/demoday', label: '데모데이' },
  { href: '/admin/sponsors' as Route, label: '후원자' },
  { href: '/admin/members' as Route, label: '학회원' },
]

function isActive(pathname: string, href: string) {
  return href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)
}

export function AdminNav({ tier }: { tier: AdminTier | null }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      {/* Desktop: fixed left sidebar (unchanged layout) */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-0.5 overflow-y-auto border-r border-border bg-white/[0.02] px-4 py-6 md:flex">
        <Brand className="mb-1" />
        <TierBadge tier={tier} className="mb-6" />
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </aside>

      {/* Mobile: top bar with hamburger */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-bg-base/90 px-4 backdrop-blur-md md:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="메뉴 열기"
          aria-expanded={open}
          className="-mr-2 flex h-11 w-11 items-center justify-center text-fg-primary"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      {/* Mobile: drawer + backdrop */}
      {open && (
        <div className="md:hidden" role="dialog" aria-modal="true">
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/60"
            aria-hidden="true"
          />
          <nav className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-0.5 overflow-y-auto border-r border-border bg-surface px-4 py-5">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <Brand />
                <TierBadge tier={tier} className="mt-1" />
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="메뉴 닫기"
                className="-mr-2 flex h-11 w-11 items-center justify-center text-fg-primary"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isActive(pathname, item.href)}
                onNavigate={() => setOpen(false)}
              />
            ))}
          </nav>
        </div>
      )}
    </>
  )
}

function TierBadge({
  tier,
  className = '',
}: {
  tier: AdminTier | null
  className?: string
}) {
  if (!tier) return null
  return (
    <p
      className={`ui-meta px-3 ${
        tier === 'lead' ? 'text-fg-subtle' : 'text-fg-muted'
      } ${className}`}
    >
      {TIER_LABEL[tier]}
    </p>
  )
}

function Brand({ className = '' }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2.5 px-3 ${className}`}>
      <Image src={veryMark} alt="VERY" className="h-4 w-auto" />
      <span className="ui-meta text-fg-muted">어드민</span>
    </p>
  )
}

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-11 items-center rounded-xl px-3 font-display text-[0.9375rem] transition-colors md:min-h-10 ${
        active
          ? 'bg-surface-2 font-semibold text-fg-primary'
          : 'text-fg-subtle hover:bg-white/5 hover:text-fg-primary'
      }`}
    >
      {item.label}
    </Link>
  )
}
