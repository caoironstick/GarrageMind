import Image from 'next/image'
import { X, Edit, Trash2, Camera, Tag, Calendar, DollarSign, MapPin, Info, BookOpen, TrendingUp, Palette } from 'lucide-react'
import { cn, formatPrice, formatDate, getConditionLabel, getConditionColor } from '@/utils/helpers'
import type { CarModel } from '@/types'

interface CarDetailProps {
  car: CarModel
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}

export function CarDetail({ car, onClose, onEdit, onDelete }: CarDetailProps) {
  const primaryImage = car.images.find((img) => img.is_primary) || car.images[0]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-garage-800 rounded-2xl shadow-2xl border border-garage-700">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-garage-700/80 flex items-center justify-center text-garage-200 hover:bg-garage-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          <div className="relative aspect-square bg-garage-900">
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={`${car.brand} ${car.model}`}
                fill
                className="object-cover"
                priority={false}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-garage-700 flex items-center justify-center">
                  <Camera className="w-12 h-12 text-garage-400" />
                </div>
              </div>
            )}
            <div className="absolute bottom-4 left-4 flex gap-2">
              <span className="badge badge-gold">{car.scale}</span>
              <span className={cn('badge', getConditionColor(car.condition))}>
                {getConditionLabel(car.condition)}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-garage-100">
                  {car.brand} {car.model}
                </h2>
                <p className="text-garage-300 mt-1">{car.year} · {car.manufacturer}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onEdit}
                  className="p-2 rounded-lg bg-garage-700 text-garage-200 hover:bg-accent-blue/20 hover:text-accent-blue transition-colors"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button
                  onClick={onDelete}
                  className="p-2 rounded-lg bg-garage-700 text-garage-200 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-accent-blue" />
                <span className="text-garage-200">{car.country}</span>
              </div>

              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-accent-green" />
                <span className="text-garage-200">购买价格: {formatPrice(car.purchase_price)}</span>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-accent-bronze" />
                <span className="text-garage-200">购买日期: {formatDate(car.purchase_date)}</span>
              </div>

              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-accent-silver" />
                <span className="text-garage-200">购买渠道: {car.purchase_channel || '-'}</span>
              </div>

              {car.tags.length > 0 && (
                <div className="flex items-center gap-3">
                  <Tag className="w-5 h-5 text-accent-gold" />
                  <div className="flex flex-wrap gap-2">
                    {car.tags.map((tag) => (
                      <span key={tag} className="badge badge-gold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {car.notes && (
                <div className="pt-4 border-t border-garage-700">
                  <h3 className="font-semibold text-garage-100 mb-2">备注</h3>
                  <p className="text-garage-300 text-sm">{car.notes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-garage-700">
                <h3 className="font-semibold text-garage-100 mb-3">AI功能</h3>
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={`/ai-test?carId=${car.id}&action=encyclopedia`}
                    className="flex flex-col items-center gap-2 p-3 rounded-lg bg-garage-700/50 hover:bg-garage-700 transition-colors"
                  >
                    <BookOpen className="w-5 h-5 text-accent-blue" />
                    <span className="text-xs text-garage-200">真车百科</span>
                  </a>
                  <a
                    href={`/ai-test?carId=${car.id}&action=valuation`}
                    className="flex flex-col items-center gap-2 p-3 rounded-lg bg-garage-700/50 hover:bg-garage-700 transition-colors"
                  >
                    <TrendingUp className="w-5 h-5 text-accent-green" />
                    <span className="text-xs text-garage-200">价值评估</span>
                  </a>
                  <a
                    href={`/ai-test?carId=${car.id}&action=design`}
                    className="flex flex-col items-center gap-2 p-3 rounded-lg bg-garage-700/50 hover:bg-garage-700 transition-colors"
                  >
                    <Palette className="w-5 h-5 text-accent-bronze" />
                    <span className="text-xs text-garage-200">改装设计</span>
                  </a>
                </div>
              </div>
            </div>

            {car.images.length > 1 && (
              <div className="mt-6">
                <h3 className="font-semibold text-garage-100 mb-3">更多图片</h3>
                <div className="grid grid-cols-3 gap-2">
                  {car.images.map((img) => (
                    <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden">
                      <Image
                        src={img.url}
                        alt={`${car.brand} ${car.model} ${img.type}`}
                        fill
                        className="object-cover cursor-pointer hover:opacity-80 transition-opacity"
                        priority={false}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
