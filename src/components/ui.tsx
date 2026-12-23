import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react"
import { LoaderCircle } from "lucide-react"

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  loading,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: "primary" | "secondary" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  loading?: boolean
}) {
  const variants = {
    primary:
      "bg-red-600 text-white hover:bg-red-700 active:scale-[0.98] shadow-sm shadow-red-900/15 hover:shadow-md hover:shadow-red-900/20",
    secondary:
      "border border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 active:scale-[0.98] shadow-2xs",
    ghost:
      "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 active:scale-[0.98]",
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
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <LoaderCircle className="size-3.5 sm:size-4 animate-spin" /> : null}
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
      className={`min-h-11 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm font-normal text-slate-900 shadow-2xs outline-none transition-all duration-150 placeholder:text-slate-400 hover:border-slate-300 focus:border-red-500 focus:ring-4 focus:ring-red-100/80 ${className}`}
      {...props}
    />
  )

  if (!label && !hint) {
    return inputEl
  }

  return (
    <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
      {label ? <span>{label}</span> : null}
      {inputEl}
      {hint ? (
        <span className="text-xs font-normal text-slate-500">{hint}</span>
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
    success: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    warning: "bg-amber-50 text-amber-800 ring-amber-600/20",
    danger: "bg-red-50 text-red-700 ring-red-600/20",
    info: "bg-blue-50 text-blue-700 ring-blue-600/20",
    neutral: "bg-slate-100/90 text-slate-600 ring-slate-500/15",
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
      className={`min-w-0 max-w-full rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_12px_rgba(15,23,42,0.03)] ${
        onClick
          ? "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-[0_6px_20px_rgba(15,23,42,0.08)] active:translate-y-0"
          : ""
      } ${className}`}
    >
      {children}
    </section>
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
  "bg-gradient-to-br from-slate-800 to-slate-950",
  "bg-gradient-to-br from-red-700 to-red-900",
  "bg-gradient-to-br from-emerald-700 to-teal-900",
  "bg-gradient-to-br from-blue-700 to-indigo-900",
  "bg-gradient-to-br from-amber-700 to-orange-900",
  "bg-gradient-to-br from-slate-700 to-zinc-900",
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
        className={`${className} ${rounded} object-cover shrink-0 border border-slate-200/80 shadow-2xs`}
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
        className={`${className} ${rounded} object-cover shrink-0 border border-white/10 shadow-xs`}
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

