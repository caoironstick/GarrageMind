'use client'

import { useEffect, useState } from 'react'
import { Layout } from '@/components/Layout'
import { CarGallery } from '@/components/CarGallery'
import { CarDetail } from '@/components/CarDetail'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import type { CarModel } from '@/types'

export default function HomePage() {
  const { user, signOut, enterGuestMode, loading: authLoading } = useAuth()
  const { cars, loading, fetchCars, deleteCar, fetchCarById } = useCollection(user?.id || null)
  const [selectedCar, setSelectedCar] = useState<CarModel | null>(null)

  useEffect(() => {
    if (user?.id) {
      fetchCars()
    }
  }, [user?.id, fetchCars])

  useEffect(() => {
    if (!user && !authLoading) {
      enterGuestMode()
    }
  }, [user, authLoading, enterGuestMode])

  const handleViewCar = async (id: string) => {
    const { data } = await fetchCarById(id)
    if (data) {
      setSelectedCar(data)
    }
  }

  const handleDeleteCar = (id: string) => {
    if (confirm('确定要删除这辆车模吗？')) {
      deleteCar(id)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-garage-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent-gold border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">我的车库</h1>
          <p className="text-garage-300">
            {user?.name || '游客'}的 1:64 车模收藏
          </p>
        </div>

        <CarGallery
          cars={cars}
          loading={loading}
          onView={handleViewCar}
          onEdit={(id) => window.location.href = `/edit-car/${id}`}
          onDelete={handleDeleteCar}
        />
      </div>

      {selectedCar && (
        <CarDetail
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
          onEdit={() => {
            window.location.href = `/edit-car/${selectedCar.id}`
          }}
          onDelete={() => {
            handleDeleteCar(selectedCar.id)
            setSelectedCar(null)
          }}
        />
      )}
    </Layout>
  )
}
