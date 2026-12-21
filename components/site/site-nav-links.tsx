'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'
import { NAV_ACTIONS, NAV_ITEMS } from '@/lib/content/nav'

/**
 * Client island for nav links that need pathname awareness.
 *
 * Kept thin on purpose - the nav shell stays RSC, only the link list is
 * a client component so we can mark the current route. Active state uses
 * `aria-current="page"` plus a color flip so screen readers and sighted
 * users get the same signal.
 *
 * `variant="desktop"` renders the inline list; `variant="mobile"` renders
 * the stacked disclosure list. Both share active-detection logic so we
 * don't drift in two places.
 */
export function SiteNavLinks({
  variant,
}: {
  variant: 'desktop' | 'mobile'
}) {
  const pathname = usePathname()

  if (variant === 'desktop') {
    return (
      <div className="flex items-center gap-7 lg:gap-9">
        <ul className="flex items-center gap-7 lg:gap-9">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href as Route}
                  aria-current={active ? 'page' : undefined}
                  translate="no"
                  className={`eyebrow transition-colors ${
                    active
                      ? 'text-fg-primary'
                      : 'text-fg-muted hover:text-fg-primary'
                  }`}
                >
                  {item.monoLabel}
                </Link>
              </li>
            )
          })}
        </ul>
        <ul className="flex items-center gap-3">
          {NAV_ACTIONS.map((item, i) => (
            <li key={item.href}>
              <Link
                href={item.href as Route}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                translate="no"
                className={`eyebrow inline-flex min-h-9 items-center rounded-full px-4 transition-colors ${
                  i === 0
                    ? 'bg-fg-primary text-bg-base hover:bg-fg-subtle'
                    : 'bg-white/10 text-fg-primary hover:bg-white/20'
                }`}
              >
                {item.monoLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <ul className="flex flex-col">
      {[...NAV_ITEMS, ...NAV_ACTIONS].map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <li key={item.href}>
            <Link
              href={item.href as Route}
              aria-current={active ? 'page' : undefined}
              onClick={closeParentDisclosure}
              translate="no"
              className={`eyebrow flex min-h-11 items-center rounded-xl px-3 hover:bg-white/5 hover:text-fg-primary ${
                active ? 'text-fg-primary' : 'text-fg-muted'
              }`}
            >
              {item.monoLabel}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function closeParentDisclosure(event: React.MouseEvent<HTMLAnchorElement>) {
  const details = event.currentTarget.closest('details')
  if (details) details.open = false
}

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}
