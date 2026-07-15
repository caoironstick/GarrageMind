'use client'

import { useState, useRef, useEffect } from 'react'
import { Layout } from '@/components/Layout'
import { useAuth } from '@/hooks/useAuth'
import { useCollection } from '@/hooks/useCollection'
import { aiClient, promptTemplates } from '@/lib/ai'
import { Upload, Image, MessageSquare, BarChart3, Palette, Target, TrendingUp, Loader2 } from 'lucide-react'

export default function AiTestPage() {
  const { user, signOut, enterGuestMode } = useAuth()
  const { cars, stats, fetchStats, fetchCars } = useCollection(user?.id || null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload')
  const [imageUrl, setImageUrl] = useState('')
  const [uploadedImage, setUploadedImage] = useState<string>('')
  const [selectedCar, setSelectedCar] = useState<string>('')

  useEffect(() => {
    fetchCars()
    fetchStats()
  }, [user?.id])

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const carId = urlParams.get('carId')
    const action = urlParams.get('action')
    if (carId && cars.length > 0) {
      setSelectedCar(carId)
      if (action && action !== '') {
        setTimeout(() => {
          if (action === 'encyclopedia') {
            handleEncyclopedia()
          } else if (action === 'valuation') {
            handleValuation()
          } else if (action === 'design') {
            handleDesign()
          }
        }, 300)
      }
    }
  }, [cars]) // eslint-disable-line react-hooks/exhaustive-deps
  
  const [identificationResult, setIdentificationResult] = useState<Record<string, unknown> | null>(null)
  const [encyclopediaResult, setEncyclopediaResult] = useState<string>('')
  const [analysisResult, setAnalysisResult] = useState<string>('')
  const [designResult, setDesignResult] = useState<string>('')
  const [designImages, setDesignImages] = useState<string[]>([])
  const [planningResult, setPlanningResult] = useState<string>('')
  const [valuationResult, setValuationResult] = useState<string>('')
  
  const [loading, setLoading] = useState<string>('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleIdentification = async () => {
    const targetUrl = activeTab === 'url' ? imageUrl : uploadedImage
    if (!targetUrl) {
      alert('请上传图片或输入图片URL')
      return
    }

    setLoading('identification')
    setIdentificationResult(null)

    try {
      const response = await aiClient.analyzeImage(targetUrl, promptTemplates.identification)
      setIdentificationResult(response)
    } catch (err) {
      alert('识别失败：' + (err as Error).message)
    } finally {
      setLoading('')
    }
  }

  const handleEncyclopedia = async () => {
    if (!identificationResult && !selectedCar) {
      alert('请先进行车模识别或选择一辆车')
      return
    }

    const carInfo = identificationResult 
      ? `品牌：${identificationResult.brand}, 车型：${identificationResult.model}, 年份：${identificationResult.year}`
      : cars.find(c => c.id === selectedCar) 
        ? `品牌：${cars.find(c => c.id === selectedCar)?.brand}, 车型：${cars.find(c => c.id === selectedCar)?.model}, 年份：${cars.find(c => c.id === selectedCar)?.year}`
        : ''

    if (!carInfo) {
      alert('无法获取车模信息')
      return
    }

    setLoading('encyclopedia')
    setEncyclopediaResult('')

    try {
      const prompt = promptTemplates.encyclopedia.replace('{carInfo}', carInfo)
      const response = await aiClient.chat(prompt)
      setEncyclopediaResult(response)
    } catch (err) {
      alert('查询失败：' + (err as Error).message)
    } finally {
      setLoading('')
    }
  }

  const handleAnalysis = async () => {
    if (!user?.id) {
      alert('请登录后使用此功能')
      return
    }

    await fetchStats()
    await fetchCars()
    
    const collectionData = JSON.stringify({
        total_cars: cars.length,
        brand_distribution: stats?.brand_distribution || {},
        condition_distribution: stats?.condition_distribution || {},
        cars: cars.map(c => ({
          brand: c.brand,
          model: c.model,
          year: c.year,
          price: c.purchase_price,
        })),
      })

    setLoading('analysis')
    setAnalysisResult('')

    try {
      const prompt = promptTemplates.analysis.replace('{collectionData}', collectionData)
      const response = await aiClient.chat(prompt)
      setAnalysisResult(response)
    } catch (err) {
      alert('分析失败：' + (err as Error).message)
    } finally {
      setLoading('')
    }
  }

  const handleDesign = async () => {
    if (!identificationResult && !selectedCar) {
      alert('请先进行车模识别或选择一辆车')
      return
    }

    const carInfo = identificationResult 
      ? `品牌：${identificationResult.brand}, 车型：${identificationResult.model}, 颜色：${identificationResult.color}`
      : cars.find(c => c.id === selectedCar) 
        ? `品牌：${cars.find(c => c.id === selectedCar)?.brand}, 车型：${cars.find(c => c.id === selectedCar)?.model}, 颜色：${cars.find(c => c.id === selectedCar)?.color}`
        : ''

    if (!carInfo) {
      alert('无法获取车模信息')
      return
    }

    setLoading('design')
    setDesignResult('')
    setDesignImages([])

    try {
      const prompt = promptTemplates.design.replace('{carInfo}', carInfo).replace('{style}', '赛道')
      const response = await aiClient.chat(prompt)
      setDesignResult(response)

      try {
        const imagePrompt = `1:64 scale diecast model car, ${carInfo}, racing livery, detailed, professional photography, dark background, studio lighting, photorealistic, high quality`
        
        const imageUrl = await aiClient.generateImage(imagePrompt)
        if (imageUrl) {
          setDesignImages([imageUrl])
        }
      } catch (imageErr) {
        console.log('Image generation skipped (API not available):', (imageErr as Error).message)
      }
    } catch (err) {
      alert('设计失败：' + (err as Error).message)
    } finally {
      setLoading('')
    }
  }

  const handlePlanning = async () => {
    if (cars.length === 0) {
      alert('请先添加一些车模到收藏中')
      return
    }

    await fetchStats()
    
    const collection = JSON.stringify(cars.map(c => ({
      brand: c.brand,
      model: c.model,
      year: c.year,
    })))

    setLoading('planning')
    setPlanningResult('')

    try {
      const prompt = promptTemplates.planning
        .replace('{budget}', '5000')
        .replace('{collection}', collection)
        .replace('{goals}', '收集更多经典车型')
      const response = await aiClient.chat(prompt)
      setPlanningResult(response)
    } catch (err) {
      alert('规划失败：' + (err as Error).message)
    } finally {
      setLoading('')
    }
  }

  const handleValuation = async () => {
    if (!identificationResult && !selectedCar) {
      alert('请先进行车模识别或选择一辆车')
      return
    }

    const car = identificationResult 
      ? { 
          brand: identificationResult.brand as string, 
          model: identificationResult.model as string, 
          year: identificationResult.year as number,
          scale: identificationResult.scale as string,
          condition: 'new'
        }
      : cars.find(c => c.id === selectedCar)

    if (!car) {
      alert('无法获取车模信息')
      return
    }

    setLoading('valuation')
    setValuationResult('')

    try {
      const prompt = promptTemplates.valuation
        .replace('{brand}', car.brand || '')
        .replace('{model}', car.model || '')
        .replace('{year}', String(car.year || ''))
        .replace('{scale}', car.scale || '')
        .replace('{condition}', car.condition || 'new')
      const response = await aiClient.chat(prompt)
      setValuationResult(response)
    } catch (err) {
      alert('评估失败：' + (err as Error).message)
    } finally {
      setLoading('')
    }
  }

  return (
    <Layout user={user} onSignOut={signOut} onEnterGuestMode={enterGuestMode}>
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gradient mb-2">AI 功能测试</h1>
          <p className="text-garage-300">测试所有AI Agent功能</p>
        </div>

        <div className="card">
          <h3 className="font-semibold text-garage-100 mb-4">图片输入</h3>
          
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'upload' 
                  ? 'bg-accent-gold text-garage-900' 
                  : 'bg-garage-700 text-garage-300 hover:bg-garage-600'
              }`}
            >
              <Upload className="w-4 h-4 inline mr-2" />
              上传图片
            </button>
            <button
              onClick={() => setActiveTab('url')}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'url' 
                  ? 'bg-accent-gold text-garage-900' 
                  : 'bg-garage-700 text-garage-300 hover:bg-garage-600'
              }`}
            >
              <Image className="w-4 h-4 inline mr-2" />
              输入URL
            </button>
          </div>

          {activeTab === 'upload' ? (
            <div className="border-2 border-dashed border-garage-600 rounded-lg p-8 text-center hover:border-accent-gold transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              {uploadedImage ? (
                <img src={uploadedImage} alt="Uploaded" className="max-h-48 mx-auto rounded-lg" />
              ) : (
                <>
                  <Upload className="w-12 h-12 text-garage-400 mx-auto mb-4" />
                  <p className="text-garage-400">点击上传车模图片</p>
                </>
              )}
            </div>
          ) : (
            <div>
              <input
                type="text"
                placeholder="输入图片URL"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-garage-800 border border-garage-600 rounded-lg px-4 py-3 text-garage-100 placeholder-garage-500 focus:border-accent-gold focus:outline-none"
              />
            </div>
          )}

          {cars.length > 0 && (
            <div className="mt-4">
              <label className="text-garage-300 text-sm mb-2 block">或选择已有的车模：</label>
              <select
                value={selectedCar}
                onChange={(e) => setSelectedCar(e.target.value)}
                className="w-full bg-garage-800 border border-garage-600 rounded-lg px-4 py-3 text-garage-100 focus:border-accent-gold focus:outline-none"
              >
                <option value="">请选择车模</option>
                {cars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.brand} {car.model} ({car.year})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={handleIdentification}
            disabled={loading !== ''}
            className="card p-4 hover:bg-garage-800 transition-colors disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-accent-gold/10 flex items-center justify-center">
                <Image className="w-5 h-5 text-accent-gold" />
              </div>
              <span className="font-semibold text-garage-100">收藏识别Agent</span>
            </div>
            <p className="text-garage-400 text-sm">识别车模品牌、车型、年份等信息</p>
            {loading === 'identification' && <Loader2 className="w-4 h-4 text-accent-gold animate-spin mt-2" />}
          </button>

          <button
            onClick={handleEncyclopedia}
            disabled={loading !== ''}
            className="card p-4 hover:bg-garage-800 transition-colors disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-accent-blue" />
              </div>
              <span className="font-semibold text-garage-100">真车百科Agent</span>
            </div>
            <p className="text-garage-400 text-sm">查询真车历史背景与技术参数</p>
            {loading === 'encyclopedia' && <Loader2 className="w-4 h-4 text-accent-blue animate-spin mt-2" />}
          </button>

          <button
            onClick={handleAnalysis}
            disabled={loading !== '' || !user?.id}
            className="card p-4 hover:bg-garage-800 transition-colors disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-accent-green/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-accent-green" />
              </div>
              <span className="font-semibold text-garage-100">收藏分析Agent</span>
            </div>
            <p className="text-garage-400 text-sm">分析收藏结构与分布情况</p>
            {loading === 'analysis' && <Loader2 className="w-4 h-4 text-accent-green animate-spin mt-2" />}
          </button>

          <button
            onClick={handleDesign}
            disabled={loading !== ''}
            className="card p-4 hover:bg-garage-800 transition-colors disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-accent-bronze/10 flex items-center justify-center">
                <Palette className="w-5 h-5 text-accent-bronze" />
              </div>
              <span className="font-semibold text-garage-100">AI改装设计Agent</span>
            </div>
            <p className="text-garage-400 text-sm">生成赛道风格改装方案</p>
            {loading === 'design' && <Loader2 className="w-4 h-4 text-accent-bronze animate-spin mt-2" />}
          </button>

          <button
            onClick={handlePlanning}
            disabled={loading !== '' || cars.length === 0}
            className="card p-4 hover:bg-garage-800 transition-colors disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-purple-400" />
              </div>
              <span className="font-semibold text-garage-100">收藏规划Agent</span>
            </div>
            <p className="text-garage-400 text-sm">制定收藏计划与购买建议</p>
            {loading === 'planning' && <Loader2 className="w-4 h-4 text-purple-400 animate-spin mt-2" />}
          </button>

          <button
            onClick={handleValuation}
            disabled={loading !== ''}
            className="card p-4 hover:bg-garage-800 transition-colors disabled:opacity-50"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-yellow-400" />
              </div>
              <span className="font-semibold text-garage-100">价值评估Agent</span>
            </div>
            <p className="text-garage-400 text-sm">评估车模市场价值与保值建议</p>
            {loading === 'valuation' && <Loader2 className="w-4 h-4 text-yellow-400 animate-spin mt-2" />}
          </button>
        </div>

        {identificationResult && (
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">识别结果</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(identificationResult).map(([key, value]) => (
                <div key={key} className="bg-garage-800 rounded-lg p-3">
                  <p className="text-garage-400 text-xs uppercase">{key}</p>
                  <p className="text-garage-100 font-semibold">{String(value)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {encyclopediaResult && (
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">真车百科</h3>
            <div className="text-garage-200 whitespace-pre-wrap">{encyclopediaResult}</div>
          </div>
        )}

        {analysisResult && (
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">收藏分析</h3>
            <div className="text-garage-200 whitespace-pre-wrap">{analysisResult}</div>
          </div>
        )}

        {designResult && (
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">改装设计方案</h3>
            <div className="text-garage-200 whitespace-pre-wrap mb-4">{designResult}</div>
            
            {designImages.length > 0 && (
              <div className="mt-4">
                <h4 className="text-garage-300 text-sm mb-2">改装效果图</h4>
                <div className="grid grid-cols-2 gap-4">
                  {designImages.map((img, index) => (
                    <div key={index} className="rounded-lg overflow-hidden border border-garage-600">
                      <img src={img} alt={`改装效果图 ${index + 1}`} className="w-full h-auto" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {planningResult && (
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">收藏规划</h3>
            <div className="text-garage-200 whitespace-pre-wrap">{planningResult}</div>
          </div>
        )}

        {valuationResult && (
          <div className="card">
            <h3 className="font-semibold text-garage-100 mb-4">价值评估</h3>
            <div className="text-garage-200 whitespace-pre-wrap">{valuationResult}</div>
          </div>
        )}
      </div>
    </Layout>
  )
}