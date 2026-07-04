'use client'

import { useEffect } from 'react'
import { Layout } from '@/components/Layout'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import { formatPrice, cn } from '@/utils/helpers'
import { Car, TrendingUp, PieChart, Calendar, DollarSign, Award } from 'lucide-react'

export default function DashboardPage() {
  const { user, signOut, enterGuestMode } = useAuth()
  const { stats, fetchStats } = useCollection(user?.id || null)

  useEffect(() => {
    if (user?.id) {
      fetchStats()
    }
  }, [user?.id, fetchStats])

  const statCards = [
    {
      label: '总收藏数',
      value: stats?.total_cars || 0,
      icon: Car,
      color: 'text-accent-gold',
      bgColor: 'bg-accent-gold/10',
    },
    {
      label: '总价值',
      value: formatPrice(stats?.total_value || 0),
      icon: DollarSign,
      color: 'text-accent-green',
      bgColor: 'bg-accent-green/10',
    },
    {
      label: '品牌数量',
      value: stats ? Object.keys(stats.brand_distribution).length : 0,
      icon: Award,
      color: 'text-accent-blue',
      bgColor: 'bg-accent-blue/10',
    },
    {
      label: '月度增长',
      value: '+0',
      icon: TrendingUp,
      color: 'text-accent-bronze',
      bgColor: 'bg-accent-bronze/10',
    },
  ]

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">数据分析</h1>
          <p className="text-garage-300">
            {user?.name || '游客'}的收藏统计概览
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div key={card.label} className="card">
              <div className="flex items-center justify-between">
                <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', card.bgColor)}>
                  <card.icon className={cn('w-6 h-6', card.color)} />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-garage-300 text-sm">{card.label}</p>
                <p className={cn('text-2xl font-bold mt-1', card.color)}>{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="w-5 h-5 text-accent-gold" />
              <h3 className="font-semibold text-garage-100">品牌分布</h3>
            </div>
            
            {stats && Object.keys(stats.brand_distribution).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(stats.brand_distribution)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([brand, count]) => {
                    const percentage = (count / stats.total_cars) * 100
                    return (
                      <div key={brand}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-garage-200">{brand}</span>
                          <span className="text-garage-300 text-sm">{count} ({percentage.toFixed(1)}%)</span>
                        </div>
                        <div className="h-2 bg-garage-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-accent-gold to-accent-bronze rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            ) : (
              <div className="text-center py-8 text-garage-400">
                暂无品牌数据
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-accent-blue" />
              <h3 className="font-semibold text-garage-100">状态分布</h3>
            </div>
            
            {stats && Object.keys(stats.condition_distribution).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(stats.condition_distribution).map(([condition, count]) => {
                  const percentage = (count / stats.total_cars) * 100
                  const conditionLabels: Record<string, string> = {
                    new: '全新',
                    opened: '已开封',
                    displayed: '展示中',
                    stored: '存储中',
                  }
                  return (
                    <div key={condition}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-garage-200">{conditionLabels[condition] || condition}</span>
                        <span className="text-garage-300 text-sm">{count} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <div className="h-2 bg-garage-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-accent-blue to-accent-green rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-garage-400">
                暂无状态数据
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-accent-green" />
            <h3 className="font-semibold text-garage-100">收藏增长趋势</h3>
          </div>
          
          <div className="flex items-end justify-between h-48 gap-2">
            {stats?.growth_trend.map((item) => (
              <div key={item.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center">
                  <div
                    className="w-full bg-gradient-to-t from-accent-gold/50 to-accent-gold rounded-t-lg transition-all duration-500"
                    style={{
                      height: `${Math.max((item.count / (stats.total_cars || 1)) * 100, 5)}%`,
                      minHeight: '20px',
                    }}
                  />
                </div>
                <span className="text-xs text-garage-400">{item.month.split('-')[1]}月</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
