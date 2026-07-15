import Image from 'next/image'
import { Eye, Edit, Trash2 } from 'lucide-react'
import { cn, formatPrice, getConditionLabel, getConditionColor } from '@/utils/helpers'
import type { CarModel } from '@/types'

interface CarCardProps {
  car: CarModel
  onView?: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
  showActions?: boolean
}

export function CarCard({ car, onView, onEdit, onDelete, showActions = true }: CarCardProps) {
  const images = car.images || []
  const primaryImage = images.find((img) => img.is_primary) || images[0]

  return (
    <div className="group relative card overflow-hidden hover:shadow-showcase transition-all duration-300">
      <div className="aspect-square bg-garage-700 relative overflow-hidden">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={`${car.brand} ${car.model}`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            priority={false}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-garage-400">
            <span className="text-4xl font-bold">{car.brand[0]}</span>
          </div>
        )}

        <div className="absolute top-2 right-2">
          <span className="badge badge-gold">{car.scale}</span>
        </div>

        <div className="absolute bottom-2 left-2">
          <span className={cn('badge', getConditionColor(car.condition))}>
            {getConditionLabel(car.condition)}
          </span>
        </div>

        {showActions && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button
              onClick={() => onView?.(car.id)}
              className="w-10 h-10 rounded-full bg-garage-700/80 flex items-center justify-center text-garage-100 hover:bg-accent-gold hover:text-garage-900 transition-colors"
            >
              <Eye className="w-5 h-5" />
            </button>
            <button
              onClick={() => onEdit?.(car.id)}
              className="w-10 h-10 rounded-full bg-garage-700/80 flex items-center justify-center text-garage-100 hover:bg-accent-blue hover:text-white transition-colors"
            >
              <Edit className="w-5 h-5" />
            </button>
            <button
              onClick={() => onDelete?.(car.id)}
              className="w-10 h-10 rounded-full bg-garage-700/80 flex items-center justify-center text-garage-100 hover:bg-red-500 hover:text-white transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-garage-100 mb-1 truncate">
          {car.brand} {car.model}
        </h3>
        <p className="text-sm text-garage-300 mb-2">{car.year} · {car.country}</p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-accent-gold">{formatPrice(car.purchase_price)}</span>
          {car.tags.length > 0 && (
            <div className="flex gap-1">
              {car.tags.slice(0, 2).map((tag) => (
                <span key={tag} className="badge bg-garage-600 text-garage-200">
                  {tag}
                </span>
              ))}
              {car.tags.length > 2 && (
                <span className="badge bg-garage-600 text-garage-300">+{car.tags.length - 2}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
