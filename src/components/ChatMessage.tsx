'use client'

import { motion } from 'framer-motion'
import { User, Bot, Copy, Check, ExternalLink, FileText, Youtube } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'

interface AnswerSource {
  type: 'pdf' | 'youtube'
  url?: string
  chunk?: number
  page?: number
  name?: string
  title?: string
}

interface ChatMessageProps {
  message: string
  isUser: boolean
  timestamp: string
  sources?: AnswerSource[]
}

export default function ChatMessage({ message, isUser, timestamp, sources }: ChatMessageProps) {
  const [copied, setCopied] = useState(false)
  const [expandedSources, setExpandedSources] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getSourceIcon = (type: 'pdf' | 'youtube') => {
    if (type === 'pdf') return <FileText className="w-3.5 h-3.5" />
    if (type === 'youtube') return <Youtube className="w-3.5 h-3.5" />
    return null
  }

  const getSourceColor = (type: 'pdf' | 'youtube') => {
    if (type === 'pdf') return 'text-blue-600 bg-blue-100 border-blue-200'
    if (type === 'youtube') return 'text-red-600 bg-red-100 border-red-200'
    return 'text-gray-600 bg-gray-100 border-gray-200'
  }

  const openSource = (source: AnswerSource) => {
    if (source.url) {
      window.open(source.url, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group py-6 ${isUser ? 'bg-chat-bg' : 'bg-white'} border-b border-gray-100`}
    >
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isUser ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
            }`}>
              {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
          </div>

          {/* Message Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-semibold text-gray-800">
                {isUser ? 'You' : 'Assistant'}
              </span>
              <span className="text-xs text-gray-500">
                {format(new Date(timestamp), 'HH:mm')}
              </span>
            </div>
            
            <div className="prose prose-sm max-w-none text-gray-800 mb-3">
              {message.split('\n').map((line, i) => (
                <p key={i} className="mb-2 last:mb-0">
                  {line}
                </p>
              ))}
            </div>

            {/* Sources */}
            {sources && sources.length > 0 && !isUser && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-3"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-px bg-gray-300" />
                  <span className="text-xs font-medium text-gray-600">
                    Sources referenced
                  </span>
                  <div className="w-2 h-px bg-gray-300" />
                </div>

                <div className="space-y-2">
                  {sources.slice(0, expandedSources ? sources.length : 1).map((source, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${getSourceColor(source.type)}`}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {getSourceIcon(source.type)}
                        <span className="text-sm font-medium truncate">
                          {source.title || source.name || source.url || 'Unknown Source'}
                        </span>
                        {source.chunk && (
                          <span className="text-xs px-1.5 py-0.5 bg-white/50 rounded">
                            Part {source.chunk}
                          </span>
                        )}
                        {source.page && (
                          <span className="text-xs px-1.5 py-0.5 bg-white/50 rounded">
                            Page {source.page}
                          </span>
                        )}
                      </div>
                      
                      {source.url && (
                        <button
                          onClick={() => openSource(source)}
                          className="p-1 hover:bg-white/50 rounded transition-colors"
                          title="Open source"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                  
                  {sources.length > 1 && (
                    <button
                      onClick={() => setExpandedSources(!expandedSources)}
                      className="text-xs text-primary hover:text-secondary font-medium"
                    >
                      {expandedSources 
                        ? `Show less` 
                        : `Show ${sources.length - 1} more source${sources.length - 1 !== 1 ? 's' : ''}`
                      }
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>

              {sources && sources.length > 0 && !isUser && (
                <div className="text-xs text-gray-500">
                  {sources.length} source{sources.length !== 1 ? 's' : ''}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}