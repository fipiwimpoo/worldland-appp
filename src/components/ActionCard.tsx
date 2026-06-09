import React from 'react';
import Markdown from 'react-markdown';
import { getIconUrl } from '../data/wowIconMap';

interface ActionCardProps {
  iconKey: string;
  title: string;
  subtitle?: string;
  cost?: string;
  usage?: string;
  range?: string;
  duration?: string;
  components?: string;
  save?: string;
  effect: string;
  scaling?: string;
}

export function ActionCard({
  iconKey,
  title,
  subtitle,
  cost,
  usage,
  range,
  duration,
  components,
  save,
  effect,
  scaling
}: ActionCardProps) {
  const iconUrl = getIconUrl(iconKey);

  return (
    <div className="bg-[#0c0d10] rounded-lg border border-[#2d323d] shadow-md flex flex-col overflow-hidden text-left h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#161920] to-[#0c0d10] p-3 border-b border-[#2d323d] flex items-center gap-3">
        <img 
          src={iconUrl} 
          alt={title} 
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://wow.zamimg.com/images/wow/icons/large/inv_misc_questionmark.jpg';
          }}
          className="w-10 h-10 rounded border border-[#3f4756] shadow-inner flex-shrink-0"
        />
        <div className="flex-1">
          <h4 className="font-bold text-white text-sm tracking-wide">{title}</h4>
          {subtitle && (
            <span className="text-[10px] text-[#94a3b8] tracking-widest uppercase block mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Meta tags */}
      {(cost || usage || range || duration || save || components) && (
        <div className="bg-[#161920] border-b border-[#2d323d] p-3 grid grid-cols-2 gap-y-2 gap-x-4 text-[10px]">
          {cost && (
            <div className="flex flex-col">
              <span className="text-[#64748b] uppercase font-bold">Costo</span>
              <span className="text-purple-400 font-bold">{cost}</span>
            </div>
          )}
          {usage && (
            <div className="flex flex-col">
              <span className="text-[#64748b] uppercase font-bold">Lanzamiento/Uso</span>
              <span className="text-[#e2e8f0]">{usage}</span>
            </div>
          )}
          {range && (
            <div className="flex flex-col">
              <span className="text-[#64748b] uppercase font-bold">Alcance</span>
              <span className="text-[#e2e8f0]">{range}</span>
            </div>
          )}
          {duration && (
            <div className="flex flex-col">
              <span className="text-[#64748b] uppercase font-bold">Duración</span>
              <span className="text-[#e2e8f0]">{duration}</span>
            </div>
          )}
          {components && (
            <div className="flex flex-col">
              <span className="text-[#64748b] uppercase font-bold">Componentes</span>
              <span className="text-[#e2e8f0]">{components}</span>
            </div>
          )}
          {save && save !== '-' && (
            <div className="flex flex-col">
              <span className="text-[#64748b] uppercase font-bold">Salvación</span>
              <span className="text-red-400 font-bold">{save}</span>
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="text-xs text-[#cbd5e1] leading-relaxed mb-4 flex-1">
          <Markdown>{effect}</Markdown>
        </div>
        
        {scaling && (
          <div className="bg-[#1e232d]/40 p-3 rounded border border-[#2d323d] text-xs mt-auto">
             <span className="text-[#34d399] font-bold block mb-1">Escalado:</span>
             <span className="text-[#94a3b8]">{scaling}</span>
          </div>
        )}
      </div>
    </div>
  );
}
