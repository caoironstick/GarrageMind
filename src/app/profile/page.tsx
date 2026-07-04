'use client'

import { useState } from 'react'
import { Layout } from '@/components/Layout'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import { User, Mail, Calendar, Car, Settings, Edit, Save } from 'lucide-react'
import { getInitials } from '@/utils/helpers'

export default function ProfilePage() {
  const { user, signOut, updateProfile, enterGuestMode } = useAuth()
  const { stats } = useCollection(user?.id || null)

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')

  const handleSave = async () => {
    const { error } = await updateProfile({ name })
    if (!error) {
      setEditing(false)
    } else {
      alert('保存失败：' + error.message)
    }
  }

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">个人资料</h1>
          <p className="text-garage-300">管理您的账户信息</p>
        </div>

        <div className="card text-center mb-6">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-accent-gold to-accent-bronze flex items-center justify-center">
            <User className="w-12 h-12 text-garage-900" />
          </div>
          <h2 className="text-xl font-bold text-garage-100">
            {editing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field text-center"
              />
            ) : (
              user?.name || getInitials(user?.name)
            )}
          </h2>
          <p className="text-garage-300 mt-1">{user?.email}</p>
          
          <button
            onClick={editing ? handleSave : () => setEditing(true)}
            className="mt-4 btn-secondary"
          >
            {editing ? (
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                保存
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Edit className="w-4 h-4" />
                编辑资料
              </span>
            )}
          </button>
        </div>

        <div className="card mb-6">
          <h3 className="font-semibold text-garage-100 mb-4">收藏统计</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-garage-700/50 rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-accent-gold/10 flex items-center justify-center">
                <Car className="w-5 h-5 text-accent-gold" />
              </div>
              <div>
                <p className="text-sm text-garage-300">总收藏数</p>
                <p className="text-xl font-bold text-garage-100">{stats?.total_cars || 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-garage-700/50 rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <p className="text-sm text-garage-300">加入时间</p>
                <p className="text-lg font-semibold text-garage-100">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString('zh-CN') : '-'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-garage-100 mb-4">账户设置</h3>
          <div className="space-y-3">
            <a
              href="/settings"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-garage-700 transition-colors"
            >
              <Settings className="w-5 h-5 text-garage-400" />
              <span className="text-garage-200">设置</span>
            </a>
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 transition-colors text-red-400"
            >
              <Mail className="w-5 h-5" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  )
}
