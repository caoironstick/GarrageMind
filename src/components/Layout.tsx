import { useState } from 'react'
import { Menu, X, Home, User as UserIcon, Search, Plus, BarChart3, Settings, LogOut, Bot } from 'lucide-react'
import { cn, getInitials } from '@/utils/helpers'
import type { User } from '@/types'

interface LayoutProps {
  children: React.ReactNode
  user: User | null
  onSignOut: () => void
  onEnterGuestMode?: () => void
}

export function Layout({ children, user, onSignOut, onEnterGuestMode }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = [
    { label: '车库', href: '/', icon: Home },
    { label: '统计', href: '/dashboard', icon: BarChart3 },
    { label: '添加', href: '/add-car', icon: Plus },
    { label: '搜索', href: '/search', icon: Search },
    { label: 'AI助手', href: '/ai-test', icon: Bot },
  ]

  return (
    <div className="min-h-screen bg-garage-900">
      <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-garage-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-gold to-accent-bronze flex items-center justify-center">
                <Home className="w-6 h-6 text-garage-900" />
              </div>
              <h1 className="text-xl font-bold text-gradient">GarageMind</h1>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200',
                    'text-garage-200 hover:text-accent-gold hover:bg-garage-700'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="font-medium">{item.label}</span>
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-4">
              {user ? (
                <div className="relative group">
                  <button className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-garage-700 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-garage-600 flex items-center justify-center text-accent-gold font-semibold">
                      {getInitials(user.name)}
                    </div>
                    <span className="hidden sm:block font-medium text-garage-100">
                      {user.name || user.email}
                    </span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-garage-800 rounded-lg shadow-lg border border-garage-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="p-3 border-b border-garage-700">
                      <p className="text-sm font-medium text-garage-100">
                        {user.name || user.email}
                      </p>
                      <p className="text-xs text-garage-300">{user.email}</p>
                    </div>
                    <a
                      href="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-garage-200 hover:bg-garage-700"
                    >
                      <UserIcon className="w-4 h-4" />
                      <span>个人资料</span>
                    </a>
                    <a
                      href="/settings"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-garage-200 hover:bg-garage-700"
                    >
                      <Settings className="w-4 h-4" />
                      <span>设置</span>
                    </a>
                    <button
                      onClick={onSignOut}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-garage-700"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>退出登录</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={onEnterGuestMode}
                    className="btn-outline text-sm"
                  >
                    游客模式
                  </button>
                  <a href="/login" className="btn-primary text-sm">
                    登录
                  </a>
                </div>
              )}

              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-garage-700 text-garage-200"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 glass-effect border-r border-garage-700 transform transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                'text-garage-200 hover:text-accent-gold hover:bg-garage-700'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      <div className={cn('pt-16 md:pl-64 transition-all duration-300')}>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
