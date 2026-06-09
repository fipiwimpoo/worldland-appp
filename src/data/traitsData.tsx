import React from 'react';
import { Flame, Zap, Shield, Star, Moon, Activity, Swords, Wind, Droplet, Mountain, Eye, Move } from 'lucide-react';

export const getRacialTraits = (race: string) => {
  const traits = [];
  if (race === 'Orc') traits.push({ name: 'Furia Sangrienta', icon: <Flame size={12} />, desc: 'Aumenta el poder de ataque temporalmente.' });
  if (race === 'Human') traits.push({ name: 'El Espíritu Humano', icon: <Star size={12} />, desc: 'Ganas más reputación y espíritu.' });
  if (race === 'Night Elf') traits.push({ name: 'Fusión con Sombras', icon: <Moon size={12} />, desc: 'Te fundes en las sombras al instante.' });
  if (race === 'Tauren') traits.push({ name: 'Pisotón de Guerra', icon: <Activity size={12} />, desc: 'Aturde a los enemigos cercanos brevemente.' });
  if (race === 'Troll') traits.push({ name: 'Rabiar', icon: <Zap size={12} />, desc: 'Aumenta la velocidad de ataque y lanzamiento.' });
  if (race === 'Forsaken') traits.push({ name: 'Voluntad Renegada', icon: <Shield size={12} />, desc: 'Inmunidad temporal a los efectos de Miedo.' });
  return traits;
};

export const getClassTraits = (charClass: string, level: number, attunement?: string) => {
  const traits = [];
  if (charClass === 'Shaman') {
    if (level >= 1) {
      traits.push({ name: 'Kalimag', icon: <Wind size={12}/>, desc: 'Conoces el idioma de los elementales. Puedes usarlo para dejar mensajes ocultos en rocas o agua.' });
      traits.push({ name: 'Lanzamiento de Conjuros', icon: <Zap size={12}/>, desc: 'Manifiestas los elementos como conjuros.' });
    }
    if (level >= 2) {
      traits.push({ name: `Totemista (${level >= 18 ? 4 : level >= 10 ? 3 : 2}/descanso)`, icon: <Mountain size={12}/>, desc: 'Acción adicional para canalizar fuerzas elementales en un tótem corto.' });
      traits.push({ name: `Sintonización Elemental: ${attunement || 'Ninguna'}`, icon: <Flame size={12}/>, desc: 'Ganas resistencias, poderes de tótem y bonificaciones según el elemento.' });
    }
    if (level >= 3) {
      traits.push({ name: 'Vínculo Chamánico', icon: <Droplet size={12}/>, desc: 'Formas un vínculo con los elementos (Elemental, Mejora o Restauración).' });
    }
    if (level >= 4) {
      traits.push({ name: 'Mejora de Característica', icon: <Activity size={12}/>, desc: 'Puedes incrementar tus puntuaciones de característica.' });
    }
  } else {
    // Otros rasgos simulados
    if (charClass === 'Mage') traits.push({ name: 'Bola de Fuego', icon: <Zap size={12} />, desc: 'Lanza una bola ardiente de daño masivo.' });
    if (charClass === 'Warrior') traits.push({ name: 'Cargar', icon: <Swords size={12} />, desc: 'Acorta la distancia rápidamente y aturde.' });
  }

  if (traits.length <= 1) {
     traits.push({ name: 'Ataque Básico', icon: <Swords size={12} />, desc: 'Ataque regular cuerpo a cuerpo o a distancia.'});
  }
  return traits;
};

export const getBindingTraits = (charClass: string, level: number, binding?: string) => {
  const traits = [];
  if (charClass === 'Shaman' && binding === 'Enhancement') {
    if (level >= 3) {
      traits.push({ name: 'Puntos Maelstrom', icon: <Zap size={12}/>, desc: 'Canalizas estas fuerzas en golpes de arma.' });
      traits.push({ name: 'Llamado Marcial', icon: <Swords size={12}/>, desc: 'Eres un combatiente cuerpo a cuerpo competente, proficiente con armas marciales.' });
    }
  }
  if (charClass === 'Shaman' && binding === 'Elemental') {
     if (level >= 3) {
       traits.push({ name: 'Furia Elemental', icon: <Flame size={12}/>, desc: 'Sustituyes daño con otro elemento.' });
     }
  }
  if (charClass === 'Shaman' && binding === 'Restoration') {
     if (level >= 3) {
       traits.push({ name: 'Guía Ancestral', icon: <Activity size={12}/>, desc: 'Tus hechizos de sanación están guiados por los ancestros.' });
     }
  }
  return traits;
};
