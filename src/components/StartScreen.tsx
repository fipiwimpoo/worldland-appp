import React, { useState, useEffect } from 'react';
import { getSaveSlots, deleteSave } from '../utils/saveSystem';
import { SaveSlotInfo } from '../types';
import { Trash2, Play, Plus, AlertTriangle, Clock, Settings } from 'lucide-react';
import { ApiSettingsModal } from './ApiSettings';

interface StartScreenProps {
  onLoadSave: (slotId: 1 | 2 | 3) => void;
  onNewGame: (slotId: 1 | 2 | 3) => void;
}

export default function StartScreen({ onLoadSave, onNewGame }: StartScreenProps) {
  const [slots, setSlots] = useState<SaveSlotInfo[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [slotToDelete, setSlotToDelete] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    refreshSlots();
  }, []);

  const refreshSlots = () => {
    setSlots(getSaveSlots());
  };

  const formatPlaytime = (seconds?: number) => {
    if (!seconds) return '0h 0m';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const formatDate = (ts?: number) => {
    if (!ts) return '';
    return new Date(ts).toLocaleString();
  };

  const handleDeleteClick = (slotId: 1 | 2 | 3, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlotToDelete(slotId);
  };

  const confirmDelete = () => {
    if (slotToDelete) {
      deleteSave(slotToDelete);
      refreshSlots();
      setSlotToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#e2e8f0] flex flex-col items-center justify-center p-6 bg-[url('https://images.unsplash.com/photo-1554247502-d95ed020ac92?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-0"></div>
      
      <div className="relative z-10 max-w-4xl w-full flex flex-col items-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#f3cf6d] to-[#d4af37] mb-2 font-sans tracking-tight text-center drop-shadow-lg">
          WoW RPG Textual
        </h1>
        <p className="text-[#94a3b8] mb-12 tracking-widest uppercase text-sm font-bold border-b border-[#d4af37]/30 pb-2">Selecciona una Partida</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {slots.map(slot => (
            <div key={slot.saveSlotId} className="w-full flex-1 min-h-[300px]">
              {slot.isEmpty ? (
                <button
                  onClick={() => onNewGame(slot.saveSlotId)}
                  className="w-full h-full border-2 border-dashed border-[#2d323d] hover:border-[#d4af37]/60 bg-[#161920]/80 hover:bg-[#1a1e27] rounded-xl flex flex-col items-center justify-center gap-4 transition-all group p-6 backdrop-blur"
                >
                  <div className="p-4 rounded-full bg-[#1e232d] group-hover:bg-[#d4af37]/20 transition-colors">
                    <Plus size={32} className="text-[#64748b] group-hover:text-[#d4af37]" />
                  </div>
                  <span className="font-bold text-[#94a3b8] group-hover:text-white uppercase tracking-wider">Nueva Partida</span>
                  <span className="text-xs text-[#64748b]">Slot {slot.saveSlotId}</span>
                </button>
              ) : slot.isCorrupted ? (
                <div className="w-full h-full border border-red-900/50 bg-red-950/20 rounded-xl flex flex-col items-center justify-center gap-4 p-6 relative overflow-hidden backdrop-blur">
                   <AlertTriangle size={32} className="text-red-500 mb-2" />
                   <span className="font-bold text-red-400 uppercase tracking-wider">Partida Dañada</span>
                   <span className="text-xs text-[#64748b]">Slot {slot.saveSlotId}</span>
                   <button 
                     onClick={(e) => handleDeleteClick(slot.saveSlotId, e)}
                     className="mt-4 flex items-center gap-2 bg-red-900/40 hover:bg-red-800 text-red-200 px-4 py-2 rounded text-sm transition-colors border border-red-500/30"
                   >
                     <Trash2 size={16} /> Borrar Partida
                   </button>
                </div>
              ) : (
                <div className="w-full h-full border border-[#2d323d] hover:border-[#d4af37]/40 bg-[#161920]/90 rounded-xl flex flex-col p-6 relative transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.1)] backdrop-blur group">
                  <div className="flex justify-between items-start mb-4 border-b border-[#2d323d] pb-4">
                    <div className="flex flex-col">
                      <span className="text-xs text-[#d4af37] font-bold uppercase tracking-widest mb-1">Slot {slot.saveSlotId}</span>
                      <h3 className="text-xl font-bold text-white font-sans">{slot.characterName}</h3>
                      <span className="text-xs text-[#94a3b8] mt-1">{slot.race} {slot.charClass} • Lvl {slot.level}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col gap-3 py-2">
                    <div className="flex justify-between items-center bg-[#0c0d10] p-2.5 rounded border border-[#1e232d]">
                      <span className="text-[10px] text-[#64748b] uppercase font-bold tracking-wider">Ubicación</span>
                      <span className="text-xs text-[#e2e8f0] font-semibold">{slot.locationName}</span>
                    </div>
                    
                    <div className="flex justify-between items-center p-2">
                      <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
                        <Clock size={12} /> {formatPlaytime(slot.playtimeSeconds)}
                      </div>
                      <div className="text-[10px] text-[#475569]">
                        {formatDate(slot.timestamp)}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t border-[#2d323d]">
                    <button 
                      onClick={() => onLoadSave(slot.saveSlotId)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#d4af37] to-[#f3cf6d] text-black font-bold uppercase tracking-wider text-xs py-3 rounded hover:brightness-110 transition-all font-sans"
                    >
                      <Play size={14} fill="currentColor" /> Continuar
                    </button>
                    <button 
                      onClick={(e) => handleDeleteClick(slot.saveSlotId, e)}
                      className="flex items-center justify-center p-3 text-[#64748b] hover:text-red-400 hover:bg-red-950/30 rounded border border-transparent hover:border-red-900/50 transition-colors"
                      title="Borrar partida"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-20">
        <button 
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#161920]/80 hover:bg-[#1e232d] border border-[#2d323d] hover:border-[#d4af37]/40 text-[#94a3b8] hover:text-[#d4af37] rounded-full transition-all backdrop-blur text-sm font-bold tracking-wider uppercase shadow-lg"
        >
          <Settings size={16} /> Ajustes API
        </button>
      </div>

      {showSettings && <ApiSettingsModal onClose={() => setShowSettings(false)} />}

      {slotToDelete !== null && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#161920] border border-red-900/50 rounded-xl max-w-sm w-full shadow-2xl overflow-hidden flex flex-col p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">¿Borrar Partida?</h2>
            <p className="text-[#94a3b8] text-sm mb-6">
              Estás a punto de borrar la partida del <strong className="text-white">Slot {slotToDelete}</strong>.<br />
              Esta acción es permanente y no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setSlotToDelete(null)}
                className="flex-1 py-2.5 px-4 bg-[#2d323d] hover:bg-[#3f4757] text-white rounded font-medium transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-2.5 px-4 bg-red-900/80 hover:bg-red-700 text-white border border-red-500/50 rounded font-bold transition-colors shadow-[0_0_15px_rgba(220,38,38,0.3)]"
              >
                Borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
