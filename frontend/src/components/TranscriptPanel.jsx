import React from 'react'
import { AudioLines } from 'lucide-react'

export default function TranscriptPanel({ isListening, interimTranscript }) {
  return (
    <div className="w-full">
      {isListening && (
        <div className="w-full p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex items-start gap-3 animate-in fade-in duration-300">
          <div className="flex items-center justify-center p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <AudioLines className="w-4 h-4 animate-pulse" />
          </div>
          
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-indigo-400">
                Listening Live
              </span>
              
              {/* Speaking Visualizer Wave */}
              <div className="flex items-center gap-0.5 h-3.5">
                <span className="wave-bar !h-3 !w-[2px]"></span>
                <span className="wave-bar !h-3 !w-[2px] delay-75"></span>
                <span className="wave-bar !h-3 !w-[2px] delay-150"></span>
                <span className="wave-bar !h-3 !w-[2px] delay-225"></span>
              </div>
            </div>

            <p className="text-sm font-medium text-indigo-200 italic leading-relaxed">
              {interimTranscript || 'Listening for your voice...'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
