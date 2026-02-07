'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, FileText, Youtube, Check, Trash2, Clock, ExternalLink } from 'lucide-react'
import { format } from 'date-fns'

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

interface SourcesPanelProps {
  isOpen: boolean
  onClose: () => void
  sources: SourceItem[]
  activeSourceId: string | null
  onSelectSource: (sourceId: string) => void
  onDeleteSource: (sourceId: string) => void
}

export default function SourcesPanel({ 
  isOpen, 
  onClose, 
  sources, 
  activeSourceId, 
  onSelectSource,
  onDeleteSource 
}: SourcesPanelProps) {
  const getSourceIcon = (type: 'pdf' | 'youtube') => {
    if (type === 'pdf') return <FileText className="w-5 h-5" />
    if (type === 'youtube') return <Youtube className="w-5 h-5" />
  }

  const getSourceColor = (type: 'pdf' | 'youtube') => {
    if (type === 'pdf') return 'text-blue-600 bg-blue-100'
    if (type === 'youtube') return 'text-red-600 bg-red-100'
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy HH:mm')
    } catch {
      return 'Unknown date'
    }
  }

  const openYouTube = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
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

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30 }}
            className="fixed right-0 top-0 h-screen w-96 bg-white z-50 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Sources</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {sources.length} source{sources.length !== 1 ? 's' : ''} loaded
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="h-[calc(100vh-80px)] overflow-y-auto">
              {sources.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No sources loaded</h3>
                  <p className="text-gray-600">
                    Upload a PDF or process a YouTube video to get started.
                  </p>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {sources.map((source) => (
                    <motion.div
                      key={source.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`group relative border rounded-xl p-4 transition-all ${
                        source.id === activeSourceId
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Source Icon */}
                        <div className={`p-2 rounded-lg ${getSourceColor(source.type)}`}>
                          {getSourceIcon(source.type)}
                        </div>

                        {/* Source Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 truncate">
                              {source.name}
                            </span>
                            {source.id === activeSourceId && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-primary/20 text-primary rounded-full">
                                <Check className="w-3 h-3" />
                                Active
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                            <span className="capitalize">{source.type}</span>
                            <span>•</span>
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(source.timestamp)}</span>
                          </div>

                          {/* YouTube URL */}
                          {source.type === 'youtube' && source.info.url && (
                            <button
                              onClick={() => openYouTube(source.info.url!)}
                              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mb-2"
                            >
                              <ExternalLink className="w-3 h-3" />
                              Watch on YouTube
                            </button>
                          )}

                          {/* Source Details */}
                          <div className="text-xs text-gray-600 space-y-1">
                            {source.type === 'pdf' && source.info.filename && (
                              <div>File: {source.info.filename}</div>
                            )}
                            {source.type === 'youtube' && source.info.author && (
                              <div>Channel: {source.info.author}</div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {source.id !== activeSourceId && (
                            <button
                              onClick={() => onSelectSource(source.id)}
                              className="p-1.5 text-gray-600 hover:text-primary hover:bg-white rounded-lg transition-colors"
                              title="Switch to this source"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          
                          <button
                            onClick={() => onDeleteSource(source.id)}
                            className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-white rounded-lg transition-colors"
                            title="Delete source"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
              <div className="text-xs text-gray-600">
                <p>Click on a source to switch to it. The active source will be used for chat.</p>
                <p className="mt-1">Sources are saved locally in your browser.</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}