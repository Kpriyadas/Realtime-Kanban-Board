export function BoardIllustration({ className = "w-64 h-64" }) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="40" y="60" width="320" height="280" rx="16" className="fill-primary-100/60" stroke="currentColor" strokeWidth="2" className="stroke-primary-300" />
      <rect x="40" y="60" width="320" height="44" rx="16" className="fill-primary-500" />
      <rect x="40" y="82" width="320" height="22" className="fill-primary-500" />
      <circle cx="68" cy="82" r="8" className="fill-white/30" />
      <circle cx="88" cy="82" r="8" className="fill-white/30" />
      <circle cx="108" cy="82" r="8" className="fill-white/30" />
      <rect x="60" y="128" width="80" height="180" rx="8" className="fill-white" stroke="currentColor" strokeWidth="1.5" className="stroke-primary-200" />
      <rect x="60" y="128" width="80" height="28" rx="8" className="fill-primary-100" />
      <rect x="68" y="168" width="64" height="12" rx="4" className="fill-primary-200" />
      <rect x="68" y="190" width="56" height="8" rx="4" className="fill-primary-100" />
      <rect x="68" y="208" width="48" height="8" rx="4" className="fill-primary-100" />
      <rect x="68" y="230" width="64" height="36" rx="6" className="fill-white" stroke="currentColor" strokeWidth="1" className="stroke-primary-200" />
      <rect x="68" y="240" width="40" height="6" rx="3" className="fill-primary-300" />
      <rect x="160" y="128" width="80" height="180" rx="8" className="fill-white" stroke="currentColor" strokeWidth="1.5" className="stroke-primary-200" />
      <rect x="160" y="128" width="80" height="28" rx="8" className="fill-amber-100" />
      <rect x="168" y="168" width="64" height="12" rx="4" className="fill-amber-200" />
      <rect x="168" y="190" width="56" height="8" rx="4" className="fill-amber-100" />
      <rect x="168" y="208" width="48" height="8" rx="4" className="fill-amber-100" />
      <rect x="168" y="230" width="64" height="36" rx="6" className="fill-white" stroke="currentColor" strokeWidth="1" className="stroke-amber-200" />
      <rect x="168" y="240" width="40" height="6" rx="3" className="fill-amber-300" />
      <rect x="260" y="128" width="80" height="180" rx="8" className="fill-white" stroke="currentColor" strokeWidth="1.5" className="stroke-primary-200" />
      <rect x="260" y="128" width="80" height="28" rx="8" className="fill-emerald-100" />
      <rect x="268" y="168" width="64" height="12" rx="4" className="fill-emerald-200" />
      <rect x="268" y="190" width="56" height="8" rx="4" className="fill-emerald-100" />
      <rect x="268" y="230" width="64" height="36" rx="6" className="fill-white" stroke="currentColor" strokeWidth="1" className="stroke-emerald-200" />
      <rect x="268" y="240" width="40" height="6" rx="3" className="fill-emerald-300" />
      <path d="M68 276 L140 276 M140 276 L140 268 M140 276 L140 284" className="stroke-primary-300" strokeWidth="2" strokeLinecap="round" />
      <path d="M168 276 L240 276 M240 276 L240 268 M240 276 L240 284" className="stroke-amber-300" strokeWidth="2" strokeLinecap="round" />
      <path d="M268 276 L340 276 M340 276 L340 268 M340 276 L340 284" className="stroke-emerald-300" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function TasksIllustration({ className = "w-48 h-48" }) {
  return (
    <svg className={className} viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="30" y="30" width="240" height="240" rx="20" className="fill-primary-50" stroke="currentColor" strokeWidth="2" className="stroke-primary-200" />
      <circle cx="70" cy="70" r="12" className="fill-primary-500" />
      <path d="M64 70 L68 74 L76 66" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="100" y="76" className="fill-slate-700" fontSize="16" fontWeight="600" fontFamily="Inter, sans-serif">Design mockup</text>
      <rect x="105" y="86" width="80" height="6" rx="3" className="fill-slate-300" />
      <circle cx="70" cy="130" r="12" className="fill-amber-500" />
      <path d="M64 130 L68 134 L76 126" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="100" y="136" className="fill-slate-700" fontSize="16" fontWeight="600" fontFamily="Inter, sans-serif">Implement API</text>
      <rect x="105" y="146" width="120" height="6" rx="3" className="fill-slate-300" />
      <circle cx="70" cy="190" r="12" className="fill-emerald-500" />
      <path d="M64 190 L68 194 L76 186" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="100" y="196" className="fill-slate-700" fontSize="16" fontWeight="600" fontFamily="Inter, sans-serif">Deploy to prod</text>
      <rect x="105" y="206" width="60" height="6" rx="3" className="fill-slate-300" />
    </svg>
  )
}

export function CollaborationIllustration({ className = "w-48 h-48" }) {
  return (
    <svg className={className} viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="50" className="fill-primary-100" stroke="currentColor" strokeWidth="2" className="stroke-primary-300" />
      <circle cx="100" cy="85" r="18" className="fill-primary-400" />
      <path d="M78 120 Q100 130 122 120" className="stroke-primary-400" strokeWidth="3" strokeLinecap="round" />
      <circle cx="200" cy="110" r="50" className="fill-amber-100" stroke="currentColor" strokeWidth="2" className="stroke-amber-300" />
      <circle cx="200" cy="95" r="18" className="fill-amber-400" />
      <path d="M178 130 Q200 140 222 130" className="stroke-amber-400" strokeWidth="3" strokeLinecap="round" />
      <circle cx="150" cy="200" r="50" className="fill-emerald-100" stroke="currentColor" strokeWidth="2" className="stroke-emerald-300" />
      <circle cx="150" cy="185" r="18" className="fill-emerald-400" />
      <path d="M128 220 Q150 230 172 220" className="stroke-emerald-400" strokeWidth="3" strokeLinecap="round" />
      <path d="M135 150 Q150 165 165 150" className="stroke-primary-300" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M170 160 Q175 175 185 165" className="stroke-amber-300" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
      <path d="M130 193 Q120 190 118 170" className="stroke-emerald-300" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
    </svg>
  )
}
