'use client'

import { useState } from 'react'
import { Layout } from '@/components/Layout'
import { useAuth } from '@/hooks/useAuth'
import { ArrowLeft, Moon, Sun, Bell, Shield, Palette } from 'lucide-react'
import { cn } from '@/utils/helpers'

interface SettingItemProps {
  icon: React.ElementType
  label: string
  description: string
  rightContent?: React.ReactNode
  onClick?: () => void
}

function SettingItem({ icon: Icon, label, description, rightContent, onClick }: SettingItemProps) {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-4 p-4 rounded-lg hover:bg-garage-700/50 transition-colors cursor-pointer"
    >
      <div className="w-12 h-12 rounded-lg bg-garage-700 flex items-center justify-center">
        <Icon className="w-6 h-6 text-accent-gold" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-garage-100">{label}</h4>
        <p className="text-sm text-garage-400">{description}</p>
      </div>
      {rightContent}
    </div>
  )
}

interface ToggleProps {
  enabled: boolean
  onChange: (enabled: boolean) => void
}

function Toggle({ enabled, onChange }: ToggleProps) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative w-12 h-6 rounded-full transition-colors duration-200',
        enabled ? 'bg-accent-gold' : 'bg-garage-600'
      )}
    >
      <div
        className={cn(
          'absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200',
          enabled ? 'left-7' : 'left-1'
        )}
      />
    </button>
  )
}

export default function SettingsPage() {
  const { user, signOut, enterGuestMode } = useAuth()
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [notifications, setNotifications] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <a href="/profile" className="p-2 rounded-lg hover:bg-garage-700 text-garage-200">
            <ArrowLeft className="w-6 h-6" />
          </a>
          <div>
            <h1 className="text-2xl font-bold text-garage-100">设置</h1>
            <p className="text-garage-300">管理您的账户偏好</p>
          </div>
        </div>

        <div className="card mb-6">
          <h3 className="font-semibold text-garage-100 mb-4">外观</h3>
          <SettingItem
            icon={theme === 'dark' ? Moon : Sun}
            label="主题模式"
            description={theme === 'dark' ? '深色模式' : '浅色模式'}
            rightContent={
              <div className="flex gap-2">
                <button
                  onClick={() => setTheme('dark')}
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center transition-colors',
                    theme === 'dark' ? 'bg-accent-gold text-garage-900' : 'bg-garage-700 text-garage-300'
                  )}
                >
                  <Moon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center transition-colors',
                    theme === 'light' ? 'bg-accent-gold text-garage-900' : 'bg-garage-700 text-garage-300'
                  )}
                >
                  <Sun className="w-5 h-5" />
                </button>
              </div>
            }
          />
          <SettingItem
            icon={Palette}
            label="强调色"
            description="当前使用金色主题"
            rightContent={
              <div className="flex gap-2">
                {['#d4af37', '#4a90d9', '#4ade80', '#f472b6'].map((color) => (
                  <button
                    key={color}
                    className="w-8 h-8 rounded-full border-2 border-garage-600 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color, borderColor: '#d4af37' === color ? '#fff' : undefined }}
                  />
                ))}
              </div>
            }
          />
        </div>

        <div className="card mb-6">
          <h3 className="font-semibold text-garage-100 mb-4">通知</h3>
          <SettingItem
            icon={Bell}
            label="推送通知"
            description="接收收藏更新和推荐消息"
            rightContent={<Toggle enabled={notifications} onChange={setNotifications} />}
          />
          <SettingItem
            icon={Bell}
            label="声音提示"
            description="操作成功和重要事件的声音"
            rightContent={<Toggle enabled={soundEnabled} onChange={setSoundEnabled} />}
          />
        </div>

        <div className="card mb-6">
          <h3 className="font-semibold text-garage-100 mb-4">隐私与安全</h3>
          <SettingItem
            icon={Shield}
            label="双重认证"
            description="增强账户安全性"
            rightContent={<span className="text-accent-green text-sm">已启用</span>}
          />
          <SettingItem
            icon={Shield}
            label="数据导出"
            description="导出您的收藏数据"
            rightContent={<span className="text-garage-400">CSV / JSON</span>}
          />
        </div>

        <div className="card">
          <h3 className="font-semibold text-garage-100 mb-4">关于</h3>
          <div className="p-4">
            <p className="text-garage-300 text-sm mb-2">GarageMind 版本 1.0.0</p>
            <p className="text-garage-400 text-xs">
              专为 1:64 车模收藏玩家打造的 AI 智能管理应用
            </p>
          </div>
        </div>
      </div>
    </Layout>
  )
}
