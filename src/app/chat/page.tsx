'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '@/components/Sidebar'
import ChatHeader from '@/components/ChatHeader'
import ChatMessage from '@/components/ChatMessage'
import ChatInput from '@/components/ChatInput'
import UploadModal from '@/components/UploadModal'
import YouTubeModal from '@/components/YouTubeModal'
import SourcesPanel from '@/components/SourcesPanel'
import { Loader } from 'lucide-react'
import { api } from '@/lib/api'

type AnswerSource = {
  type: 'pdf' | 'youtube'
  url?: string
  chunk?: number
  page?: number
}

type ChatMessage = {
  id: string
  text: string
  isUser: boolean
  timestamp: string
  sources?: AnswerSource[]
}

type SourceItem = {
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

export default function ChatPage() {
  const [apiUrl, setApiUrl] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [sources, setSources] = useState<SourceItem[]>([])
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: 'Hello! I\'m your document assistant. Please connect to your API and upload a document or process a YouTube video to get started.',
      isUser: false,
      timestamp: new Date().toISOString(),
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showYouTubeModal, setShowYouTubeModal] = useState(false)
  const [showSourcesPanel, setShowSourcesPanel] = useState(false)
  const [isCheckingConnection, setIsCheckingConnection] = useState(true)

  // Load saved sources from localStorage on initial load
  useEffect(() => {
    const savedSources = localStorage.getItem('docTalkSources')
    const savedActiveSourceId = localStorage.getItem('docTalkActiveSourceId')
    
    if (savedSources) {
      try {
        const parsedSources = JSON.parse(savedSources)
        setSources(parsedSources)
        
        if (savedActiveSourceId) {
          setActiveSourceId(savedActiveSourceId)
        } else if (parsedSources.length > 0) {
          // Set the most recent source as active
          const mostRecent = parsedSources.reduce((latest: SourceItem, current: SourceItem) => 
            new Date(current.timestamp) > new Date(latest.timestamp) ? current : latest
          )
          setActiveSourceId(mostRecent.id)
        }
      } catch (error) {
        console.error('Failed to parse saved sources:', error)
      }
    }
  }, [])

  // Save sources to localStorage whenever they change
  useEffect(() => {
    if (sources.length > 0) {
      localStorage.setItem('docTalkSources', JSON.stringify(sources))
      if (activeSourceId) {
        localStorage.setItem('docTalkActiveSourceId', activeSourceId)
      }
    }
  }, [sources, activeSourceId])

  // Check initial connection
  useEffect(() => {
    const savedApiUrl = localStorage.getItem('docTalkApiUrl')
    if (savedApiUrl) {
      setApiUrl(savedApiUrl)
      checkConnection(savedApiUrl)
    } else {
      setIsCheckingConnection(false)
    }
  }, [])

  const checkConnection = useCallback(async (url: string) => {
    setIsCheckingConnection(true)
    try {
      const response = await api.get(`${url}/health`, { timeout: 5000 })
      if (response.data.status === 'healthy') {
        setIsConnected(true)
        // Load existing sources from API if available
        await loadSourcesFromApi(url)
      }
    } catch (error) {
      console.error('Connection check failed:', error)
      addMessage('Unable to connect to the API. Please check the URL and try again.', false)
    } finally {
      setIsCheckingConnection(false)
    }
  }, [])

  const loadSourcesFromApi = useCallback(async (url: string) => {
    try {
      const response = await api.get(`${url}/source-info`)
      if (response.data.loaded) {
        // Convert API source to our format
        const sourceId = response.data.source_info?.video_id || response.data.source_info?.filename || Date.now().toString()
        
        const newSource: SourceItem = {
          id: sourceId,
          type: response.data.source_type,
          name: response.data.source_info?.title || response.data.source_info?.filename || 'Unknown Source',
          info: response.data.source_info,
          timestamp: new Date().toISOString(),
          isActive: true
        }
        
        setSources(prev => {
          // Check if source already exists
          const exists = prev.some(s => s.id === sourceId)
          if (!exists) {
            return [...prev, newSource]
          }
          return prev
        })
        setActiveSourceId(sourceId)
      }
    } catch (error) {
      console.error('Failed to load sources from API:', error)
    }
  }, [])

  const handleApiUrlChange = useCallback(async (url: string) => {
    setApiUrl(url)
    localStorage.setItem('docTalkApiUrl', url)
    await checkConnection(url)
  }, [checkConnection])

  const addMessage = (text: string, isUser: boolean, sources?: AnswerSource[]) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      text,
      isUser,
      timestamp: new Date().toISOString(),
      sources
    }
    setMessages(prev => [...prev, newMessage])
  }

  const handleUpload = useCallback(async (file: File) => {
    if (!apiUrl) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await api.post(`${apiUrl}/upload-pdf/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      if (response.status === 200) {
        const sourceId = `pdf_${Date.now()}`
        const newSource: SourceItem = {
          id: sourceId,
          type: 'pdf',
          name: file.name,
          info: {
            filename: file.name,
            uploaded_at: new Date().toISOString()
          },
          timestamp: new Date().toISOString(),
          isActive: true
        }
        
        // Deactivate all other sources
        setSources(prev => prev.map(s => ({ ...s, isActive: false })))
        // Add new source and set as active
        setSources(prev => [...prev, newSource])
        setActiveSourceId(sourceId)
        
        addMessage(`PDF "${file.name}" uploaded successfully! You can now ask questions about it.`, false)
        setShowUploadModal(false)
      }
    } catch (error: any) {
      addMessage(
        `Upload failed: ${error.response?.data?.detail || 'Please try again.'}`,
        false
      )
    } finally {
      setIsUploading(false)
    }
  }, [apiUrl])

  const handleYouTubeProcess = useCallback(async (url: string) => {
    if (!apiUrl) return

    setIsUploading(true)
    try {
      const response = await api.post(`${apiUrl}/process-youtube`, {
        url: url,
        language: 'en'
      })

      if (response.status === 200) {
        const videoInfo = response.data.video_info
        const sourceId = videoInfo.video_id || `yt_${Date.now()}`
        const newSource: SourceItem = {
          id: sourceId,
          type: 'youtube',
          name: videoInfo.title || 'YouTube Video',
          info: videoInfo,
          timestamp: new Date().toISOString(),
          isActive: true
        }
        
        // Deactivate all other sources
        setSources(prev => prev.map(s => ({ ...s, isActive: false })))
        // Add new source and set as active
        setSources(prev => [...prev, newSource])
        setActiveSourceId(sourceId)
        
        addMessage(`YouTube video "${videoInfo.title}" processed successfully! You can now ask questions about it.`, false)
        setShowYouTubeModal(false)
      }
    } catch (error: any) {
      addMessage(
        `YouTube processing failed: ${error.response?.data?.detail || 'Please try again.'}`,
        false
      )
    } finally {
      setIsUploading(false)
    }
  }, [apiUrl])

  const handleSend = useCallback(async (text: string) => {
    if (!apiUrl || !activeSourceId || isLoading) return

    setIsLoading(true)
    addMessage(text, true)

    try {
      const response = await api.post(`${apiUrl}/ask`, {
        question: text,
      })

      // Response format: { answer: string, sources: AnswerSource[] }
      const { answer, sources: answerSources } = response.data
      
      // Convert sources to include more information if available
      const enhancedSources = answerSources?.map((source: AnswerSource) => {
        // Find matching source from our list
        const matchedSource = sources.find(s => {
          if (source.type === 'youtube' && s.type === 'youtube') {
            return s.info.url === source.url
          }
          if (source.type === 'pdf' && s.type === 'pdf') {
            return s.info.filename?.toLowerCase().includes('.pdf')
          }
          return false
        })

        return {
          ...source,
          name: matchedSource?.name || source.url || 'Unknown Source',
          title: matchedSource?.name || source.url || 'Unknown Source'
        }
      }) || []

      addMessage(answer, false, enhancedSources)
    } catch (error: any) {
      addMessage(
        `Error: ${error.response?.data?.detail || 'Unable to get response. Please try again.'}`,
        false
      )
    } finally {
      setIsLoading(false)
    }
  }, [apiUrl, activeSourceId, isLoading, sources])

  const handleNewChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        text: 'New chat started. You can continue asking questions about your uploaded documents or YouTube videos.',
        isUser: false,
        timestamp: new Date().toISOString(),
      },
    ])
  }

  const handleSelectSource = (sourceId: string) => {
    // Update API to switch source
    // This depends on your backend API implementation
    // For now, just update the UI state
    setSources(prev => prev.map(s => ({
      ...s,
      isActive: s.id === sourceId
    })))
    setActiveSourceId(sourceId)
    
    // Notify user about source change
    const selectedSource = sources.find(s => s.id === sourceId)
    if (selectedSource) {
      addMessage(`Switched to: ${selectedSource.name}`, false)
    }
  }

  const handleDeleteSource = (sourceId: string) => {
    setSources(prev => {
      const filtered = prev.filter(s => s.id !== sourceId)
      if (filtered.length === 0) {
        setActiveSourceId(null)
      } else if (sourceId === activeSourceId) {
        // If deleting active source, set first one as active
        setActiveSourceId(filtered[0].id)
      }
      return filtered
    })
  }

  const activeSource = sources.find(s => s.id === activeSourceId)

  if (isCheckingConnection) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <Loader className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Checking connection...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-chat-bg">
      <Sidebar
        isConnected={isConnected}
        isSourceLoaded={sources.length > 0}
        sourcesCount={sources.length}
        activeSource={activeSource ?? null}
        apiUrl={apiUrl}
        onNewChat={handleNewChat}
        onApiUrlChange={handleApiUrlChange}
        onUploadClick={() => setShowUploadModal(true)}
        onYouTubeClick={() => setShowYouTubeModal(true)}
        onViewSources={() => setShowSourcesPanel(true)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 ml-64">
        <ChatHeader
          isConnected={isConnected}
          isSourceLoaded={sources.length > 0}
          activeSource={activeSource ?? null}
          sourcesCount={sources.length}
          onUploadClick={() => setShowUploadModal(true)}
          onYouTubeClick={() => setShowYouTubeModal(true)}
          onViewSources={() => setShowSourcesPanel(true)}
        />

        {/* Messages Container */}
        <div className="flex-1 pb-32">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message.text}
              isUser={message.isUser}
              timestamp={message.timestamp}
              sources={message.sources}
            />
          ))}
          
          {isLoading && (
            <div className="py-6 bg-white border-b border-gray-100">
              <div className="max-w-3xl mx-auto px-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Loader className="w-5 h-5 text-gray-600 animate-spin" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-semibold text-gray-800">Assistant</span>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                      </div>
                    </div>
                    <p className="text-gray-500 italic">Thinking...</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <ChatInput
          onSend={handleSend}
          onUploadClick={() => setShowUploadModal(true)}
          onYouTubeClick={() => setShowYouTubeModal(true)}
          disabled={!isConnected || sources.length === 0}
          isLoading={isLoading}
        />
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUpload}
        isUploading={isUploading}
      />

      {/* YouTube Modal */}
      <YouTubeModal
        isOpen={showYouTubeModal}
        onClose={() => setShowYouTubeModal(false)}
        onProcess={handleYouTubeProcess}
        isProcessing={isUploading}
      />

      {/* Sources Panel */}
      <SourcesPanel
        isOpen={showSourcesPanel}
        onClose={() => setShowSourcesPanel(false)}
        sources={sources}
        activeSourceId={activeSourceId}
        onSelectSource={handleSelectSource}
        onDeleteSource={handleDeleteSource}
      />
    </div>
  )
}