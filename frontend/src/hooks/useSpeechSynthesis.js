import { useState, useEffect, useRef, useCallback } from 'react'

export const useSpeechSynthesis = () => {
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState(null)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState(null)

  const utteranceRef = useRef(null)

  const loadVoices = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return
    }

    const availableVoices = window.speechSynthesis.getVoices()
    setVoices(availableVoices)

    // Select the best voice (Indian preference)
    // For Romanized script (Hinglish/Telglish), Indian English 'en-in' is the absolute best choice.
    const indianLangs = ['en-in', 'hi-in', 'te-in']
    let preferredVoice = null

    // 1. Try to find an Indian English voice
    preferredVoice = availableVoices.find(voice => voice.lang.toLowerCase() === 'en-in')

    // 2. Try to find a direct Hindi voice
    if (!preferredVoice) {
      preferredVoice = availableVoices.find(voice => voice.lang.toLowerCase() === 'hi-in')
    }

    // 3. Try to find a Telugu voice
    if (!preferredVoice) {
      preferredVoice = availableVoices.find(voice => voice.lang.toLowerCase() === 'te-in')
    }

    // 4. Try any Indian accent or name containing "India"
    if (!preferredVoice) {
      preferredVoice = availableVoices.find(voice => 
        indianLangs.some(lang => voice.lang.toLowerCase().includes(lang)) || 
        voice.name.toLowerCase().includes('india')
      )
    }

    // 5. Fallback to default browser voice
    if (!preferredVoice && availableVoices.length > 0) {
      preferredVoice = availableVoices.find(voice => voice.default) || availableVoices[0]
    }

    setSelectedVoice(preferredVoice)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setError('Text-to-Speech is not supported in this browser.')
      return
    }

    loadVoices()

    // Chrome loads voices asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [loadVoices])

  const speak = useCallback((text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return

    try {
      // 1. Clear any stuck SpeechSynthesis states (Chrome bug rescue)
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume()
      }
      window.speechSynthesis.cancel()
      setIsSpeaking(false)

      if (!text) return

      // Create new utterance
      const utterance = new SpeechSynthesisUtterance(text)
      
      if (selectedVoice) {
        utterance.voice = selectedVoice
      }

      // Slightly adjust rate and pitch for a natural, polite conversation
      utterance.rate = 1.05 
      utterance.pitch = 1.0

      utterance.onstart = () => {
        setIsSpeaking(true)
      }

      utterance.onend = () => {
        setIsSpeaking(false)
      }

      utterance.onerror = (e) => {
        // Ignore "interrupted" error which occurs when we cancel speech intentionally
        if (e.error !== 'interrupted') {
          console.error('SpeechSynthesis error:', e)
          setError(`Speech playback error: ${e.error}`)
          
          // Bulletproof Fallback: If speaking with selected voice failed, retry with system default
          if (selectedVoice) {
            console.warn('Selected Indian voice failed. Retrying playback with system default voice.')
            setSelectedVoice(null) // Clear voice preference
            setTimeout(() => {
              speak(text)
            }, 100)
            return
          }
        }
        setIsSpeaking(false)
      }

      utteranceRef.current = utterance
      window.speechSynthesis.speak(utterance)

    } catch (e) {
      console.error('Failed to trigger speech synthesis:', e)
      setError('Failed to play audio response.')
      setIsSpeaking(false)
    }
  }, [selectedVoice])

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    
    try {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    } catch (e) {
      console.error('Failed to cancel speech synthesis:', e)
    }
  }, [])

  return {
    voices,
    selectedVoice,
    isSpeaking,
    error,
    speak,
    stop,
    setSelectedVoice
  }
}
