import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react"
import { Check, Clock, LoaderCircle, Lock, AlertCircle } from "lucide-react"

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  loading,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: "primary" | "secondary" | "ghost" | "danger" | "gold"
  size?: "sm" | "md" | "lg"
  loading?: boolean
}) {
  const variants = {
    primary:
      "bg-gradient-to-b from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 active:scale-[0.98] shadow-[0_1px_2px_rgba(127,29,29,0.3),0_4px_12px_-2px_rgba(185,28,28,0.28)] hover:shadow-[0_2px_4px_rgba(127,29,29,0.32),0_8px_18px_-4px_rgba(185,28,28,0.36)] ring-1 ring-inset ring-white/15",
    gold:
      "bg-gradient-to-b from-amber-600 to-amber-700 text-white hover:from-amber-700 hover:to-amber-800 active:scale-[0.98] shadow-[0_1px_2px_rgba(120,53,15,0.25),0_4px_12px_-2px_rgba(180,83,9,0.28)] ring-1 ring-inset ring-amber-200/25",
    secondary:
      "border border-stone-200/95 bg-white text-stone-700 hover:bg-stone-50 hover:border-stone-300 hover:text-stone-950 active:scale-[0.98] shadow-[0_1px_2px_rgba(28,25,23,0.04)]",
    ghost:
      "text-stone-600 hover:bg-stone-200/60 hover:text-stone-950 active:scale-[0.98]",
    danger:
      "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15 hover:bg-red-100 hover:text-red-800 active:scale-[0.98]",
  }
  const sizes = {
    sm: "min-h-8 px-2.5 sm:px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "min-h-10 px-4 py-2 text-sm rounded-xl gap-2",
    lg: "min-h-11 px-5 py-2.5 text-base rounded-xl gap-2.5",
  }
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="size-3.5 sm:size-4 animate-spin" />
      ) : null}
      {children}
    </button>
  )
}

export function Input({
  label,
  hint,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }) {
  const inputEl = (
    <input
      className={`min-h-11 w-full min-w-0 max-w-full rounded-xl border border-stone-200/95 bg-white px-3.5 text-base sm:text-sm font-normal text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.03)] outline-none transition-all duration-150 placeholder:text-stone-400 hover:border-stone-300 focus:border-red-600 focus:ring-4 focus:ring-red-600/10 ${className}`}
      {...props}
    />
  )

  if (!label && !hint) {
    return inputEl
  }

  return (
    <label className="grid min-w-0 max-w-full gap-1.5 text-sm font-semibold text-stone-700">
      {label ? <span>{label}</span> : null}
      {inputEl}
      {hint ? (
        <span className="text-xs font-normal text-stone-500">{hint}</span>
      ) : null}
    </label>
  )
}

export type BadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple"
  | "indigo"
  | "gold"

export function Badge({
  children,
  tone = "neutral",
  size = "md",
  className = "",
}: {
  children: ReactNode
  tone?: BadgeTone
  size?: "sm" | "md"
  className?: string
}) {
  const tones: Record<BadgeTone, string> = {
    success: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    warning: "bg-amber-50 text-amber-800 ring-amber-600/25",
    gold: "bg-gradient-to-r from-amber-50 to-amber-100/80 text-amber-900 ring-amber-700/25",
    danger: "bg-red-50 text-red-700 ring-red-600/20",
    info: "bg-sky-50 text-sky-800 ring-sky-600/20",
    neutral: "bg-stone-100 text-stone-700 ring-stone-500/15",
    purple: "bg-purple-50 text-purple-700 ring-purple-600/20",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  }
  const sizes = {
    sm: "px-2 py-0.5 text-2xs",
    md: "px-2.5 py-0.5 text-xs",
  }
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap shrink-0 rounded-full font-semibold tracking-tight ring-1 ring-inset ${sizes[size]} ${tones[tone] ?? tones.neutral} ${className}`}
    >
      {children}
    </span>
  )
}

export function Card({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <section
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={`min-w-0 max-w-full rounded-2xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04),0_6px_20px_-6px_rgba(28,25,23,0.05)] ${
        onClick
          ? "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-[0_10px_28px_-8px_rgba(28,25,23,0.12)] active:translate-y-0"
          : ""
      } ${className}`}
    >
      {children}
    </section>
  )
}

/* ==========================================================================
   RICH VISUALIZATION PRIMITIVES (Modern Presidential / Garuda Editorial)
   ========================================================================== */

export function ReadinessRing({
  value,
  size = 112,
  strokeWidth = 9,
  label = "Kesiapan",
  sublabel,
  tone = "crimson",
  dark = false,
}: {
  value: number
  size?: number
  strokeWidth?: number
  label?: string
  sublabel?: string
  tone?: "crimson" | "gold" | "emerald"
  dark?: boolean
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  const strokeColor =
    tone === "emerald"
      ? "#10b981"
      : tone === "gold"
        ? "#d97706"
        : dark
          ? "#f87171"
          : "#b91c1c"
  const trackColor = dark ? "rgba(255,255,255,0.14)" : "rgba(28,25,23,0.08)"

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center animate-ring-enter"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-display text-xl font-extrabold leading-none tabular-nums ${
            dark ? "text-white" : "text-stone-900"
          }`}
        >
          {clamped}
          <span className="text-xs font-bold opacity-70">%</span>
        </span>
        <span
          className={`mt-1 text-3xs font-bold uppercase tracking-wider ${
            dark ? "text-amber-200/80" : "text-stone-500"
          }`}
        >
          {label}
        </span>
        {sublabel ? (
          <span
            className={`text-3xs ${dark ? "text-white/60" : "text-stone-400"}`}
          >
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export function ScoreBar({
  label,
  value,
  max = 100,
  threshold,
  unit = "",
  tone = "crimson",
}: {
  label: string
  value: number | null
  max?: number
  threshold?: number
  unit?: string
  tone?: "crimson" | "gold" | "emerald" | "slate"
}) {
  const pct =
    value !== null && Number.isFinite(value)
      ? Math.max(0, Math.min(100, (value / max) * 100))
      : 0
  const thresholdPct =
    typeof threshold === "number"
      ? Math.max(0, Math.min(100, (threshold / max) * 100))
      : null

  const barColors = {
    crimson: "bg-gradient-to-r from-red-600 to-red-500",
    gold: "bg-gradient-to-r from-amber-600 to-amber-500",
    emerald: "bg-gradient-to-r from-emerald-600 to-emerald-500",
    slate: "bg-gradient-to-r from-stone-700 to-stone-500",
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold text-stone-700">{label}</span>
        <span className="font-display font-bold tabular-nums text-stone-900">
          {value !== null ? `${Math.round(value)}${unit}` : "Belum ada"}
          {typeof threshold === "number" ? (
            <span className="ml-1.5 font-sans text-2xs font-medium text-stone-400">
              / min {threshold}
            </span>
          ) : null}
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-stone-100 ring-1 ring-inset ring-stone-200/70">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            value === null ? "bg-stone-200" : barColors[tone]
          }`}
          style={{ width: `${pct}%` }}
        />
        {thresholdPct !== null ? (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-stone-900/45"
            style={{ left: `${thresholdPct}%` }}
            title={`Ambang batas ${threshold}`}
          />
        ) : null}
      </div>
    </div>
  )
}

export function StageStepper({
  stages,
  statuses,
}: {
  stages: { id: number; shortName?: string; name: string }[]
  statuses: string[]
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:grid sm:grid-cols-4 lg:grid-cols-8 sm:overflow-visible">
      {stages.map((st, idx) => {
        const status = statuses[idx] ?? "locked"
        const isPassed = status === "passed"
        const isActive = status === "active" || status === "in_progress"
        const isReview = status === "review" || status === "failed"

        return (
          <div
            key={st.id}
            className={`min-w-[6.75rem] sm:min-w-0 flex flex-col justify-between rounded-xl border p-2.5 transition-all ${
              isPassed
                ? "border-emerald-200 bg-emerald-50/70"
                : isActive
                  ? "border-red-300 bg-red-50/80 ring-2 ring-red-600/10"
                  : isReview
                    ? "border-amber-200 bg-amber-50/70"
                    : "border-stone-200/80 bg-stone-50/60"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span
                className={`text-3xs font-extrabold uppercase tracking-wider ${
                  isPassed
                    ? "text-emerald-700"
                    : isActive
                      ? "text-red-700"
                      : isReview
                        ? "text-amber-800"
                        : "text-stone-400"
                }`}
              >
                T{idx + 1}
              </span>
              <span
                className={`grid size-5 place-items-center rounded-full ${
                  isPassed
                    ? "bg-emerald-600 text-white"
                    : isActive
                      ? "bg-red-600 text-white"
                      : isReview
                        ? "bg-amber-500 text-white"
                        : "bg-stone-200/80 text-stone-500"
                }`}
              >
                {isPassed ? (
                  <Check className="size-3 stroke-[2.5]" />
                ) : isActive ? (
                  <Clock className="size-3" />
                ) : isReview ? (
                  <AlertCircle className="size-3" />
                ) : (
                  <Lock className="size-2.5" />
                )}
              </span>
            </div>
            <p
              className={`mt-2 line-clamp-2 text-2xs font-bold leading-snug ${
                isPassed
                  ? "text-emerald-950"
                  : isActive
                    ? "text-red-950"
                    : isReview
                      ? "text-amber-950"
                      : "text-stone-500"
              }`}
            >
              {st.shortName || st.name}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export function StatTile({
  label,
  value,
  footnote,
  accent = "crimson",
  icon,
}: {
  label: string
  value: ReactNode
  footnote?: string
  accent?: "crimson" | "gold" | "emerald" | "stone"
  icon?: ReactNode
}) {
  const accentStrip = {
    crimson: "bg-red-600",
    gold: "bg-amber-600",
    emerald: "bg-emerald-600",
    stone: "bg-stone-700",
  }
  const iconBg = {
    crimson: "bg-red-50 text-red-700 ring-red-600/15",
    gold: "bg-amber-50 text-amber-800 ring-amber-600/20",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    stone: "bg-stone-100 text-stone-700 ring-stone-500/15",
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_6px_18px_-6px_rgba(28,25,23,0.05)] transition-all hover:border-stone-300">
      <div className={`absolute top-0 left-0 h-1 w-full ${accentStrip[accent]}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-bold uppercase tracking-wider text-stone-500">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-stone-950">
            {value}
          </p>
          {footnote ? (
            <p className="mt-1 text-xs font-medium text-stone-500 truncate">
              {footnote}
            </p>
          ) : null}
        </div>
        {icon ? (
          <div
            className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${iconBg[accent]}`}
          >
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function deriveInitials(name?: string, fallback = "PK"): string {
  if (!name) return fallback
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return fallback
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const AVATAR_TONES = [
  "bg-gradient-to-br from-stone-800 to-stone-950",
  "bg-gradient-to-br from-red-700 to-red-900",
  "bg-gradient-to-br from-emerald-700 to-teal-900",
  "bg-gradient-to-br from-amber-700 to-amber-900",
  "bg-gradient-to-br from-slate-700 to-slate-900",
  "bg-gradient-to-br from-rose-800 to-red-950",
]

function getAvatarTone(seed?: string): string {
  if (!seed) return AVATAR_TONES[0]
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

export function CandidateAvatar({
  name,
  avatar,
  photoUrl,
  className = "size-10 text-xs",
  rounded = "rounded-xl",
}: {
  name?: string
  avatar?: string
  photoUrl?: string
  className?: string
  rounded?: string
}) {
  const isImageAvatar = Boolean(
    avatar &&
      (avatar.startsWith("http://") ||
        avatar.startsWith("https://") ||
        avatar.startsWith("data:") ||
        avatar.startsWith("/")),
  )
  const resolvedPhoto = photoUrl || (isImageAvatar ? avatar : undefined)
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [resolvedPhoto])

  if (resolvedPhoto && !imgFailed) {
    return (
      <img
        src={resolvedPhoto}
        alt={name ?? avatar ?? "Kandidat"}
        loading="lazy"
        decoding="async"
        width={40}
        height={40}
        className={`${className} ${rounded} object-cover shrink-0 border border-stone-200/90 shadow-2xs`}
        onError={() => setImgFailed(true)}
      />
    )
  }

  const labelText =
    avatar && !isImageAvatar && avatar.length <= 4
      ? avatar
      : deriveInitials(name, "PK")
  const toneClass = getAvatarTone(name || labelText)

  return (
    <span
      className={`grid place-items-center font-display font-bold text-white shrink-0 shadow-2xs select-none ${toneClass} ${rounded} ${className}`}
    >
      {labelText}
    </span>
  )
}

export function UserAvatar({
  avatar,
  name,
  className = "size-8",
  rounded = "rounded-lg",
}: {
  avatar?: string
  name?: string
  className?: string
  rounded?: string
}) {
  const isUrl = Boolean(
    avatar &&
      (avatar.startsWith("http://") ||
        avatar.startsWith("https://") ||
        avatar.startsWith("data:") ||
        avatar.startsWith("/")),
  )
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [avatar])

  const initials = deriveInitials(name, "CA")

  if (isUrl && !imgFailed) {
    return (
      <img
        src={avatar}
        alt={name ?? "User"}
        loading="lazy"
        decoding="async"
        width={32}
        height={32}
        className={`${className} ${rounded} object-cover shrink-0 border border-white/15 shadow-xs`}
        onError={() => setImgFailed(true)}
      />
    )
  }

  const textVal = avatar && !isUrl && avatar.length <= 4 ? avatar : initials
  const toneClass = getAvatarTone(name || textVal)

  return (
    <span
      className={`grid ${className} ${rounded} shrink-0 place-items-center text-xs font-bold text-white shadow-xs select-none ${toneClass}`}
    >
      {textVal}
    </span>
  )
}
