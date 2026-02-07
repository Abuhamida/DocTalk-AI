// Add these types to your existing types or create a types file
export type SourceType = 'pdf' | 'youtube' | null

export interface SourceInfo {
  source_type: SourceType
  source_info: {
    filename?: string
    uploaded_at?: string
    video_id?: string
    title?: string
    author?: string
    url?: string
    processed_at?: string
  } | null
}

export interface ConnectionStatus {
  isConnected: boolean
  isSourceLoaded: boolean
  sourceType: SourceType
  sourceInfo: SourceInfo['source_info']
}

// Add these types
export interface AnswerSource {
  type: 'pdf' | 'youtube'
  url?: string
  chunk?: number
  page?: number
}

export interface ChatMessage {
  id: string
  text: string
  isUser: boolean
  timestamp: string
  sources?: AnswerSource[]
}

export interface ApiResponse {
  answer: string
  sources: AnswerSource[]
}