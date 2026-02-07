'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, CheckCircle, XCircle } from 'lucide-react'

interface ApiInputProps {
  onConnect: (url: string) => void
  isConnected: boolean
  currentUrl: string
}

export default function ApiInput({ onConnect, isConnected, currentUrl }: ApiInputProps) {
  const [apiUrl, setApiUrl] = useState(currentUrl || '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showHelp, setShowHelp] = useState(false)

  const testConnection = async (url: string) => {
    const cleanUrl = url.trim().replace(/\/$/, '')
    
    try {
      // First try the root endpoint
      const response = await fetch(`${cleanUrl}/`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        mode: 'cors',
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('API Response:', data)
      
      return {
        success: true,
        message: data.message || 'Connected successfully',
        endpoints: data.endpoints || []
      }
    } catch (err) {
      console.error('Connection test failed:', err)
      
      // Try health endpoint as fallback
      try {
        const healthResponse = await fetch(`${cleanUrl}/health`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
          mode: 'cors',
        })
        
        if (healthResponse.ok) {
          const healthData = await healthResponse.json()
          return {
            success: true,
            message: `API is ${healthData.status}`,
            endpoints: []
          }
        }
      } catch (healthErr) {
        // Both endpoints failed
      }
      
      throw err
    }
  }

  const handleConnect = async () => {
    if (!apiUrl.trim()) {
      setError('Please enter a valid API URL')
      return
    }

    // Basic URL validation
    const urlPattern = /^https?:\/\/.+/
    if (!urlPattern.test(apiUrl.trim())) {
      setError('Please enter a valid URL starting with http:// or https://')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await testConnection(apiUrl.trim())
      if (result.success) {
        onConnect(apiUrl.trim())
        localStorage.setItem('docTalkApiUrl', apiUrl.trim())
      }
    } catch (err: any) {
      console.error('Connection error:', err)
      
      let errorMessage = 'Failed to connect to API'
      
      if (err.message.includes('Failed to fetch')) {
        errorMessage = 'Network error. Please check:'
        setError(`
          ${errorMessage}
          1. Is the API running?
          2. Is the ngrok URL correct?
          3. Check for CORS issues
          4. Try refreshing your ngrok tunnel
        `)
      } else if (err.message.includes('HTTP')) {
        errorMessage = `API returned error: ${err.message}`
        setError(errorMessage)
      } else {
        setError(err.message || errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickConnect = () => {
    if (currentUrl) {
      setApiUrl(currentUrl)
      handleConnect()
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          FastAPI Backend URL
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder="https://xxxx-xxxx-xxxx.ngrok-free.app"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-mono text-sm"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleConnect}
            disabled={isLoading || isConnected}
            className={`px-6 py-3 rounded-lg font-medium whitespace-nowrap ${
              isConnected
                ? 'bg-green-500 text-white cursor-not-allowed'
                : isLoading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-primary text-white hover:bg-secondary'
            }`}
          >
            {isLoading ? 'Connecting...' : isConnected ? 'Connected' : 'Connect'}
          </motion.button>
        </div>
      </div>

      {currentUrl && !isConnected && (
        <div className="text-sm">
          <button
            onClick={handleQuickConnect}
            className="text-primary hover:text-secondary underline"
          >
            Reconnect to last URL: {currentUrl}
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowHelp(!showHelp)}
          className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
        >
          <Link className="w-4 h-4" />
          {showHelp ? 'Hide connection help' : 'Need help connecting?'}
        </button>
        
        {isConnected && (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">API Connected</span>
          </div>
        )}
      </div>

      {showHelp && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm"
        >
          <h4 className="font-medium text-blue-800 mb-2">Connection Guide:</h4>
          <ul className="space-y-2 text-blue-700">
            <li>1. Make sure your FastAPI backend is running</li>
            <li>2. Start ngrok: <code className="bg-blue-100 px-1 rounded">ngrok http 8000</code></li>
            <li>3. Copy the https:// URL from ngrok</li>
            <li>4. Paste it above and click Connect</li>
            <li>5. If issues persist, check browser console (F12)</li>
          </ul>
        </motion.div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 border border-red-200 rounded-lg"
        >
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-800 mb-1">Connection Failed</h4>
              <pre className="text-red-700 text-sm whitespace-pre-wrap font-mono bg-red-100 p-2 rounded">
                {error}
              </pre>
              <div className="mt-2 text-sm text-red-700">
                <p>Make sure:</p>
                <ul className="list-disc pl-4 mt-1 space-y-1">
                  <li>Your FastAPI server is running</li>
                  <li>Ngrok tunnel is active</li>
                  <li>There are no typos in the URL</li>
                  <li>Check browser console (F12) for more details</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {isConnected && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-green-50 border border-green-200 rounded-lg"
        >
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <div>
              <h4 className="font-medium text-green-800">Ready to upload documents!</h4>
              <p className="text-sm text-green-700 mt-1">
                API connection established. You can now upload PDF or TXT files.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}