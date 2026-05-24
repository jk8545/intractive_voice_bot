import React, { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import ChatWindow from './components/ChatWindow'
import VoiceControls from './components/VoiceControls'
import TranscriptPanel from './components/TranscriptPanel'
import StatusBar from './components/StatusBar'

import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis'
import { useEdgeTTS } from './hooks/useEdgeTTS'
import { sendChatMessage, checkBackendHealth } from './services/api'

// Helper to generate a session ID
const generateSessionId = () => {
  return 'sess_' + Math.random().toString(36).substring(2, 9)
}

export default function App() {
  const [sessionId, setSessionId] = useState(generateSessionId())
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Connection states
  const [backendConnected, setBackendConnected] = useState(false)
  const [checkingHealth, setCheckingHealth] = useState(false)
  
  // Primary error banner
  const [appError, setAppError] = useState(null)
  
  // Configuration states
  const [sttLang, setSttLang] = useState('hi-IN')

  // Check backend health
  const verifyBackendConnection = useCallback(async () => {
    setCheckingHealth(true)
    const healthy = await checkBackendHealth()
    setBackendConnected(healthy)
    setCheckingHealth(false)
    if (!healthy) {
      setAppError('Unable to connect to backend FastAPI server at the configured URL. Please verify the server is running.')
    } else {
      setAppError(null)
    }
  }, [])

  // Run health check on mount
  useEffect(() => {
    verifyBackendConnection()
    
    // Poll health every 15 seconds to keep indicator accurate
    const interval = setInterval(verifyBackendConnection, 15000)
    return () => clearInterval(interval)
  }, [verifyBackendConnection])

  // Initialize Browser SpeechSynthesis (as a robust native fallback)
  const { 
    isSpeaking: nativeSpeaking, 
    selectedVoice, 
    speak: playNativeSpeech, 
    stop: stopNativeSpeech,
    error: nativeTtsError 
  } = useSpeechSynthesis()

  // Initialize SwarBot HD Edge Neural TTS (primary studio quality)
  const {
    isSpeaking: edgeSpeaking,
    speak: playEdgeSpeech,
    stop: stopEdgeSpeech,
    error: edgeTtsError
  } = useEdgeTTS()

  // Unified States
  const botSpeaking = edgeSpeaking || nativeSpeaking

  const stopBotSpeech = useCallback(() => {
    stopNativeSpeech()
    stopEdgeSpeech()
  }, [stopNativeSpeech, stopEdgeSpeech])

  // Handler for when STT yields final output
  const handleFinalSpeechResult = useCallback(async (transcriptText) => {
    if (!transcriptText.trim()) return
    
    // Stop any current bot speaking playback if the user starts talking
    stopBotSpeech()

    // 1. Add user message locally
    const userMsg = { role: 'user', content: transcriptText }
    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)
    setAppError(null)

    try {
      // 2. Transmit to backend
      const data = await sendChatMessage(transcriptText, sessionId)
      
      // 3. Receive response
      const botResponse = data.response
      
      // 4. Update messages
      setMessages(prev => [...prev, { role: 'assistant', content: botResponse }])
      
      // 5. Playback response automatically (Prefer SwarBot HD, fallback to Native)
      if (data.audio) {
        playEdgeSpeech(data.audio)
      } else {
        playNativeSpeech(botResponse)
      }

    } catch (e) {
      console.error(e)
      setAppError(e.message || 'Failed to get a response from the assistant.')
    } finally {
      setIsLoading(false)
    }
  }, [sessionId, stopBotSpeech, playEdgeSpeech, playNativeSpeech])

  // Initialize STT
  const { 
    isListening, 
    interimTranscript, 
    error: sttError, 
    isSupported: sttSupported,
    startListening, 
    stopListening 
  } = useSpeechRecognition({
    lang: sttLang,
    onFinalResult: handleFinalSpeechResult
  })

  // Synchronous SpeechSynthesis unlock helper triggered on user gesture (click event)
  const handleStartListening = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        // Pre-cancel any ongoing speech
        window.speechSynthesis.cancel()
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume()
        }
        
        // Trigger a tiny silent utterance synchronously to unlock the browser's audio engine
        const silentUtterance = new SpeechSynthesisUtterance('')
        silentUtterance.volume = 0
        window.speechSynthesis.speak(silentUtterance)
      } catch (e) {
        console.warn('Failed to pre-unlock SpeechSynthesis:', e)
      }
    }
    
    // Start microphone recording
    startListening()
  }, [startListening])

  // Synchronize hooks errors into main App Error bar
  useEffect(() => {
    if (sttError) setAppError(sttError)
  }, [sttError])

  useEffect(() => {
    if (nativeTtsError) setAppError(nativeTtsError)
  }, [nativeTtsError])

  useEffect(() => {
    if (edgeTtsError) setAppError(edgeTtsError)
  }, [edgeTtsError])

  // Clear/Reset entire Session
  const handleClearHistory = () => {
    stopBotSpeech()
    stopListening()
    setMessages([])
    setSessionId(generateSessionId()) // Fresh session resets FastAPI memory
    setAppError(null)
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto p-4 sm:p-6 gap-4">
      
      {/* App Header */}
      <Header 
        backendConnected={backendConnected}
        checkingHealth={checkingHealth}
        onReconnect={verifyBackendConnection}
        speechSupported={sttSupported}
      />

      {/* Main Conversation Stream */}
      <ChatWindow 
        messages={messages}
        isLoading={isLoading}
        botSpeaking={botSpeaking}
      />

      {/* Realtime voice transcription status */}
      <TranscriptPanel 
        isListening={isListening}
        interimTranscript={interimTranscript}
      />

      {/* Microphone Controls Panel */}
      <VoiceControls 
        isListening={isListening}
        startListening={handleStartListening}
        stopListening={stopListening}
        botSpeaking={botSpeaking}
        stopSpeaking={stopBotSpeech}
        currentLanguage={sttLang}
        onLanguageChange={setSttLang}
        onClearHistory={handleClearHistory}
        disabled={!sttSupported || isLoading}
      />

      {/* Status Bar */}
      <StatusBar 
        sttSupported={sttSupported}
        selectedVoice={selectedVoice}
        error={appError}
        onDismissError={() => setAppError(null)}
      />

    </div>
  )
}
