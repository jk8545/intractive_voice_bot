import React, { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import { MessageSquare, Sparkles, Mic } from 'lucide-react'

export default function ChatWindow({ messages, isLoading, botSpeaking }) {
  const bottomRef = useRef(null)

  // Auto-scroll to bottom of chat
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Get index of the last bot response in messages array to show speaking waves
  const getLastBotResponseIndex = () => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') {
        return i
      }
    }
    return -1
  }

  const lastBotIndex = getLastBotResponseIndex()

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 min-h-0 bg-slate-900/30 rounded-2xl border border-slate-800/40">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center p-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 animate-bounce duration-1000">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-100 mb-2">
            Welcome to SwarBot AI!
          </h2>
          <p className="text-sm text-slate-400 max-w-sm mb-8 leading-relaxed">
            I am a conversational voice bot. Press the microphone button below and speak in Hindi, Telugu, or mixed languages.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-md">
            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/50 hover:bg-slate-800/50 hover:border-indigo-500/30 transition-all text-left group cursor-pointer">
              <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wide flex items-center gap-1 mb-1">
                <Sparkles className="w-3 h-3" /> Hindi & Hinglish
              </span>
              <p className="text-xs font-semibold text-slate-300">
                "Namaste! Mujhe ek software demo chahiye."
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-900/50 hover:bg-slate-800/50 hover:border-purple-500/30 transition-all text-left group cursor-pointer">
              <span className="text-[10px] font-semibold text-purple-400 uppercase tracking-wide flex items-center gap-1 mb-1">
                <Sparkles className="w-3 h-3" /> Telugu & Telglish
              </span>
              <p className="text-xs font-semibold text-slate-300">
                "Namaskaram! Naku demo arrange chestara?"
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {messages.map((msg, index) => (
            <MessageBubble
              key={index}
              message={msg}
              isLatestBotResponse={index === lastBotIndex}
              botSpeaking={botSpeaking}
            />
          ))}
        </div>
      )}

      {/* Typing/Loading Indicator */}
      {isLoading && (
        <div className="flex w-full justify-start items-end gap-2.5 mb-4">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800/80 border border-slate-700/50 shadow-md">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
          </div>
          <div className="glass-panel border-indigo-500/10 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1.5 shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
