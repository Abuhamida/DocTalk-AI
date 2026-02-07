'use client'

import { Send, Paperclip, StopCircle, Youtube } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useRef } from 'react'

interface ChatInputProps {
  onSend: (message: string) => void
  onUploadClick: () => void
  onYouTubeClick: () => void
  disabled: boolean
  isLoading: boolean
}

export default function ChatInput({ 
  onSend, 
  onUploadClick, 
  onYouTubeClick,
  disabled, 
  isLoading 
}: ChatInputProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled && !isLoading) {
      onSend(message.trim())
      setMessage('')
      setTimeout(() => {
        textareaRef.current?.focus()
      }, 100)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
    
    // Auto-resize textarea
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
  }

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky bottom-0 bg-linear-to-t from-white via-white to-transparent pt-6 pb-8"
    >
      <div className="max-w-3xl mx-auto px-4">
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder={
                disabled
                  ? 'Connect to API and upload a document or YouTube video to start chatting...'
                  : 'Message DocTalk AI...'
              }
              disabled={disabled}
              className="w-full px-4 py-3 pr-32 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed placeholder-gray-400"
              rows={1}
              style={{ minHeight: '44px', maxHeight: '120px' }}
            />
            
            <div className="absolute right-2 bottom-2 flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onYouTubeClick}
                disabled={disabled}
                className="p-2 text-red-500 hover:text-red-700 disabled:text-gray-300 disabled:cursor-not-allowed"
                title="Process YouTube video"
              >
                <Youtube className="w-5 h-5" />
              </motion.button>
              
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onUploadClick}
                disabled={disabled}
                className="p-2 text-gray-500 hover:text-gray-700 disabled:text-gray-300 disabled:cursor-not-allowed"
                title="Upload document"
              >
                <Paperclip className="w-5 h-5" />
              </motion.button>
              
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!message.trim() || disabled || isLoading}
                className={`p-2 rounded-lg ${
                  message.trim() && !disabled && !isLoading
                    ? 'bg-primary text-white hover:bg-secondary'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                title="Send message"
              >
                {isLoading ? (
                  <StopCircle className="w-5 h-5 animate-pulse" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </motion.button>
            </div>
          </div>
          
          <p className="text-xs text-gray-500 mt-2 text-center">
            {disabled
              ? 'Connect to API and upload a document or YouTube video to enable chat'
              : 'Shift + Enter for new line • Enter to send'}
          </p>
        </form>
      </div>
    </motion.div>
  )
}