import React from 'react'
import { AlertCircle, Volume2, Info } from 'lucide-react'

export default function StatusBar({ 
  sttSupported, 
  selectedVoice, 
  error, 
  onDismissError 
}) {
  return (
    <div className="w-full space-y-3">
      
      {/* Dynamic Error Banner */}
      {error && (
        <div className="w-full px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 text-rose-400 animate-in slide-in-from-bottom-2 duration-300">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div className="flex-1 flex items-center justify-between gap-4">
            <p className="text-xs font-semibold leading-normal">
              {error}
            </p>
            {onDismissError && (
              <button 
                onClick={onDismissError}
                className="text-[10px] uppercase font-bold hover:underline tracking-wider"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {/* Static Info Status */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-900/40 border border-slate-800/40 text-[10px] font-semibold text-slate-500 tracking-wide">
        
        {/* STT Status */}
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>STT: {sttSupported ? 'SpeechRecognition Ready' : 'Browser Unsuitable'}</span>
        </div>

        {/* TTS Status */}
        <div className="flex items-center gap-1.5 text-purple-400">
          <Volume2 className="w-3.5 h-3.5 animate-pulse" />
          <span>TTS: SwarBot HD (Microsoft Neural)</span>
        </div>

        {/* System Time / Mode */}
        <div className="flex items-center gap-1 text-slate-500/80">
          <span>Mode: Demo (Memory Cap: 10)</span>
        </div>

      </div>
    </div>
  )
}
