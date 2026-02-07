'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Youtube, Loader, Play } from 'lucide-react'
import { useState } from 'react'

interface YouTubeModalProps {
  isOpen: boolean
  onClose: () => void
  onProcess: (url: string) => Promise<void>
  isProcessing: boolean
}

export default function YouTubeModal({ isOpen, onClose, onProcess, isProcessing }: YouTubeModalProps) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  const validateYouTubeUrl = (url: string) => {
    const patterns = [
      /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/,
      /^https:\/\/youtu\.be\/[a-zA-Z0-9_-]+$/,
      /^https:\/\/www\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]+/
    ]
    return patterns.some(pattern => pattern.test(url))
  }

  const handleProcess = async () => {
    setError(null)
    
    if (!url.trim()) {
      setError('Please enter a YouTube URL')
      return
    }

    if (!validateYouTubeUrl(url.trim())) {
      setError('Please enter a valid YouTube URL')
      return
    }

    try {
      await onProcess(url.trim())
      setUrl('')
    } catch (err) {
      setError('Failed to process YouTube video')
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50"
          >
            <div className="bg-white rounded-xl shadow-xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <Youtube className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Process YouTube Video</h3>
                    <p className="text-sm text-gray-600">Add a YouTube video to chat with</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-full mb-4">
                      <Play className="w-8 h-8 text-red-500" />
                    </div>
                    
                    <div className="mb-6">
                      <p className="font-medium text-gray-900 mb-2">
                        Enter YouTube Video URL
                      </p>
                      <p className="text-sm text-gray-500">
                        We'll process the transcript so you can ask questions about the video content
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        YouTube URL
                      </label>
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        disabled={isProcessing}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleProcess}
                        disabled={isProcessing || !url.trim()}
                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                          isProcessing || !url.trim()
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      >
                        {isProcessing ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5" />
                            Process Video
                          </>
                        )}
                      </button>

                      <button
                        onClick={onClose}
                        disabled={isProcessing}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-red-50 text-red-700 rounded-lg text-sm"
                    >
                      {error}
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-1">How it works:</p>
                  <ul className="space-y-1">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                      Extracts transcript from YouTube video
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                      Processes content for AI chat
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                      Supports most YouTube videos with transcripts
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}