export interface User {
  id: string
  email: string
  name: string | null
  avatar_url: string | null
  created_at: string
  role: 'user' | 'guest'
}

export interface CarModel {
  id: string
  user_id: string
  brand: string
  model: string
  year: number
  scale: string
  color: string
  manufacturer: string
  country: string
  condition: 'new' | 'opened' | 'displayed' | 'stored'
  purchase_price: number | null
  purchase_date: string | null
  purchase_channel: string | null
  tags: string[]
  notes: string | null
  images: Image[]
  created_at: string
  updated_at: string
  recognition_confidence: number | null
}

export interface Image {
  id: string
  car_id: string
  url: string
  type: 'front' | 'side' | 'detail' | 'other'
  is_primary: boolean
  created_at: string
}

export interface ImageInput {
  id: string
  url: string
  type: 'front' | 'side' | 'detail' | 'other'
  is_primary: boolean
}

export interface RecognitionResult {
  brand: string
  model: string
  year: number
  scale: string
  color: string
  manufacturer: string
  confidence: number
  raw_data: Record<string, unknown>
}

export interface AIResponse {
  success: boolean
  data: unknown
  error?: string
  processing_time: number
}

export interface CollectionStats {
  total_cars: number
  total_value: number
  brand_distribution: Record<string, number>
  country_distribution: Record<string, number>
  year_distribution: Record<string, number>
  condition_distribution: Record<string, number>
  growth_trend: { month: string; count: number }[]
}

export interface UserActivity {
  id: string
  user_id: string
  type: 'add' | 'edit' | 'delete' | 'recognize' | 'analyze'
  car_id?: string
  car_name?: string
  timestamp: string
}

export interface SearchFilters {
  brand?: string
  model?: string
  year?: number | number[]
  scale?: string
  color?: string
  country?: string
  condition?: string
  tag?: string
  sortBy?: 'date' | 'value' | 'name'
  sortOrder?: 'asc' | 'desc'
}

export interface AIConversation {
  id: string
  user_id: string
  agent_type: 'identification' | 'encyclopedia' | 'analysis' | 'design' | 'planning' | 'valuation'
  messages: AIMessage[]
  created_at: string
  updated_at: string
}

export interface AIMessage {
  id: string
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  metadata?: Record<string, unknown>
  created_at: string
}

export interface PriceHistory {
  id: string
  car_id: string
  date: string
  price: number
  source: string
}
