import React, { useState, useEffect } from 'react';
import { Key, Save, Trash2, CheckCircle, XCircle, Settings, X, Globe, User } from 'lucide-react';
import { getRawBudgetStorage, resetBudget } from '../utils/budgetManager';

interface ApiSettingsProps {
  onClose: () => void;
}

export const SETTINGS_KEY = 'wow_rpg_api_settings';

export interface ApiSettingsData {
  usePersonalKey: boolean;
  apiKey: string;
  model: string;
  dailyLimit: number;
}

export function getApiSettings(): ApiSettingsData {
  const data = localStorage.getItem(SETTINGS_KEY);
  if (data) {
    return JSON.parse(data);
  }
  return {
    usePersonalKey: false,
    apiKey: '',
    model: 'gemini-3.1-flash-lite',
    dailyLimit: 1500
  };
}

export function setApiSettings(settings: ApiSettingsData) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function ApiSettingsModal({ onClose }: ApiSettingsProps) {
  const [settings, setSettingsState] = useState<ApiSettingsData>(getApiSettings());
  const [testResult, setTestResult] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMsg, setTestMsg] = useState('');

  const handleChange = (field: keyof ApiSettingsData, value: any) => {
    setSettingsState(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setApiSettings(settings);
    // Force budget reset when settings clearly change
    resetBudget();
    alert('Ajustes guardados correctamente. El presupuesto local se ha reiniciado.');
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm('¿Borrar API Key personal?')) {
      const newSettings = { ...settings, usePersonalKey: false, apiKey: '' };
      setSettingsState(newSettings);
      setApiSettings(newSettings);
      resetBudget();
    }
  };

  const testConnection = async () => {
    if (!settings.apiKey) {
      setTestResult('error');
      setTestMsg('Falta la API Key.');
      return;
    }
    setTestResult('testing');
    try {
      const res = await fetch('/api/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: settings.apiKey,
          model: settings.model
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Test failed');
      }
      setTestResult('success');
      setTestMsg('Conexión exitosa. API Key válida.');
    } catch (e: any) {
      setTestResult('error');
      setTestMsg(e.message || 'Error de conexión');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#161920] border border-[#2d323d] rounded-xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-[#2d323d] bg-[#1e232d]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings size={20} className="text-[#f3cf6d]" /> Ajustes de API
          </h2>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 text-sm text-[#cbd5e1] space-y-6">
          <p>
            Para evitar consumir la cuota global compartida del proyecto, puedes configurar tu propia <strong>API Key de Gemini</strong>. Esta clave solo se guarda en el almacenamiento local de tu navegador y nunca se expone.
          </p>

          <div className="flex gap-2 p-1 bg-[#0c0d10] rounded-lg border border-[#2d323d]">
            <button
              onClick={() => handleChange('usePersonalKey', false)}
              className={`flex-1 py-2 px-3 rounded flex items-center justify-center gap-2 font-medium transition-colors ${!settings.usePersonalKey ? 'bg-[#2d323d] text-white' : 'text-[#64748b] hover:text-[#94a3b8]'}`}
            >
              <Globe size={16} /> Global del Proyecto
            </button>
            <button
              onClick={() => handleChange('usePersonalKey', true)}
              className={`flex-1 py-2 px-3 rounded flex items-center justify-center gap-2 font-medium transition-colors ${settings.usePersonalKey ? 'bg-[#d4af37]/20 text-[#f3cf6d] border border-[#d4af37]/50' : 'text-[#64748b] hover:text-[#94a3b8]'}`}
            >
              <User size={16} /> Personal Local
            </button>
          </div>

          {settings.usePersonalKey && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase text-[#94a3b8]">API Key de Gemini</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key size={14} className="text-[#64748b]" />
                  </div>
                  <input
                    type="password"
                    value={settings.apiKey}
                    onChange={e => handleChange('apiKey', e.target.value)}
                    placeholder="AIza..."
                    className="w-full bg-[#0c0d10] border border-[#2d323d] rounded-lg pl-9 pr-4 py-2.5 text-white focus:border-[#d4af37] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase text-[#94a3b8]">Modelo a usar</label>
                <select
                  value={settings.model}
                  onChange={e => handleChange('model', e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#2d323d] rounded-lg px-4 py-2.5 text-white focus:border-[#d4af37] focus:outline-none transition-colors appearance-none"
                >
                  <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Recomendado/Gratis)</option>
                  <option value="gemini-3.5-flash">gemini-3.5-flash (Inteligente)</option>
                  <option value="gemini-2.0-flash-thinking-exp-01-21">gemini-2.0-flash-thinking (Lento pero muy listo)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (Avanzado)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase text-[#94a3b8]">Límite diario de seguridad (Requests)</label>
                <input
                  type="number"
                  value={settings.dailyLimit}
                  onChange={e => handleChange('dailyLimit', parseInt(e.target.value) || 0)}
                  className="w-full bg-[#0c0d10] border border-[#2d323d] rounded-lg px-4 py-2.5 text-white focus:border-[#d4af37] focus:outline-none transition-colors"
                  min="0"
                  max="1500"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  onClick={testConnection}
                  disabled={testResult === 'testing' || !settings.apiKey}
                  className="flex items-center gap-2 px-4 py-2 bg-[#2d323d] hover:bg-[#3f4757] text-[#e2e8f0] rounded text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {testResult === 'testing' ? <Settings size={16} className="animate-spin" /> : <Globe size={16} />}
                  Probar Conexión
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 p-2 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                  title="Borrar Key"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {testResult !== 'idle' && (
                <div className={`p-3 rounded text-sm border flex items-start gap-2 ${testResult === 'testing' ? 'bg-blue-900/20 border-blue-800 text-blue-200' : testResult === 'success' ? 'bg-green-900/20 border-green-800 text-green-200' : 'bg-red-900/20 border-red-800 text-red-200'}`}>
                  {testResult === 'success' ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : testResult === 'error' ? <XCircle size={16} className="shrink-0 mt-0.5" /> : null}
                  <span className="leading-snug">{testMsg}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#2d323d] bg-[#1e232d] flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2 text-[#94a3b8] hover:text-white font-medium transition-colors">
            Cancelar
          </button>
          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 bg-[#d4af37] hover:bg-[#f3cf6d] text-black rounded font-bold transition-colors">
            <Save size={16} /> Guardar Ajustes
          </button>
        </div>
      </div>
    </div>
  );
}
