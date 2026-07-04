import { useState } from 'react'
import { Grid3X3, List, Filter, Search } from 'lucide-react'
import { CarCard } from './CarCard'
import type { CarModel } from '@/types'

interface CarGalleryProps {
  cars: CarModel[]
  loading?: boolean
  onView?: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}

export function CarGallery({ cars, loading, onView, onEdit, onDelete }: CarGalleryProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredCars = cars.filter(
    (car) =>
      car.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.year.toString().includes(searchQuery)
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-12 h-12 border-4 border-accent-gold border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (filteredCars.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-garage-800 flex items-center justify-center">
          <Grid3X3 className="w-10 h-10 text-garage-400" />
        </div>
        <h3 className="text-xl font-semibold text-garage-200 mb-2">暂无收藏</h3>
        <p className="text-garage-400">开始添加您的第一辆车模吧！</p>
        <a href="/add-car" className="inline-block mt-4 btn-primary">
          添加车模
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-garage-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索品牌、车型..."
            className="input-field w-full pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg border border-garage-600 text-garage-300 hover:bg-garage-700">
            <Filter className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg border transition-colors ${viewMode === 'grid' ? 'border-accent-gold bg-accent-gold/10 text-accent-gold' : 'border-garage-600 text-garage-300 hover:bg-garage-700'}`}
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg border transition-colors ${viewMode === 'list' ? 'border-accent-gold bg-accent-gold/10 text-accent-gold' : 'border-garage-600 text-garage-300 hover:bg-garage-700'}`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-garage-300">
          共 <span className="text-accent-gold font-semibold">{filteredCars.length}</span> 辆车模
        </p>
      </div>

      <div
        className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}
      >
        {filteredCars.map((car) => (
          <CarCard
            key={car.id}
            car={car}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            showActions={viewMode === 'grid'}
          />
        ))}
      </div>
    </div>
  )
}
