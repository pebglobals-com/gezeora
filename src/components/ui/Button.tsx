import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEventHandler,
  ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'dark'
  | 'ember'
  | 'white'
  | 'outlineLight'
  | 'wine'
  | 'ivory'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-royal-600 text-white shadow-[0_10px_30px_-12px_rgba(10,63,191,0.6)] hover:bg-royal-700 hover:shadow-[0_16px_36px_-12px_rgba(10,63,191,0.7)]',
  secondary:
    'border border-ink/10 bg-white text-ink shadow-soft hover:border-royal-600/25 hover:text-royal-700',
  ghost: 'text-ink/70 hover:bg-ink/[0.05] hover:text-ink',
  dark: 'bg-ink text-white hover:bg-ink-800',
  ember:
    'bg-gradient-to-r from-flame to-[#B81B08] text-white shadow-[0_10px_30px_-12px_rgba(229,38,15,0.55)] hover:brightness-110',
  white: 'bg-white text-royal-800 shadow-soft hover:bg-royal-50',
  outlineLight: 'border border-white/25 text-white hover:border-white/50 hover:bg-white/10',
  wine:
    'bg-wine text-ivory shadow-[0_10px_30px_-12px_rgba(94,18,36,0.55)] hover:bg-wine-800 hover:shadow-[0_16px_36px_-12px_rgba(94,18,36,0.6)]',
  ivory: 'border border-gold/40 bg-ivory text-wine shadow-soft hover:bg-white',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 text-sm',
  md: 'h-12 px-6 text-[15px]',
  lg: 'h-14 px-7 text-base',
}

export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cn(base, variants[variant], sizes[size], className)
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  return <button className={buttonStyles(variant, size, className)} {...props} />
}

interface ButtonLinkProps {
  to: string
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children: ReactNode
  onClick?: MouseEventHandler<HTMLAnchorElement>
  state?: unknown
  'aria-label'?: string
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link to={to} className={buttonStyles(variant, size, className)} {...rest}>
      {children}
    </Link>
  )
}

interface ButtonAnchorProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function ButtonAnchor({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonAnchorProps) {
  return <a className={buttonStyles(variant, size, className)} {...props} />
}
