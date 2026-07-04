'use client'

import { useEffect, useState } from 'react'
import { Layout } from '@/components/Layout'
import { CarGallery } from '@/components/CarGallery'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import { Search, Filter } from 'lucide-react'
import { cn } from '@/utils/helpers'
import type { CarModel } from '@/types'

export default function SearchPage() {
  const { user, signOut, enterGuestMode } = useAuth()
  const { cars, loading, fetchCars } = useCollection(user?.id || null)

  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    brand: '',
    model: '',
    scale: '',
    condition: '',
    country: '',
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    if (user?.id) {
      fetchCars({
        brand: filters.brand || undefined,
        model: filters.model || undefined,
        scale: filters.scale || undefined,
        condition: filters.condition || undefined,
        country: filters.country || undefined,
      })
    }
  }, [user?.id, fetchCars, filters])

  const brands = [...new Set(cars.map((car) => car.brand))]
  const scales = [...new Set(cars.map((car) => car.scale))]
  const conditions: { value: CarModel['condition']; label: string }[] = [
    { value: 'new', label: '全新' },
    { value: 'opened', label: '已开封' },
    { value: 'displayed', label: '展示中' },
    { value: 'stored', label: '存储中' },
  ]
  const countries = [...new Set(cars.map((car) => car.country))]

  const filteredCars = cars.filter(
    (car) =>
      car.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.year.toString().includes(searchQuery) ||
      car.color.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const clearFilters = () => {
    setFilters({ brand: '', model: '', scale: '', condition: '', country: '' })
  }

  const hasActiveFilters = Object.values(filters).some((v) => v)

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">搜索收藏</h1>
          <p className="text-garage-300">查找您的车模收藏</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-garage-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索品牌、车型、年份、颜色..."
              className="input-field w-full pl-10"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
              showFilters || hasActiveFilters
                ? 'border-accent-gold bg-accent-gold/10 text-accent-gold'
                : 'border-garage-600 text-garage-300 hover:border-accent-gold'
            )}
          >
            <Filter className="w-5 h-5" />
            <span>筛选</span>
            {hasActiveFilters && (
              <span className="ml-1 text-xs">{Object.values(filters).filter(Boolean).length}</span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-garage-100">筛选条件</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-sm text-garage-400 hover:text-garage-200">
                  清除筛选
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-garage-300 mb-2">品牌</label>
                <select
                  value={filters.brand}
                  onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">全部品牌</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-300 mb-2">比例</label>
                <select
                  value={filters.scale}
                  onChange={(e) => setFilters({ ...filters, scale: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">全部比例</option>
                  {scales.map((scale) => (
                    <option key={scale} value={scale}>{scale}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-300 mb-2">状态</label>
                <select
                  value={filters.condition}
                  onChange={(e) => setFilters({ ...filters, condition: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">全部状态</option>
                  {conditions.map((cond) => (
                    <option key={cond.value} value={cond.value}>{cond.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-300 mb-2">原产国</label>
                <select
                  value={filters.country}
                  onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                  className="input-field w-full"
                >
                  <option value="">全部国家</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        <CarGallery
          cars={filteredCars}
          loading={loading}
        />
      </div>
    </Layout>
  )
}
