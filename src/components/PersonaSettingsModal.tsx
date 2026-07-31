import React, { useState } from 'react';
import { PlayerConfig, AgentPersona } from '../types';
import { PRESET_WHITE_PERSONAS, PRESET_BLACK_PERSONAS } from '../data/personas';
import { X, Sparkles, Sliders, Check } from 'lucide-react';

interface PersonaSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerConfig: PlayerConfig;
  onSavePlayerConfig: (config: PlayerConfig) => void;
}

export const PersonaSettingsModal: React.FC<PersonaSettingsModalProps> = ({
  isOpen,
  onClose,
  playerConfig,
  onSavePlayerConfig,
}) => {
  const [whitePersona, setWhitePersona] = useState<AgentPersona>({ ...playerConfig.white });
  const [blackPersona, setBlackPersona] = useState<AgentPersona>({ ...playerConfig.black });

  if (!isOpen) return null;

  const handleSave = () => {
    onSavePlayerConfig({
      white: whitePersona,
      black: blackPersona,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">AI Agent Persona Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* White Persona Selector */}
          <div className="space-y-3 bg-amber-950/20 p-4 rounded-xl border border-amber-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
                ♔ Player White Persona
              </span>
              <span className="text-xs text-slate-400">Aggressive / Offensive Style</span>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESET_WHITE_PERSONAS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setWhitePersona({ ...preset })}
                  className={`p-2.5 rounded-lg border text-left transition flex items-center justify-between ${
                    whitePersona.name === preset.name
                      ? 'bg-amber-900/40 border-amber-500 text-amber-200'
                      : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{preset.avatar}</span>
                    <span className="text-xs font-bold">{preset.name}</span>
                  </div>
                  {whitePersona.name === preset.name && <Check className="w-4 h-4 text-amber-400" />}
                </button>
              ))}
            </div>

            {/* System Prompt & Temp */}
            <div className="space-y-2 mt-3">
              <label className="text-xs font-semibold text-slate-300">System Instruction Prompt:</label>
              <textarea
                value={whitePersona.systemPrompt}
                onChange={(e) => setWhitePersona({ ...whitePersona, systemPrompt: e.target.value })}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-sans"
              />
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Creativity / Temperature: <strong className="text-amber-300">{whitePersona.temperature}</strong></span>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={whitePersona.temperature}
                  onChange={(e) => setWhitePersona({ ...whitePersona, temperature: parseFloat(e.target.value) })}
                  className="w-32 accent-amber-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Black Persona Selector */}
          <div className="space-y-3 bg-indigo-950/20 p-4 rounded-xl border border-indigo-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-indigo-300 flex items-center gap-1.5">
                ♚ Player Black Persona
              </span>
              <span className="text-xs text-slate-400">Defensive / Positional Style</span>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESET_BLACK_PERSONAS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setBlackPersona({ ...preset })}
                  className={`p-2.5 rounded-lg border text-left transition flex items-center justify-between ${
                    blackPersona.name === preset.name
                      ? 'bg-indigo-900/40 border-indigo-500 text-indigo-200'
                      : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{preset.avatar}</span>
                    <span className="text-xs font-bold">{preset.name}</span>
                  </div>
                  {blackPersona.name === preset.name && <Check className="w-4 h-4 text-indigo-400" />}
                </button>
              ))}
            </div>

            {/* System Prompt & Temp */}
            <div className="space-y-2 mt-3">
              <label className="text-xs font-semibold text-slate-300">System Instruction Prompt:</label>
              <textarea
                value={blackPersona.systemPrompt}
                onChange={(e) => setBlackPersona({ ...blackPersona, systemPrompt: e.target.value })}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
              />
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Creativity / Temperature: <strong className="text-indigo-300">{blackPersona.temperature}</strong></span>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={blackPersona.temperature}
                  onChange={(e) => setBlackPersona({ ...blackPersona, temperature: parseFloat(e.target.value) })}
                  className="w-32 accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white shadow-md transition"
          >
            Save Persona Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
