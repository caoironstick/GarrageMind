export interface AIClientConfig {
  apiKey: string
  baseUrl: string
  model: string
}

export class AIClient {
  private config: AIClientConfig

  constructor(config: AIClientConfig) {
    this.config = config
  }

  async generateImage(prompt: string, imageUrl?: string): Promise<string> {
    const response = await fetch(`${this.config.baseUrl}/api/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        prompt,
        image_url: imageUrl,
        model: this.config.model,
      }),
    })

    const data = await response.json()
    return data.image_url || ''
  }

  async analyzeImage(imageUrl: string, task: string): Promise<Record<string, unknown>> {
    const response = await fetch(`${this.config.baseUrl}/api/analyze-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        image_url: imageUrl,
        task,
        model: this.config.model,
      }),
    })

    const data = await response.json()
    return data
  }

  async chat(prompt: string, context?: string): Promise<string> {
    const response = await fetch(`${this.config.baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        prompt,
        context,
        model: this.config.model,
      }),
    })

    const data = await response.json()
    return data.response || ''
  }

  async ocr(imageUrl: string): Promise<string> {
    const response = await fetch(`${this.config.baseUrl}/api/ocr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        image_url: imageUrl,
      }),
    })

    const data = await response.json()
    return data.text || ''
  }
}

export const aiClient = new AIClient({
  apiKey: process.env.NEXT_PUBLIC_AI_API_KEY || '',
  baseUrl: process.env.NEXT_PUBLIC_AI_BASE_URL || 'https://api.openai.com/v1',
  model: process.env.NEXT_PUBLIC_AI_MODEL || 'gpt-4o',
})

export const promptTemplates = {
  identification: `你是一位专业的车模识别专家。请分析这张车模图片，识别并返回以下信息：
  - 品牌 (brand)
  - 车型 (model)
  - 年份 (year)
  - 比例 (scale)
  - 颜色 (color)
  - 制造商 (manufacturer)
  
  请以JSON格式返回结果，并包含confidence字段表示识别置信度(0-1)。`,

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
