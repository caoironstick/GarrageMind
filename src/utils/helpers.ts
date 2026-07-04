import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number | null): string {
  if (!price) return '-'
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price)
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

export function getConditionLabel(condition: string): string {
  const labels: Record<string, string> = {
    new: '全新',
    opened: '已开封',
    displayed: '展示中',
    stored: '存储中',
  }
  return labels[condition] || condition
}

export function getConditionColor(condition: string): string {
  const colors: Record<string, string> = {
    new: 'bg-accent-gold/20 text-accent-gold',
    opened: 'bg-accent-blue/20 text-accent-blue',
    displayed: 'bg-accent-green/20 text-accent-green',
    stored: 'bg-garage-500/50 text-garage-200',
  }
  return colors[condition] || 'bg-garage-500/50 text-garage-200'
}

export function getScaleLabel(scale: string): string {
  const scales: Record<string, string> = {
    '1:64': '1:64',
    '1:43': '1:43',
    '1:32': '1:32',
    '1:24': '1:24',
    '1:18': '1:18',
    '1:12': '1:12',
  }
  return scales[scale] || scale
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>
  return ((...args: unknown[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }) as T
}

export function throttle<T extends (...args: unknown[]) => void>(fn: T, limit: number): T {
  let inThrottle: boolean
  return ((...args: unknown[]) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }) as T
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return 'U'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
