import { useState, type FormEvent } from 'react'
import { Mail, Lock, User, Globe, Apple, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utils/helpers'

interface AuthFormProps {
  mode: 'login' | 'register'
  onSubmit: (email: string, password: string, name?: string) => Promise<{ error: Error | null }>
  onSignInWithGoogle: () => void
  onSignInWithApple: () => void
  onForgotPassword: () => void
  onSwitchMode: () => void
}

export function AuthForm({ mode, onSubmit, onSignInWithGoogle, onSignInWithApple, onForgotPassword, onSwitchMode }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await onSubmit(email, password, mode === 'register' ? name : undefined)
    if (result.error) {
      setError(result.error.message)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-garage-900">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-accent-gold to-accent-bronze flex items-center justify-center">
            <User className="w-8 h-8 text-garage-900" />
          </div>
          <h1 className="text-2xl font-bold text-gradient mb-2">
            {mode === 'login' ? '欢迎回来' : '创建账户'}
          </h1>
          <p className="text-garage-300">
            {mode === 'login' ? '登录您的 GarageMind 账户' : '开始您的车模收藏之旅'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-garage-200 mb-2">
                昵称
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-garage-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field w-full pl-10"
                  placeholder="请输入昵称"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-garage-200 mb-2">
              邮箱
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-garage-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field w-full pl-10"
                placeholder="请输入邮箱"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-garage-200 mb-2">
              密码
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-garage-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field w-full pl-10 pr-10"
                placeholder="请输入密码"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-garage-400 hover:text-garage-200"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {mode === 'login' && (
              <button
                type="button"
                onClick={onForgotPassword}
                className="mt-2 text-sm text-accent-gold hover:text-accent-gold/80"
              >
                忘记密码？
              </button>
            )}
          </div>

          {error && (
            <div className="text-red-400 text-sm text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={cn(
              'btn-primary w-full py-3 text-lg',
              loading && 'opacity-50 cursor-not-allowed'
            )}
          >
            {loading ? '加载中...' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-garage-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-garage-900 text-garage-400">或</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={onSignInWithGoogle}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-garage-600 hover:bg-garage-800 transition-colors text-garage-200"
            >
              <Globe className="w-5 h-5" />
              <span>Google</span>
            </button>
            <button
              onClick={onSignInWithApple}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-garage-600 hover:bg-garage-800 transition-colors text-garage-200"
            >
              <Apple className="w-5 h-5" />
              <span>Apple</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-garage-400">
          {mode === 'login' ? '还没有账户？' : '已有账户？'}
          <button onClick={onSwitchMode} className="ml-1 text-accent-gold hover:text-accent-gold/80">
            {mode === 'login' ? '注册' : '登录'}
          </button>
        </p>
      </div>
    </div>
  )
}
