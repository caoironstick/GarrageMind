'use client'

import { useState, useEffect, type FormEvent } from 'react'
import Image from 'next/image'
import { ArrowLeft, Upload, Plus, X } from 'lucide-react'
import { Layout } from '@/components/Layout'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import { cn, generateId } from '@/utils/helpers'
import type { CarModel } from '@/types'

interface EditCarPageProps {
  params: { id: string }
}

export default function EditCarPage({ params }: EditCarPageProps) {
  const { user, signOut, enterGuestMode } = useAuth()
  const { fetchCarById, updateCar } = useCollection(user?.id || null)

  const [car, setCar] = useState<CarModel | null>(null)
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    scale: '1:64',
    color: '',
    manufacturer: '',
    country: '',
    condition: 'new' as CarModel['condition'],
    purchase_price: '',
    purchase_date: '',
    purchase_channel: '',
    tags: [] as string[],
    notes: '',
  })
  const [images, setImages] = useState<{ id: string; url: string; type: string; is_primary: boolean }[]>([])
  const [newTag, setNewTag] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadCar = async () => {
      const { data } = await fetchCarById(params.id)
      if (data) {
        setCar(data)
        setFormData({
          brand: data.brand,
          model: data.model,
          year: data.year,
          scale: data.scale,
          color: data.color,
          manufacturer: data.manufacturer,
          country: data.country,
          condition: data.condition,
          purchase_price: data.purchase_price?.toString() || '',
          purchase_date: data.purchase_date || '',
          purchase_channel: data.purchase_channel || '',
          tags: data.tags || [],
          notes: data.notes || '',
        })
        setImages(
          data.images.map((img: CarModel['images'][0]) => ({
            id: img.id,
            url: img.url,
            type: img.type,
            is_primary: img.is_primary,
          }))
        )
      }
    }
    loadCar()
  }, [params.id, fetchCarById])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const updatedData = {
      ...formData,
      year: Number(formData.year),
      purchase_price: formData.purchase_price ? Number(formData.purchase_price) : null,
      images: images.map((img) => ({
        id: img.id,
        url: img.url,
        type: img.type as CarModel['images'][0]['type'],
        is_primary: img.is_primary,
      })),
    }

    const { error } = await updateCar(params.id, updatedData)
    if (error) {
      alert('更新失败：' + error.message)
    } else {
      window.location.href = '/'
    }

    setLoading(false)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const newImage = {
          id: generateId(),
          url: event.target?.result as string,
          type: 'other',
          is_primary: images.length === 0,
        }
        setImages((prev) => [...prev, newImage])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (id: string) => {
    setImages((prev) => {
      const newImages = prev.filter((img) => img.id !== id)
      if (newImages.length > 0) {
        newImages[0].is_primary = true
      }
      return newImages
    })
  }

  const setPrimaryImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({ ...img, is_primary: img.id === id }))
    )
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, newTag.trim()] }))
      setNewTag('')
    }
  }

  const removeTag = (tag: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }))
  }

  const scales = ['1:64', '1:43', '1:32', '1:24', '1:18', '1:12']
  const conditions: { value: CarModel['condition']; label: string }[] = [
    { value: 'new', label: '全新' },
    { value: 'opened', label: '已开封' },
    { value: 'displayed', label: '展示中' },
    { value: 'stored', label: '存储中' },
  ]

  if (!car) {
    return (
      <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-accent-gold border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <a href="/" className="p-2 rounded-lg hover:bg-garage-700 text-garage-200">
            <ArrowLeft className="w-6 h-6" />
          </a>
          <div>
            <h1 className="text-2xl font-bold text-garage-100">编辑车模</h1>
            <p className="text-garage-300">{car.brand} {car.model}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">图片上传</h3>
            
            <div className="grid grid-cols-4 gap-3 mb-4">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-square rounded-lg overflow-hidden bg-garage-700 group"
                >
                  <Image src={img.url} alt="车模图片" fill className="object-cover" priority={false} />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(img.id)}
                      className={cn(
                        'p-1 rounded bg-garage-700',
                        img.is_primary ? 'bg-accent-gold' : ''
                      )}
                    >
                      <Plus className="w-4 h-4 text-white" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="p-1 rounded bg-red-500"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                  {img.is_primary && (
                    <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-accent-gold" />
                  )}
                </div>
              ))}

              <label className="flex flex-col items-center justify-center gap-2 aspect-square rounded-lg border-2 border-dashed border-garage-600 hover:border-accent-gold transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-garage-400" />
                <span className="text-sm text-garage-400">添加图片</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">基本信息</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">品牌 *</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className="input-field w-full"
                  placeholder="如：Toyota"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">车型 *</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="input-field w-full"
                  placeholder="如：Supra"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">年份 *</label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                  className="input-field w-full"
                  min="1900"
                  max={new Date().getFullYear()}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">比例 *</label>
                <select
                  value={formData.scale}
                  onChange={(e) => setFormData({ ...formData, scale: e.target.value })}
                  className="input-field w-full"
                  required
                >
                  {scales.map((scale) => (
                    <option key={scale} value={scale}>{scale}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">颜色</label>
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="input-field w-full"
                  placeholder="如：红色"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">制造商</label>
                <input
                  type="text"
                  value={formData.manufacturer}
                  onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                  className="input-field w-full"
                  placeholder="如：Hot Wheels"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">原产国</label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="input-field w-full"
                  placeholder="如：日本"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">状态 *</label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value as CarModel['condition'] })}
                  className="input-field w-full"
                  required
                >
                  {conditions.map((cond) => (
                    <option key={cond.value} value={cond.value}>{cond.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">购买信息</h3>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">购买价格</label>
                <input
                  type="number"
                  value={formData.purchase_price}
                  onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                  className="input-field w-full"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">购买日期</label>
                <input
                  type="date"
                  value={formData.purchase_date}
                  onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-garage-200 mb-2">购买渠道</label>
                <input
                  type="text"
                  value={formData.purchase_channel}
                  onChange={(e) => setFormData({ ...formData, purchase_channel: e.target.value })}
                  className="input-field w-full"
                  placeholder="如：淘宝"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">标签</h3>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="badge badge-gold flex items-center gap-1"
                >
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-garage-900">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="input-field flex-1"
                placeholder="添加标签..."
              />
              <button type="button" onClick={addTag} className="btn-secondary">
                添加
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">备注</h3>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input-field w-full h-32 resize-none"
              placeholder="添加备注信息..."
            />
          </div>

          <div className="flex gap-4">
            <a href="/" className="flex-1 btn-secondary">
              取消
            </a>
            <button type="submit" disabled={loading} className="flex-1 btn-primary">
              {loading ? '保存中...' : '保存修改'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
