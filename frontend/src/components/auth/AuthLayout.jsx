import { Link } from "react-router-dom";

const AuthLayout = ({ title, children, wide = false }) => (
  <main className="devondeck-auth min-h-screen overflow-hidden bg-[#0B1020] px-4 py-8 text-slate-100 sm:px-6 sm:py-10">
    <div className={`mx-auto flex w-full flex-col items-center ${wide ? "max-w-[980px]" : "max-w-[620px]"}`}>
      <Link
        to="/login"
        className="flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        aria-label="Accueil DevOnDeck"
      >
        <svg
          viewBox="0 0 64 64"
          width="56"
          height="56"
          aria-label="Logo DevOnDeck"
          role="img"
        >
          <defs>
            <linearGradient id="devondeck-logo-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6366F1" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="16" fill="url(#devondeck-logo-gradient)" />
          <path d="M20 16H32C42 16 50 23 50 32S42 48 32 48H20Z" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
          <path d="M27 32H40" stroke="#fff" strokeWidth="3" />
          <circle cx="27" cy="32" r="4" fill="#fff" />
          <circle cx="40" cy="32" r="4" fill="#fff" />
        </svg>
        <span className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          Dev<span className="devondeck-gradient-text">OnDeck</span>
        </span>
      </Link>

      <svg
        className="devondeck-illustration mt-8 h-auto w-full"
        viewBox="0 0 620 220"
        role="img"
        aria-label="Échanges entre organisations et développeurs"
      >
        <defs>
          <linearGradient id="connection-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6366F1" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <filter id="dot-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <path d="M125 111 C210 20 275 55 310 110" fill="none" stroke="url(#connection-gradient)" strokeWidth="3" strokeDasharray="7 8" opacity=".75" />
        <path d="M495 111 C410 20 345 55 310 110" fill="none" stroke="url(#connection-gradient)" strokeWidth="3" strokeDasharray="7 8" opacity=".75" />
        <circle className="devondeck-travel-dot" r="5" fill="#22D3EE" filter="url(#dot-glow)">
          <animateMotion dur="3s" repeatCount="indefinite" path="M125 111 C210 20 275 55 310 110" />
        </circle>
        <circle className="devondeck-travel-dot" r="5" fill="#6366F1" filter="url(#dot-glow)">
          <animateMotion dur="3s" repeatCount="indefinite" path="M495 111 C410 20 345 55 310 110" />
        </circle>

        <g transform="translate(62 50)">
          <rect x="0" y="24" width="126" height="92" rx="18" fill="#151D36" stroke="#6366F1" strokeWidth="2" />
          <path d="M34 116V55H92V116M20 116H106M46 55V38H80V55M48 70H58M68 70H78M48 86H58M68 86H78M57 116V100H69V116" fill="none" stroke="#A5B4FC" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="63" y="142" fill="#E5E7EB" fontSize="16" fontWeight="700" textAnchor="middle">Organisations</text>
        </g>

        <g transform="translate(432 50)">
          <rect x="0" y="24" width="126" height="92" rx="18" fill="#151D36" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="63" cy="52" r="12" fill="#22D3EE" opacity=".9" />
          <path d="M46 75C46 63 80 63 80 75V92H46Z" fill="#A5F3FC" />
          <path d="M34 96H92L101 116H25Z" fill="#6366F1" />
          <path d="M45 105H81" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <text x="63" y="142" fill="#E5E7EB" fontSize="16" fontWeight="700" textAnchor="middle">Développeurs</text>
        </g>

        <g className="devondeck-d-node">
          <circle cx="310" cy="110" r="31" fill="#0B1020" stroke="url(#connection-gradient)" strokeWidth="3" />
          <circle cx="310" cy="110" r="22" fill="url(#connection-gradient)" opacity=".18" />
          <text x="310" y="120" fill="#fff" fontSize="30" fontWeight="900" textAnchor="middle">D</text>
        </g>
      </svg>

      <blockquote className="mt-3 text-center text-sm font-medium text-slate-300 sm:text-base">
        « Le bon talent, la bonne opportunité, au même endroit. »
      </blockquote>

      <section className="devondeck-glass mt-7 w-full rounded-3xl border border-white/10 p-6 shadow-2xl sm:p-8">
        {title && (
          <h1 className="mb-6 text-center text-2xl font-bold text-white">
            {title}
          </h1>
        )}
        {children}
      </section>
    </div>
  </main>
);

export default AuthLayout;
