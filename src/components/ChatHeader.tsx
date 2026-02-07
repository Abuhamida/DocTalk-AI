'use client'

import { Upload, Sparkles, Youtube, FileText, Database } from 'lucide-react'
import { motion } from 'framer-motion'

interface SourceItem {
  id: string
  type: 'pdf' | 'youtube'
  name: string
  info: {
    filename?: string
    uploaded_at?: string
    video_id?: string
    title?: string
    author?: string
    url?: string
    processed_at?: string
  }
  timestamp: string
  isActive: boolean
}

interface ChatHeaderProps {
  isConnected: boolean
  isSourceLoaded: boolean
  activeSource: SourceItem | null
  sourcesCount: number
  onUploadClick: () => void
  onYouTubeClick: () => void
  onViewSources: () => void
}

export default function ChatHeader({ 
  isConnected, 
  isSourceLoaded, 
  activeSource,
  sourcesCount,
  onUploadClick, 
  onYouTubeClick,
  onViewSources
}: ChatHeaderProps) {
  const getSourceIcon = () => {
    if (activeSource?.type === 'pdf') return <FileText className="w-4 h-4" />
    if (activeSource?.type === 'youtube') return <Youtube className="w-4 h-4" />
    return null
  }

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-30 bg-chat-bg/80 backdrop-blur-sm border-b border-gray-200"
    >
      <div className="max-w-3xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-semibold text-gray-800">DocTalk AI</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {activeSource && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    {getSourceIcon()}
                    <span className="truncate max-w-[150px]" title={activeSource.name}>
                      {activeSource.name}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onViewSources}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
              title={`View ${sourcesCount} source${sourcesCount !== 1 ? 's' : ''}`}
            >
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">Sources</span>
              {sourcesCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs bg-primary text-white rounded-full">
                  {sourcesCount}
                </span>
              )}
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onYouTubeClick}
              disabled={!isConnected}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                isConnected
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Youtube className="w-4 h-4" />
              <span className="hidden sm:inline">YouTube</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onUploadClick}
              disabled={!isConnected}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                isConnected
                  ? 'bg-primary text-white hover:bg-secondary'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Upload</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.header>
  )
}