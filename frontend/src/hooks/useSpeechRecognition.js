import { useState, useEffect, useRef, useCallback } from 'react'

export const useSpeechRecognition = ({ 
  lang = 'hi-IN', 
  onFinalResult = () => {} 
} = {}) => {
  const [isListening, setIsListening] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState(null)
  const [isSupported, setIsSupported] = useState(true)

  const recognitionRef = useRef(null)
  const finalTranscriptRef = useRef('')

  // Initialize SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setIsSupported(false)
      setError('Web Speech API is not supported in this browser. Please use Chrome or Safari.')
      return
    }

    const rec = new SpeechRecognition()
    rec.continuous = false // Auto-stop listening when user stops speaking (silence detection)
    rec.interimResults = true
    rec.maxAlternatives = 1
    rec.lang = lang

    rec.onstart = () => {
      setIsListening(true)
      setInterimTranscript('')
      setError(null)
      finalTranscriptRef.current = ''
    }

    rec.onresult = (event) => {
      let interim = ''
      let final = ''

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript
        } else {
          interim += event.results[i][0].transcript
        }
      }

      if (final) {
        finalTranscriptRef.current += final
        onFinalResult(finalTranscriptRef.current)
      }
      
      setInterimTranscript(interim || finalTranscriptRef.current)
    }

    rec.onerror = (event) => {
      console.error('Speech recognition error:', event.error)
      if (event.error === 'not-allowed') {
        setError('Microphone permission was denied. Please allow mic access in your browser.')
      } else if (event.error === 'no-speech') {
        setError('No speech was detected. Please try speaking again.')
      } else {
        setError(`Speech recognition error: ${event.error}`)
      }
      setIsListening(false)
    }

    rec.onend = () => {
      setIsListening(false)
      setInterimTranscript('')
    }

    recognitionRef.current = rec

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [lang, onFinalResult])

  // Update language when selected option changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = lang
    }
  }, [lang])

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return
    
    try {
      setError(null)
      setInterimTranscript('')
      finalTranscriptRef.current = ''
      recognitionRef.current.start()
    } catch (e) {
      console.error('Failed to start speech recognition:', e)
      // If already started, we just ignore the error
    }
  }, [isSupported])

  const stopListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return
    
    try {
      recognitionRef.current.stop()
      setIsListening(false)
    } catch (e) {
      console.error('Failed to stop speech recognition:', e)
    }
  }, [isSupported])

  return {
    isListening,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening
  }
}
