'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Home, 
  MessageSquare, 
  Upload, 
  Settings, 
  Plus, 
  Check, 
  X, 
  FileText,
  Youtube,
  Database,
  FileQuestion
} from 'lucide-react'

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

interface SidebarProps {
  isConnected: boolean
  isSourceLoaded: boolean
  sourcesCount: number
  activeSource: SourceItem | null
  apiUrl: string
  onNewChat: () => void
  onApiUrlChange: (url: string) => void
  onUploadClick: () => void
  onYouTubeClick: () => void
  onViewSources: () => void
}

export default function Sidebar({ 
  isConnected, 
  isSourceLoaded, 
  sourcesCount,
  activeSource,
  apiUrl, 
  onNewChat,
  onApiUrlChange,
  onUploadClick,
  onYouTubeClick,
  onViewSources
}: SidebarProps) {
  const [showApiInput, setShowApiInput] = useState(false)
  const [tempApiUrl, setTempApiUrl] = useState(apiUrl)

  const handleSaveApiUrl = () => {
    onApiUrlChange(tempApiUrl)
    setShowApiInput(false)
  }

  const getSourceIcon = () => {
    if (activeSource?.type === 'pdf') return <FileText className="w-4 h-4" />
    if (activeSource?.type === 'youtube') return <Youtube className="w-4 h-4" />
    return <FileQuestion className="w-4 h-4" />
  }

  const getSourceColor = () => {
    if (activeSource?.type === 'pdf') return 'text-blue-600 bg-blue-100'
    if (activeSource?.type === 'youtube') return 'text-red-600 bg-red-100'
    return 'text-gray-600 bg-gray-100'
  }

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className="fixed left-0 top-0 h-screen w-64 bg-sidebar-bg border-r border-gray-200 flex flex-col z-40"
    >
      {/* Logo */}
      <div className="p-4 border-b border-gray-200">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-semibold text-sidebar-text">DocTalk AI</span>
        </Link>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-secondary transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          New Chat
        </motion.button>
      </div>

      {/* Active Source Information */}
      {activeSource && (
        <div className="px-4 pb-4">
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded ${getSourceColor()}`}>
                  {getSourceIcon()}
                </div>
                <span className="text-xs font-medium text-gray-700 uppercase">
                  Active: {activeSource.type}
                </span>
              </div>
              <span className="text-xs text-gray-500">
                {sourcesCount} total
              </span>
            </div>
            <p className="text-sm text-gray-900 font-medium truncate mb-2" title={activeSource.name}>
              {activeSource.name}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-xs text-gray-600">Ready</span>
              </div>
              <button
                onClick={onViewSources}
                className="text-xs text-primary hover:text-secondary flex items-center gap-1"
              >
                <Database className="w-3 h-3" />
                View all
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Connection Status */}
      <div className="px-4 pb-4">
        <div className="space-y-3">
          {/* API Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-sidebar-text">API Connection</span>
            </div>
            <button
              onClick={() => setShowApiInput(!showApiInput)}
              className="text-xs text-primary hover:text-secondary"
            >
              {showApiInput ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {showApiInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 overflow-hidden"
            >
              <input
                type="url"
                value={tempApiUrl}
                onChange={(e) => setTempApiUrl(e.target.value)}
                placeholder="https://xxxx.ngrok-free.app"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveApiUrl}
                  className="flex-1 px-3 py-1.5 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  <Check className="w-4 h-4 inline mr-1" />
                  Save
                </button>
                <button
                  onClick={() => {
                    setTempApiUrl(apiUrl)
                    setShowApiInput(false)
                  }}
                  className="flex-1 px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  <X className="w-4 h-4 inline mr-1" />
                  Cancel
                </button>
              </div>
            </motion.div>
          )}

          {/* Sources Status */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${sourcesCount > 0 ? 'bg-green-500' : 'bg-yellow-500'}`} />
            <span className="text-sm text-sidebar-text">
              {sourcesCount > 0 ? `${sourcesCount} source${sourcesCount !== 1 ? 's' : ''} loaded` : 'No sources'}
            </span>
          </div>
        </div>
      </div>

      {/* Add Source Buttons */}
      <div className="px-4 pb-4">
        <div className="space-y-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onUploadClick}
            disabled={!isConnected}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              isConnected
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload PDF
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onYouTubeClick}
            disabled={!isConnected}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              isConnected
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Youtube className="w-4 h-4" />
            Add YouTube
          </motion.button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          <li>
            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2.5 text-sidebar-text hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </Link>
          </li>
          <li>
            <Link
              href="/chat"
              className="flex items-center gap-3 px-3 py-2.5 text-sidebar-text hover:bg-gray-100 rounded-lg transition-colors"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Chat</span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 space-y-1">
          <p>Connect your FastAPI backend</p>
          <p>Upload PDF or process YouTube videos</p>
          <p className="text-xs text-gray-400 mt-2">
            v2.1 • Multiple sources support
          </p>
        </div>
      </div>
    </motion.aside>
  )
}