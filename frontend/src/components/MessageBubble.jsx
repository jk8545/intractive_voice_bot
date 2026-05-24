import React from 'react'
import { User, Cpu, Volume2 } from 'lucide-react'

export default function MessageBubble({ message, isLatestBotResponse, botSpeaking }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex w-full mb-4 items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      
      {/* Bot Icon */}
      {!isUser && (
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800/80 border border-slate-700/50 shadow-md flex-shrink-0 mb-1">
          <Cpu className="w-4 h-4 text-indigo-400" />
        </div>
      )}

      {/* Bubble Container */}
      <div className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-lg ${
        isUser 
          ? 'bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-600 text-white rounded-br-none glow-indigo' 
          : 'glass-panel border-indigo-500/10 text-slate-100 rounded-bl-none'
      }`}>
        {/* User / Bot Tag */}
        <div className="flex items-center justify-between gap-4 mb-1">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
            {isUser ? 'User' : 'SwarBot'}
          </span>
          
          {/* Speaking Indicator on Assistant bubble */}
          {!isUser && isLatestBotResponse && botSpeaking && (
            <div className="flex items-center gap-1 text-indigo-400">
              <span className="text-[10px] font-medium tracking-wide">Speaking...</span>
              <Volume2 className="w-3.5 h-3.5 animate-pulse" />
            </div>
          )}
        </div>

        {/* Message Content */}
        <p className="text-sm font-medium leading-relaxed whitespace-pre-line tracking-wide">
          {message.content}
        </p>

        {/* Mini Speaking Wave if bot is speaking this latest message */}
        {!isUser && isLatestBotResponse && botSpeaking && (
          <div className="flex items-center gap-0.5 mt-2 h-4 justify-start">
            <span className="wave-bar !h-3 !w-[2px]"></span>
            <span className="wave-bar !h-3 !w-[2px] delay-75"></span>
            <span className="wave-bar !h-3 !w-[2px] delay-150"></span>
            <span className="wave-bar !h-3 !w-[2px] delay-225"></span>
          </div>
        )}
      </div>

      {/* User Icon */}
      {isUser && (
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 border border-indigo-500 shadow-md shadow-indigo-600/10 flex-shrink-0 mb-1">
          <User className="w-4 h-4 text-white" />
        </div>
      )}

    </div>
  )
}
