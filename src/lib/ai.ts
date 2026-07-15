export interface AIClientConfig {
  apiKey: string
  baseUrl: string
  model: string
  imageApiKey?: string
  imageBaseUrl?: string
}

export class AIClient {
  private config: AIClientConfig

  constructor(config: AIClientConfig) {
    this.config = config
  }

  async generateImage(prompt: string): Promise<string> {
    const imageApiKey = this.config.imageApiKey || this.config.apiKey
    const imageBaseUrl = this.config.imageBaseUrl || this.config.baseUrl
    
    const response = await fetch(`${imageBaseUrl}/v1/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${imageApiKey}`,
      },
      body: JSON.stringify({
        model: 'agnes-image-2.1-flash',
        prompt,
        n: 1,
        size: '1024x1024',
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      console.error('Image Generation Error:', data)
      throw new Error(data.error?.message || 'Image generation failed')
    }
    
    return data.data?.[0]?.url || ''
  }

  async analyzeImage(imageUrl: string, task: string): Promise<Record<string, unknown>> {
    const messages = [
      {
        role: 'user' as const,
        content: [
          {
            type: 'text' as const,
            text: task,
          },
          {
            type: 'image_url' as const,
            image_url: {
              url: imageUrl,
            },
          },
        ],
      },
    ]

    const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        max_tokens: 2048,
        temperature: 0.1,
        response_format: { type: 'json_object' },
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      console.error('AI API Error:', data)
      throw new Error(data.error?.message || 'API request failed')
    }

    const content = data.choices?.[0]?.message?.content || '{}'
    
    console.log('AI Response:', content)
    
    try {
      return JSON.parse(content)
    } catch (e) {
      console.error('JSON Parse Error:', e, content)
      return { raw: content, parseError: (e as Error).message }
    }
  }

  async chat(prompt: string, context?: string): Promise<string> {
    const messages: { role: 'system' | 'user'; content: string }[] = []
    
    if (context) {
      messages.push({ role: 'system', content: context })
    }
    
    messages.push({ role: 'user', content: prompt })

    const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        max_tokens: 2048,
      }),
    })

    const data = await response.json()
    return data.choices?.[0]?.message?.content || ''
  }

  async ocr(imageUrl: string): Promise<string> {
    const task = '请识别这张图片中的文字内容，只返回识别到的文字，不要添加任何额外描述。'
    
    const messages = [
      {
        role: 'user' as const,
        content: [
          {
            type: 'text' as const,
            text: task,
          },
          {
            type: 'image_url' as const,
            image_url: {
              url: imageUrl,
            },
          },
        ],
      },
    ]

    const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        max_tokens: 1024,
      }),
    })

    const data = await response.json()
    return data.choices?.[0]?.message?.content || ''
  }
}

export const aiClient = new AIClient({
  apiKey: process.env.NEXT_PUBLIC_AI_API_KEY || '',
  baseUrl: process.env.NEXT_PUBLIC_AI_BASE_URL || 'https://api.moonshot.cn',
  model: process.env.NEXT_PUBLIC_AI_MODEL || 'moonshot-v1-8k-vision-preview',
  imageApiKey: process.env.NEXT_PUBLIC_IMAGE_API_KEY || '',
  imageBaseUrl: process.env.NEXT_PUBLIC_IMAGE_BASE_URL || 'https://apihub.agnes-ai.com',
})

export const promptTemplates = {
  identification: `你是一位专业的车模识别专家。请仔细分析这张车模图片，识别并返回以下信息：
- 品牌 (brand): 车模品牌，如 Hot Wheels、Tomica、Matchbox、MiniGT、Inno64等
- 车型 (model): 具体车型名称
- 年份 (year): 生产年份
- 比例 (scale): 车模比例，如 1:64
- 颜色 (color): 车身颜色
- 制造商 (manufacturer): 实际生产厂商

请严格按照以下JSON格式返回结果，不要添加任何其他文字：
{
  "brand": "品牌名称",
  "model": "车型名称",
  "year": 2024,
  "scale": "1:64",
  "color": "颜色名称",
  "manufacturer": "制造商名称",
  "confidence": 0.95
}

confidence字段表示识别置信度，范围0-1。`,

  encyclopedia: `你是一位汽车历史专家。请根据以下车模信息，提供详细的真车背景知识：
- 品牌历史与文化背景
- 车型技术参数
- 历史意义与价值
- 有趣的故事

信息：{carInfo}`,

  analysis: `你是一位收藏分析专家。请分析以下收藏数据：
- 收藏结构分析
- 重复收藏识别
- 收藏建议
- 完整性评估

数据：{collectionData}`,

  design: `你是一位汽车改装设计师。请根据以下车模信息，设计一个{style}风格的改装方案：
- 外观改装描述
- 配色方案
- 细节改动
- 改装效果图提示词

车模信息：{carInfo}`,

  planning: `你是一位收藏规划师。请根据以下信息，为用户制定收藏计划：
- 预算：{budget}
- 当前收藏：{collection}
- 收藏目标：{goals}

返回推荐车型和购买建议。`,

  valuation: `你是一位车模价值评估专家。请根据以下信息评估车模价值：
- 品牌：{brand}
- 车型：{model}
- 年份：{year}
- 比例：{scale}
- 成色：{condition}

提供市场价值估算和保值建议。`,
}
