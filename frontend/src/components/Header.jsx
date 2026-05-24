import React, { useState } from 'react'
import { Settings, RefreshCw, Cpu, Activity } from 'lucide-react'
import { getApiBaseUrl, setApiBaseUrl } from '../services/api'

export default function Header({ backendConnected, checkingHealth, onReconnect, speechSupported }) {
  const [showSettings, setShowSettings] = useState(false)
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl())

  const handleSaveSettings = (e) => {
    e.preventDefault()
    setApiBaseUrl(apiUrl)
    setShowSettings(false)
    onReconnect()
  }

  return (
    <header className="relative w-full z-30">
      <div className="glass-panel w-full px-6 py-4 flex items-center justify-between shadow-2xl rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/20">
            <Cpu className="w-5 h-5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-900 animate-pulse"></span>
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight tracking-wide bg-gradient-to-r from-indigo-200 via-slate-100 to-pink-200 bg-clip-text text-transparent">
              SwarBot AI
            </h1>
            <p className="text-xs text-slate-400 font-medium">
              Multilingual Support • हिन्दी • తెలుగు • English
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Connection Status Badge */}
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide border transition-all duration-300 ${
              backendConnected 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              <Activity className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
              <span>{backendConnected ? 'API Connected' : 'API Disconnected'}</span>
            </div>
            
            <button 
              onClick={onReconnect}
              title="Refresh Connection"
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/50 text-slate-300 hover:text-white transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${checkingHealth ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Settings Button */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-xl border transition-all ${
              showSettings 
                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' 
                : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700/50 text-slate-300 hover:text-white'
            }`}
            title="Configure Backend Connection"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Settings Modal (Dropdown Panel) */}
      {showSettings && (
        <div className="absolute right-0 mt-3 w-80 p-5 rounded-2xl glass-panel-heavy shadow-2xl border border-slate-700/80 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <h3 className="font-display font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-400" />
            Connection Settings
          </h3>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Backend API Base URL
              </label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://localhost:8000"
                className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                For ngrok, paste the HTTPS tunnel URL (e.g. <code>https://xxxx.ngrok-free.app</code>).
              </p>
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setApiUrl(getApiBaseUrl())
                  setShowSettings(false)
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex items-center gap-1 shadow-lg shadow-indigo-600/20"
              >
                Apply URL
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  )
}
