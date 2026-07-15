'use client'

import { useState, type FormEvent } from 'react'
import Image from 'next/image'
import { ArrowLeft, Upload, Plus, X, Sparkles, Loader2, CheckCircle } from 'lucide-react'
import { Layout } from '@/components/Layout'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import { aiClient, promptTemplates } from '@/lib/ai'
import { cn, generateId } from '@/utils/helpers'
import type { CarModel } from '@/types'

export default function AddCarPage() {
  const { user, signOut, enterGuestMode } = useAuth()
  const { addCar } = useCollection(user?.id || null)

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
  const [showRecognition, setShowRecognition] = useState(false)
  const [recognizing, setRecognizing] = useState(false)
  const [recognitionResult, setRecognitionResult] = useState<Record<string, unknown> | null>(null)
  const [recognitionError, setRecognitionError] = useState('')

  const handleAIAnalysis = async () => {
    const primaryImage = images.find((img) => img.is_primary) || images[0]
    if (!primaryImage) {
      setRecognitionError('请先上传车模图片')
      return
    }

    setRecognizing(true)
    setRecognitionError('')
    setRecognitionResult(null)

    try {
      console.log('Starting AI analysis with image:', primaryImage.url.substring(0, 100) + '...')
      
      const response = await aiClient.analyzeImage(primaryImage.url, promptTemplates.identification)
      console.log('AI analysis response:', response)
      
      setRecognitionResult(response)

      if (response && typeof response === 'object' && !('raw' in response)) {
        const result = response as Record<string, unknown>
        
        const newFormData: typeof formData = {
          ...formData,
          brand: typeof result.brand === 'string' && result.brand.trim() ? result.brand.trim() : formData.brand,
          model: typeof result.model === 'string' && result.model.trim() ? result.model.trim() : formData.model,
          year: typeof result.year === 'number' && result.year > 1900 && result.year <= new Date().getFullYear() ? result.year : formData.year,
          scale: typeof result.scale === 'string' && result.scale.trim() ? result.scale.trim() : formData.scale,
          color: typeof result.color === 'string' && result.color.trim() ? result.color.trim() : formData.color,
          manufacturer: typeof result.manufacturer === 'string' && result.manufacturer.trim() ? result.manufacturer.trim() : formData.manufacturer,
        }

        console.log('Updating form data:', newFormData)
        setFormData(newFormData)
      } else if (response && typeof response === 'object' && 'raw' in response) {
        setRecognitionError('AI返回格式异常，请手动填写')
        console.warn('AI response format issue:', response)
      }
    } catch (err) {
      setRecognitionError('识别失败：' + (err as Error).message)
      console.error('AI识别错误:', err)
    } finally {
      setRecognizing(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const carData = {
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

    const { error } = await addCar(carData)
    if (error) {
      alert('添加失败：' + error.message)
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

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <a href="/" className="p-2 rounded-lg hover:bg-garage-700 text-garage-200">
            <ArrowLeft className="w-6 h-6" />
          </a>
          <div>
            <h1 className="text-2xl font-bold text-garage-100">添加车模</h1>
            <p className="text-garage-300">录入您的新车模收藏</p>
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

            <button
              type="button"
              onClick={() => setShowRecognition(!showRecognition)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors',
                showRecognition
                  ? 'border-accent-gold bg-accent-gold/10 text-accent-gold'
                  : 'border-garage-600 text-garage-300 hover:border-accent-gold hover:text-accent-gold'
              )}
            >
              <Sparkles className="w-4 h-4" />
              <span>AI 智能识别</span>
            </button>

            {showRecognition && (
              <div className="mt-4 p-4 bg-garage-700/50 rounded-lg space-y-4">
                <p className="text-sm text-garage-300">
                  上传清晰的车模图片，AI 将自动识别品牌、车型、年份等信息。
                </p>
                
                <button
                  onClick={handleAIAnalysis}
                  disabled={recognizing || images.length === 0}
                  className={cn(
                    'w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors',
                    recognizing || images.length === 0
                      ? 'bg-garage-600 text-garage-400 cursor-not-allowed'
                      : 'bg-accent-gold text-garage-900 hover:bg-accent-bronze'
                  )}
                >
                  {recognizing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      AI识别中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      开始AI识别
                    </>
                  )}
                </button>

                {recognitionError && (
                  <div className="p-3 bg-red-900/20 rounded-lg text-red-300 text-sm">
                    {recognitionError}
                  </div>
                )}

                {recognitionResult && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-green-400">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">识别完成</span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {(recognitionResult as Record<string, string>).brand && (
                        <div className="bg-garage-600/50 rounded-lg p-3">
                          <p className="text-garage-400 text-xs">品牌</p>
                          <p className="text-garage-100 font-medium text-sm">{(recognitionResult as Record<string, string>).brand}</p>
                        </div>
                      )}
                      {(recognitionResult as Record<string, string>).model && (
                        <div className="bg-garage-600/50 rounded-lg p-3">
                          <p className="text-garage-400 text-xs">车型</p>
                          <p className="text-garage-100 font-medium text-sm">{(recognitionResult as Record<string, string>).model}</p>
                        </div>
                      )}
                      {(recognitionResult as Record<string, number>).year && (
                        <div className="bg-garage-600/50 rounded-lg p-3">
                          <p className="text-garage-400 text-xs">年份</p>
                          <p className="text-garage-100 font-medium text-sm">{(recognitionResult as Record<string, number>).year}</p>
                        </div>
                      )}
                      {(recognitionResult as Record<string, string>).scale && (
                        <div className="bg-garage-600/50 rounded-lg p-3">
                          <p className="text-garage-400 text-xs">比例</p>
                          <p className="text-garage-100 font-medium text-sm">{(recognitionResult as Record<string, string>).scale}</p>
                        </div>
                      )}
                      {(recognitionResult as Record<string, string>).color && (
                        <div className="bg-garage-600/50 rounded-lg p-3">
                          <p className="text-garage-400 text-xs">颜色</p>
                          <p className="text-garage-100 font-medium text-sm">{(recognitionResult as Record<string, string>).color}</p>
                        </div>
                      )}
                      {(recognitionResult as Record<string, string>).manufacturer && (
                        <div className="bg-garage-600/50 rounded-lg p-3">
                          <p className="text-garage-400 text-xs">制造商</p>
                          <p className="text-garage-100 font-medium text-sm">{(recognitionResult as Record<string, string>).manufacturer}</p>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-garage-400">
                      识别结果已自动填充到表单中，可手动修正
                    </p>
                  </div>
                )}
              </div>
            )}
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
              {loading ? '保存中...' : '保存车模'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
