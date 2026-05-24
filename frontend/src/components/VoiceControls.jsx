import React from 'react'
import { Mic, MicOff, VolumeX, Trash2, Languages } from 'lucide-react'

export default function VoiceControls({
  isListening,
  startListening,
  stopListening,
  botSpeaking,
  stopSpeaking,
  currentLanguage,
  onLanguageChange,
  onClearHistory,
  disabled
}) {
  return (
    <div className="glass-panel w-full p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xl border border-slate-800/40">
      
      {/* Language Selector */}
      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className="flex items-center gap-1.5 text-indigo-400">
          <Languages className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            STT Mode
          </span>
        </div>
        <select
          value={currentLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
          disabled={isListening}
          className="flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold bg-slate-900 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50 transition-all"
        >
          <option value="hi-IN">🇮🇳 Hindi (हिन्दी + English)</option>
          <option value="te-IN">🇮🇳 Telugu (తెలుగు + English)</option>
          <option value="en-IN">🇮🇳 Mixed (Indian English)</option>
        </select>
      </div>

      {/* Main Microphone Button */}
      <div className="flex items-center justify-center gap-4">
        
        {/* Interrupt / Stop Speaking Button */}
        {botSpeaking && (
          <button
            onClick={stopSpeaking}
            className="p-3 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center shadow-lg hover:shadow-rose-500/20"
            title="Stop Assistant Voice Playback"
          >
            <VolumeX className="w-5 h-5" />
          </button>
        )}

        {/* Mic Toggle Button */}
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={disabled}
          className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${
            isListening 
              ? 'bg-rose-600 hover:bg-rose-500 text-white glow-rose scale-105' 
              : 'bg-gradient-to-tr from-indigo-600 via-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-xl glow-indigo hover:scale-105'
          }`}
          title={isListening ? 'Stop Recording' : 'Start Speaking'}
        >
          {isListening ? (
            <MicOff className="w-7 h-7" />
          ) : (
            <Mic className="w-7 h-7" />
          )}

          {/* Glowing pulse rings during listening */}
          {isListening && (
            <>
              <span className="absolute inset-0 rounded-full bg-rose-500/40 animate-ping-slow -z-10"></span>
              <span className="absolute inset-[-4px] rounded-full bg-rose-500/20 animate-pulse-slow -z-10"></span>
            </>
          )}
        </button>

        {/* Dummy container to keep balance when volume stop is not showing */}
        {botSpeaking && <div className="w-11"></div>}
      </div>

      {/* Clear/Reset button */}
      <div className="w-full md:w-auto flex justify-end">
        <button
          onClick={onClearHistory}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-semibold text-slate-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/5 transition-all"
          title="Reset conversation context memory"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset Session</span>
        </button>
      </div>

    </div>
  )
}
