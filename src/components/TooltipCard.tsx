import React, { useState } from 'react';
import { Info } from 'lucide-react';
import Markdown from 'react-markdown';

interface TooltipProps {
  title: string;
  type?: string;
  level?: number;
  cost?: string;
  description: string;
  children: React.ReactNode;
}

export function TooltipCard({ title, type, level, cost, description, children }: TooltipProps) {
  const [show, setShow] = useState(false);

  return (
    <div 
      className="relative flex items-center"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div className="absolute z-[100] left-0 top-full mt-2 w-72 md:w-80 bg-[#0c0d10] border border-[#d4af37]/40 rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.9)] pointer-events-none p-4 transform animate-fade-in text-left">
          
          <div className="border-b border-[#2d323d] pb-2 mb-3">
             <h4 className="text-white font-black tracking-wide text-sm mb-1">{title}</h4>
             <div className="flex justify-between items-center text-[10px] uppercase font-bold text-[#f3cf6d] tracking-wider">
                <span>{type || 'Rasgo'}</span>
                {level && <span>Nivel {level}</span>}
             </div>
             {cost && (
               <div className="text-[10px] text-purple-400 font-bold mt-1 tracking-wider uppercase">Costo: {cost}</div>
             )}
          </div>
          
          <div className="text-xs text-[#94a3b8] leading-relaxed markdown-body prose prose-invert max-w-none">
             <Markdown>{description}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
}
