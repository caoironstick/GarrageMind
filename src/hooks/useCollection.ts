import { useState, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { mockCars, mockStats } from '@/data/mockData'
import type { CarModel, SearchFilters, CollectionStats, ImageInput } from '@/types'

interface CarInput extends Omit<CarModel, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'recognition_confidence' | 'images'> {
  images: ImageInput[]
}

interface CarUpdate extends Partial<Omit<CarModel, 'images'>> {
  images?: ImageInput[]
}

export function useCollection(userId: string | null) {
  const [cars, setCars] = useState<CarModel[]>([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<CollectionStats | null>(null)

  const isGuestMode = userId === 'guest'

  useEffect(() => {
    if (isGuestMode) {
      setCars(mockCars)
      setStats(mockStats)
    }
  }, [isGuestMode])

  const fetchCars = useCallback(async (filters?: SearchFilters) => {
    if (isGuestMode) {
      let filtered = mockCars
      
      if (filters) {
        const brand = filters.brand
        const model = filters.model
        if (brand) filtered = filtered.filter(c => c.brand.toLowerCase().includes(brand.toLowerCase()))
        if (model) filtered = filtered.filter(c => c.model.toLowerCase().includes(model.toLowerCase()))
        if (filters.scale) filtered = filtered.filter(c => c.scale === filters.scale)
        if (filters.country) filtered = filtered.filter(c => c.country === filters.country)
        if (filters.condition) filtered = filtered.filter(c => c.condition === filters.condition)
      }
      
      setCars(filtered)
      return
    }

    if (!userId) return

    setLoading(true)
    let query = supabase.from('car_models').select('*, car_images(*)').eq('user_id', userId)

    if (filters) {
      if (filters.brand) query = query.ilike('brand', `%${filters.brand}%`)
      if (filters.model) query = query.ilike('model', `%${filters.model}%`)
      if (filters.scale) query = query.eq('scale', filters.scale)
      if (filters.country) query = query.eq('country', filters.country)
      if (filters.condition) query = query.eq('condition', filters.condition)

      if (filters.sortBy) {
        const orderBy = filters.sortBy === 'date' ? 'created_at' : filters.sortBy === 'value' ? 'purchase_price' : 'brand'
        query = query.order(orderBy, { ascending: filters.sortOrder === 'asc' })
      }
    }

    const { data, error } = await query
    if (!error && data) {
      const transformedData = data.map((car: Record<string, unknown>) => ({
        ...car,
        images: (car.car_images as unknown[]) || [],
      }))
      setCars(transformedData as CarModel[])
    }
    setLoading(false)
  }, [userId, isGuestMode])

  const fetchCarById = useCallback(async (id: string) => {
    if (isGuestMode) {
      const car = mockCars.find(c => c.id === id)
      return { data: car || null, error: null }
    }

    const { data, error } = await supabase
      .from('car_models')
      .select('*, car_images(*)')
      .eq('id', id)
      .single()
    if (data) {
      data.images = data.car_images || []
    }
    return { data, error }
  }, [isGuestMode])

  const addCar = useCallback(async (car: CarInput) => {
    if (isGuestMode) {
      const newCarId = `mock-${Date.now()}`
      const now = new Date().toISOString()
      const newCar: CarModel = {
        ...car,
        id: newCarId,
        user_id: 'guest',
        recognition_confidence: 0,
        created_at: now,
        updated_at: now,
        images: car.images.map(img => ({
          ...img,
          car_id: newCarId,
          created_at: now,
        })),
      }
      setCars((prev) => [newCar, ...prev])
      return { data: [newCar], error: null }
    }

    if (!userId) return { error: new Error('用户未登录') }

    const { images, ...carData } = car

    const { data, error } = await supabase
      .from('car_models')
      .insert([{ ...carData, user_id: userId }])
      .select()

    if (!error && data && data[0] && images && images.length > 0) {
      const carId = data[0].id
      const imageData = images.map(img => ({
        car_id: carId,
        url: img.url,
        type: img.type,
        is_primary: img.is_primary,
      }))
      await supabase.from('car_images').insert(imageData)
    }

    if (!error && data) {
      setCars((prev) => [data[0], ...prev])
    }
    return { data, error }
  }, [userId, isGuestMode])

  const updateCar = useCallback(async (id: string, updates: CarUpdate) => {
    if (isGuestMode) {
      const now = new Date().toISOString()
      setCars((prev) => prev.map((car) => {
        if (car.id !== id) return car
        const updatedImages = updates.images ? updates.images.map(img => ({
          ...img,
          car_id: id,
          created_at: now,
        })) : car.images
        return { ...car, ...updates, images: updatedImages, updated_at: now }
      }))
      const updated = mockCars.find(c => c.id === id)
      return { data: updated ? [{ ...updated, ...updates }] : null, error: null }
    }

    const { images, ...updateData } = updates

    const { data, error } = await supabase
      .from('car_models')
      .update(updateData)
      .eq('id', id)
      .select()

    if (!error && data && images && images.length > 0) {
      await supabase.from('car_images').delete().eq('car_id', id)
      const imageData = images.map(img => ({
        car_id: id,
        url: img.url,
        type: img.type,
        is_primary: img.is_primary,
      }))
      await supabase.from('car_images').insert(imageData)
    }

    if (!error && data) {
      setCars((prev) => prev.map((car) => (car.id === id ? { ...car, ...data[0] } : car)))
    }
    return { data, error }
  }, [isGuestMode])

  const deleteCar = useCallback(async (id: string) => {
    if (isGuestMode) {
      setCars((prev) => prev.filter((car) => car.id !== id))
      return { error: null }
    }

    const { error } = await supabase.from('car_models').delete().eq('id', id)
    if (!error) {
      setCars((prev) => prev.filter((car) => car.id !== id))
    }
    return { error }
  }, [isGuestMode])

  const fetchStats = useCallback(async () => {
    if (isGuestMode) {
      setStats(mockStats)
      return
    }

    if (!userId) return

    const { data: carsData } = await supabase.from('car_models').select('*').eq('user_id', userId)
    
    if (!carsData) return

    const brandDistribution: Record<string, number> = {}
    const countryDistribution: Record<string, number> = {}
    const yearDistribution: Record<string, number> = {}
    const conditionDistribution: Record<string, number> = {}
    let totalValue = 0

    carsData.forEach((car: CarModel) => {
      brandDistribution[car.brand] = (brandDistribution[car.brand] || 0) + 1
      countryDistribution[car.country] = (countryDistribution[car.country] || 0) + 1
      yearDistribution[car.year.toString()] = (yearDistribution[car.year.toString()] || 0) + 1
      conditionDistribution[car.condition] = (conditionDistribution[car.condition] || 0) + 1
      totalValue += car.purchase_price || 0
    })

    const growthTrend = Array.from({ length: 12 }, (_, i) => {
      const month = new Date(Date.now() - i * 30 * 24 * 60 * 60 * 1000)
      const monthStr = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      return { month: monthStr, count: 0 }
    }).reverse()

    setStats({
      total_cars: carsData.length,
      total_value: totalValue,
      brand_distribution: brandDistribution,
      country_distribution: countryDistribution,
      year_distribution: yearDistribution,
      condition_distribution: conditionDistribution,
      growth_trend: growthTrend,
    })
  }, [userId, isGuestMode])

  return {
    cars,
    loading,
    stats,
    fetchCars,
    fetchCarById,
    addCar,
    updateCar,
    deleteCar,
    fetchStats,
  }
}
