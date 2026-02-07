// src/lib/api.ts
import axios from 'axios'

export const api = axios.create({
  headers: {
    Accept: 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
})


api.interceptors.response.use(
  (response) => {
    // Ensure response has the expected format
    if (response.data && typeof response.data.answer === 'string') {
      return response
    }
    // If response doesn't have the expected format, transform it
    if (response.data && typeof response.data === 'string') {
      return {
        ...response,
        data: {
          answer: response.data,
          sources: []
        }
      }
    }
    return response
  },
  (error) => {
    return Promise.reject(error)
  }
)