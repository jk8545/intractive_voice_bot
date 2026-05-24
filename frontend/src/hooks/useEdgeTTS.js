import { useState, useEffect, useRef, useCallback } from 'react'

export const useEdgeTTS = () => {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState(null)
  
  const audioRef = useRef(null)

  // Clear audio ref on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const stop = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      } catch (e) {
        console.error('Failed to pause Edge TTS audio player:', e)
      }
    }
    setIsSpeaking(false)
  }, [])

  const speak = useCallback((base64AudioUri) => {
    // 1. Cancel any active playback
    stop()
    setError(null)

    if (!base64AudioUri) {
      setError('Edge TTS: Empty audio source received.')
      return
    }

    try {
      // 2. Instantiate standard HTML5 audio
      const audio = new Audio(base64AudioUri)
      
      audio.onplay = () => {
        setIsSpeaking(true)
      }

      audio.onended = () => {
        setIsSpeaking(false)
        audioRef.current = null
      }

      audio.onerror = (e) => {
        console.error('HTML5 Audio playback error:', e)
        setError('Failed to play neural voice audio.')
        setIsSpeaking(false)
        audioRef.current = null
      }

      audioRef.current = audio
      
      // 3. Play the high-fidelity sound
      audio.play().catch(err => {
        console.error('Audio playback blocked or failed:', err)
        setError('Audio playback was blocked. Please click the mic button or interact with the page first.')
        setIsSpeaking(false)
      })

    } catch (e) {
      console.error('Failed to initialize Edge TTS audio player:', e)
      setError('Failed to load high-fidelity audio response.')
      setIsSpeaking(false)
    }
  }, [stop])

  return {
    isSpeaking,
    error,
    speak,
    stop
  }
}
