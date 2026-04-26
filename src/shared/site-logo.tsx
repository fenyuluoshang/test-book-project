import type { SVGProps } from 'react'

type SiteLogoMarkProps = SVGProps<SVGSVGElement> & {
  label?: string
}

export function SiteLogoMark({
  className,
  label = '阅界 Logo',
  ...props
}: SiteLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label={label}
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="site-logo-bg" x1="12" y1="10" x2="52" y2="54">
          <stop offset="0" stopColor="#4338CA" />
          <stop offset="0.55" stopColor="#7C3AED" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient id="site-logo-portal" x1="32" y1="18" x2="32" y2="48">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="1" stopColor="#FB7185" />
        </linearGradient>
        <linearGradient id="site-logo-page" x1="17" y1="18" x2="47" y2="48">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F4F7FF" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="18" fill="url(#site-logo-bg)" />
      <rect
        x="4.5"
        y="4.5"
        width="55"
        height="55"
        rx="13.5"
        stroke="rgba(255,255,255,0.2)"
      />

      <path
        d="M16.5 18.5c5.8 0 10.84 1.72 15.12 5.14v22.24c-3.78-2.22-8.82-3.33-15.12-3.33z"
        fill="url(#site-logo-page)"
      />
      <path
        d="M47.5 18.5c-5.8 0-10.84 1.72-15.12 5.14v22.24c3.78-2.22 8.82-3.33 15.12-3.33z"
        fill="url(#site-logo-page)"
        opacity="0.9"
      />
      <path
        d="M25.5 22.5c0-3.59 2.91-6.5 6.5-6.5s6.5 2.91 6.5 6.5v25.15c-1.99-.68-4.16-1.02-6.5-1.02s-4.51.34-6.5 1.02z"
        fill="url(#site-logo-portal)"
      />
      <path
        d="M32 23v22.77"
        stroke="rgba(67,56,202,0.24)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M20.5 24.5c4.19.2 7.9 1.05 11.12 2.56"
        stroke="rgba(99,102,241,0.28)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M43.5 24.5c-4.19.2-7.9 1.05-11.12 2.56"
        stroke="rgba(99,102,241,0.24)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="m44.8 14.7 1.12 2.74 2.78 1.13-2.78 1.12-1.12 2.78-1.12-2.78-2.78-1.12 2.78-1.13z"
        fill="#FFF7D6"
      />
    </svg>
  )
}
