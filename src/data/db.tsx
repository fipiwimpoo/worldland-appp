import React from 'react';
import { shamanSpells } from './shamanSpells';
import { Flame, Zap, Droplet, Mountain, Wind, Hammer, Crosshair, Sword, Info } from 'lucide-react';

export const attunementsDatabase = {
  Air: {
    id: 'Air',
    name: 'Aire',
    iconKey: 'AttunementAir',
    passive: 'Tu velocidad de movimiento aumenta en 5 pies y puedes sumar tu bonificador de competencia a tu iniciativa.',
    resistance: 'Resistencia al daño de relámpago (Nvl 9).',
    totemPower: {
      name: 'Grace of Air',
      iconKey: 'GraceOfAir',
      desc: 'Puedes activar el tótem cuando una criatura a 15 pies realiza una tirada de salvación o prueba de Destreza, otorgándole ventaja en la tirada.'
    }
  },
  Earth: {
    id: 'Earth',
    name: 'Tierra',
    iconKey: 'AttunementEarth',
    passive: 'Ganas proficiencia en tiradas de salvación de Constitución.',
    resistance: 'Resistencia al daño de ácido (Nvl 9).',
    totemPower: {
      name: 'Strength of Earth',
      iconKey: 'StrengthOfEarth',
      desc: 'Puedes activar el tótem cuando una criatura a 15 pies realiza una tirada de salvación o prueba de Fuerza, otorgándole ventaja en la tirada.'
    }
  },
  Fire: {
    id: 'Fire',
    name: 'Fuego',
    iconKey: 'AttunementFire',
    passive: 'Cuando impactas a una criatura con un ataque que no puede alcanzar a más de un objetivo, puedes infligir daño adicional de fuego igual a tu bonificador de competencia. Puedes usar esto una vez por turno.',
    resistance: 'Resistencia al daño de fuego (Nvl 9).',
    totemPower: {
      name: 'Flametongue',
      iconKey: 'Flametongue',
      desc: 'Puedes activar el tótem cuando una criatura a 15 pies realiza una tirada de salvación o prueba de Carisma, otorgándole ventaja en la tirada.'
    }
  },
  Water: {
    id: 'Water',
    name: 'Agua',
    iconKey: 'AttunementWater',
    passive: 'Conoces un número adicional de hechizos de chamán de nivel 1 o superior igual a tu bonificador de competencia.',
    resistance: 'Resistencia al daño de frío (Nvl 9).',
    totemPower: {
      name: 'Cleansing Stream',
      iconKey: 'CleansingStream',
      desc: 'Puedes activar el tótem cuando una criatura a 15 pies realiza una tirada de salvación o prueba de Sabiduría, otorgándole ventaja en la tirada.'
    }
  }
};

export const bindingsDatabase = {
  Elemental: {
    id: 'Elemental',
    name: 'Elemental',
    iconKey: 'BindingElemental',
    desc: 'Canalizas la energía volátil del Plano Elemental en ráfagas mágicas destructivas.',
    traits: [
      {
        level: 3,
        name: 'Poder de Tótem: Tranquil Mind',
        iconKey: 'TranquilMind',
        desc: 'Puedes activar el tótem cuando una criatura a 15 pies es forzada a hacer una salvación de Constitución para mantener concentración, dándole ventaja.'
      },
      {
        level: 3,
        name: 'Furia Elemental',
        iconKey: 'ElementalFury',
        desc: 'Cuando lanzas un hechizo que causa daño de ácido, frío, fuego, relámpago o trueno, puedes sustituir ese tipo de daño por otro de la lista (solo un cambio por hechizo).'
      },
      {
        level: 6,
        name: 'Eco de los Elementos',
        iconKey: 'EchoOfTheElements',
        desc: 'Cuando tiras daño para un hechizo de chamán, puedes volver a tirar un número de dados igual a tu modificador de Sabiduría y usar cualquier resultado. Usos por descanso largo igual a mod de Sabiduría.'
      }
    ]
  },
  Enhancement: {
    id: 'Enhancement',
    name: 'Mejora',
    iconKey: 'BindingEnhancement',
    desc: 'Vinculado a la naturaleza y sus fuerzas en combate físico, usando energías elementales y combatiendo de cerca.',
    traits: [
      {
         level: 3,
         name: 'Poder de Tótem: Windfury',
         iconKey: 'WindfuryTotem',
         desc: 'Puedes activar el tótem cuando una criatura a 15 pies falla un ataque de arma cuerpo a cuerpo, permitiéndole intentar inmediatamente el mismo ataque contra el objetivo.'
      },
      {
         level: 3,
         name: 'Proficiencia Adicional y Llamado Marcial',
         iconKey: 'MartialCalling',
         desc: 'Proficiencia con armas marciales. Puedes usarlas como foco lanzador de hechizos. Usas tabla de lanzamiento de Mejora (Half-caster).'
      },
      {
         level: 3,
         name: 'Maelstrom y Weapon Strikes',
         iconKey: 'MaelstromWeapon',
         desc: 'Ganas Maelstrom Points (mitad del nivel de Chamán). Los gastas para potenciar ataques mediante Weapon Strikes. Aprendes 2 strikes a nivel 3.'
      },
      {
         level: 6,
         name: 'Ataque Adicional',
         iconKey: 'ExtraAttack',
         desc: 'Puedes atacar dos veces, en lugar de una, cada vez que realizas la acción de Atacar en tu turno.'
      }
    ]
  },
  Restoration: {
    id: 'Restoration',
    name: 'Restauración',
    iconKey: 'BindingRestoration',
    desc: 'Profunda conexión espiritual con el agua, buscando curar y restaurar la vida buscando el balance.',
    traits: [
      {
        level: 3,
        name: 'Poder de Tótem: Riptide',
        iconKey: 'Riptide',
        desc: 'Puedes activar el tótem cuando una criatura a 15 pies lanza un hechizo o habilidad que cura, provocando que tu tótem bañe a una criatura a 15 pies curándola igual a tu mod de Sabiduría.'
      },
      {
        level: 3,
        name: 'Guía Ancestral',
        iconKey: 'AncestralGuidance',
        desc: 'Cada vez que usas un hechizo de nivel 1 o superior para curar y tiras 1 o 2, puedes volver a tirar el dado y debes usar el segundo resultado.'
      },
      {
        level: 6,
        name: 'Fuerzas Anuladoras',
        iconKey: 'NullifyingForces',
        desc: 'Cuando curas a un objetivo, puedes intentar terminar un efecto de hechizo sobre él. Automático si es nivel menor o igual, sino chequeo de Sabiduría.'
      }
    ]
  }
};

export const weaponStrikesDatabase = {
  Bouldering: { id: 'Bouldering', name: 'Bouldering Strike', cost: 1, reqLevel: 3, actionType: 'Al impactar con ataque de arma', save: 'Fuerza', desc: 'Cuando impactas con un ataque de arma, puedes gastar 1 punto de Maelstrom. El objetivo debe realizar una tirada de salvación de Fuerza. Si falla, es empujado 15 pies directamente lejos de ti.' },
  ElementalLash: { id: 'ElementalLash', name: 'Elemental Lash', cost: 1, reqLevel: 3, actionType: 'Al impactar con ataque de arma', save: 'Destreza', desc: 'Cuando impactas con un ataque de arma, puedes gastar 1 punto de Maelstrom para azotar con los elementos a otra criatura de tu elección a 15 pies del objetivo primario. Esa criatura debe superar una salvación de Destreza o recibir 1d10 del tipo de daño de tu Sintonización Elemental.' },
  ElementalStrike: { id: 'ElementalStrike', name: 'Elemental Strike', cost: 1, reqLevel: 3, actionType: 'Al realizar la acción de ataque', save: '-', desc: 'Cuando tomas la acción de Atacar, puedes gastar 1 punto de Maelstrom para envolver tus ataques en el elemento de tu Sintonización hasta el final de tu turno. Cada ataque inflige 1d4 de daño adicional de dicho elemento. Puedes usar esto en combinación con otro Strike distinto.' },
  Frostbrand: { id: 'Frostbrand', name: 'Frostbrand', cost: 1, reqLevel: 3, actionType: 'Al impactar con ataque de arma', save: 'Constitución', desc: 'Cuando impactas con un ataque de arma, puedes gastar 1 punto de Maelstrom. El objetivo debe superar una salvación de Constitución o sufrir desventaja en todos los ataques de arma que realice hasta el final de su siguiente turno.' },
  Rockbite: { id: 'Rockbite', name: 'Rockbite', cost: 1, reqLevel: 3, actionType: 'Al impactar con ataque de arma', save: 'Fuerza', desc: 'Cuando impactas con un ataque de arma, puedes gastar 1 punto de Maelstrom para internar un golpe apedreado. El objetivo debe superar una salvación de Fuerza o caer derribado (Prone).' },
  Stormstrike: { id: 'Stormstrike', name: 'Stormstrike', cost: 1, reqLevel: 3, actionType: 'Al impactar con ataque de arma', save: 'Constitución', desc: 'Cuando impactas con un ataque de arma, puedes gastar 1 punto de Maelstrom para quebrar al enemigo con relámpagos. El objetivo debe superar una tirada de salvación de Constitución. Si falla, no puede usar reacciones hasta el inicio de tu siguiente turno.' },
  Crashing: { id: 'Crashing', name: 'Crashing Strike', cost: 3, reqLevel: 7, actionType: 'Al impactar con ataque de arma', save: 'Constitución', desc: 'Requiere Nivel 7. Cuando impactas con un ataque de arma, puedes gastar 3 puntos de Maelstrom. El objetivo debe superar una salvación de Constitución o quedar incapacitado hasta el inicio de tu próximo turno.' }
};

export const spellsDatabase = {
  LightningShield: {
    id: 'LightningShield',
    name: 'Lightning Shield',
    level: 1,
    school: 'Abjuración',
    castTime: '1 acción adicional',
    range: '60 pies',
    components: 'S',
    duration: 'Concentración, hasta 10 minutos',
    cost: '1 Spell Slot de nivel 1 o superior',
    desc: 'Llamas al elemento del aire y rodeas a un aliado dentro del alcance con un campo de electricidad crepitante.\nHasta que el hechizo termine, el objetivo obtiene +1 a la CA.\nCuando una criatura lo impacta con un ataque cuerpo a cuerpo, esa criatura recibe 1d4 de daño de relámpago.',
    higherLevels: 'Cuando lanzas este hechizo usando un slot de nivel 2 o superior, el daño aumenta en 1d4 por cada nivel de slot por encima del primero.'
  },
  LightningBlast: {
    id: 'LightningBlast',
    name: 'Lightning Blast',
    level: 0,
    school: 'Evocación',
    castTime: '1 acción',
    range: '60 pies',
    components: 'S',
    duration: 'Instantáneo',
    cost: '-',
    desc: 'Un arco de relámpago sale de tus manos hacia una criatura dentro del alcance. Realiza un ataque de hechizo a distancia. En un éxito, el objetivo recibe 1d8 daño de relámpago. Si el objetivo viste armadura de metal, recibe 1d12 en su lugar.',
    higherLevels: 'El daño base aumenta en 1d8 (o 1d12) a nivel 5, 11 y 17.'
  },
  InvokeElements: {
    id: 'InvokeElements',
    name: 'Invoke Elements',
    level: 0,
    school: 'Transmutación',
    castTime: '1 acción',
    range: '30 pies',
    components: 'V, S',
    duration: 'Hasta 1 minuto',
    cost: '-',
    desc: 'Invocas un efecto elemental menor (tierra, fuego, agua o aire) a tu elección. Puedes crear un temblor inocuo, encender o apagar llamas pequeñas (hachones, velas), condensar agua en el aire para llenar un vaso, o crear una ráfaga de viento fuerte que cierre puertas o apague antorchas.',
  },
  Frostbite: {
    id: 'Frostbite',
    name: 'Frostbite',
    level: 0,
    school: 'Evocación',
    castTime: '1 acción',
    range: '60 pies',
    components: 'V, S',
    duration: 'Instantáneo',
    cost: '-',
    desc: 'Causas que un frío entumecedor se forme en una criatura a la vista. El objetivo debe hacer una salvación de Constitución. Si falla, recibe 1d6 daño de frío y tiene desventaja en su próximo ataque de arma antes del final de su siguiente turno.',
    higherLevels: 'El daño base aumenta en 1d6 a nivel 5, 11 y 17.'
  },
  ProduceFlame: {
    id: 'ProduceFlame',
    name: 'Produce Flame',
    level: 0,
    school: 'Evocación',
    castTime: '1 acción',
    range: '30 pies',
    components: 'V, S',
    duration: '10 minutos',
    cost: '-',
    desc: 'Una llama parpadeante aparece en tu mano. Emite luz brillante a 10 pies y tenue otros 10 pies. No te lastima. Puedes usar tu acción para lanzar esta llama a un objetivo, realizando un ataque mágico a distancia, causando 1d8 daño de fuego si aciertas.',
    higherLevels: 'Daño base aumenta a nivel 5, 11 y 17.'
  },
  ShockingGrasp: {
    id: 'ShockingGrasp',
    name: 'Shocking Grasp',
    level: 0,
    school: 'Evocación',
    castTime: '1 acción',
    range: 'Toque',
    components: 'V, S',
    duration: 'Instantáneo',
    cost: '-',
    desc: 'Relámpagos brotan de tu mano para electrocutar a un objetivo temporal. Haz un ataque mágico cuerpo a cuerpo (con ventaja si el enemigo viste metal). Un impacto inflige 1d8 daño de relámpago, y no puede usar reacciones hasta el inicio de su próximo turno.',
    higherLevels: 'Daño incrementado por nivel.'
  },
  Thunderwave: {
    id: 'Thunderwave',
    name: 'Thunderwave',
    level: 1,
    school: 'Evocación',
    castTime: '1 acción',
    range: '15 pies (cubo)',
    components: 'V, S',
    duration: 'Instantáneo',
    cost: '1 Spell Slot',
    desc: 'Una ola de fuerza atronadora estalla de ti. Toda criatura en un cubo de 15x15 pies debe salvar Constitución. Si falla, recibe 2d8 daño sónico y es empujada 10 pies, si supera, mitad de daño y no se mueve.',
  },
  ElementalShock: {
    id: 'ElementalShock',
    name: 'Elemental Shock',
    level: 1,
    school: 'Evocación',
    castTime: '1 acción',
    range: '90 pies',
    components: 'V, S',
    duration: 'Instantáneo',
    cost: '1 Spell Slot',
    desc: 'Desatas un rápido choque elemental (fuego, escarcha o tierra, tu elección). Rango ataque. Impacto: 2d8 daño según el elemento. Fuego: prende ropa no equipada o deja levemente ardido, Frost: reduce movimiento 10 pies, Earth: derriba.',
  },
  CallLightning: {
    id: 'CallLightning',
    name: 'Call Lightning',
    level: 3,
    school: 'Conjuración',
    castTime: '1 acción',
    range: '120 pies',
    components: 'V, S',
    duration: 'Concentración, 10 min',
    cost: '1 Spell Slot',
    desc: 'Se forma una nube de tormenta cilindrica (10 pies alt, 60 radio). Puedes hacer caer un relámpago (radio 5 pies) cada turno como acción. Salvan Destreza, 3d10 daño (o mitad). Si estás al aire libre tempestuoso, suma 1d10.',
  },
  HealingRain: {
    id: 'HealingRain',
    name: 'Healing Rain',
    level: 5,
    school: 'Transmutación',
    castTime: '1 acción',
    range: '120 pies',
    components: 'V, S, M (un vial de agua de lluvia)',
    duration: 'Concentración, hasta 1 minuto',
    cost: '1 Spell Slot de nivel 5 o superior',
    desc: 'Invocas una nube en un punto del alcance, bañando de lluvia un área de 15 pies de radio a su alrededor.\nCada criatura aliada que entra a la lluvia por primera vez en su turno, o que inicia su turno dentro de ella es curada 2d6 puntos de golpe.\nLa lluvia sanadora extingue fuegos no mágicos dentro del área.',
    higherLevels: 'Cuando lanzas este hechizo usando un slot de nivel 7 o superior, la curación aumenta en 1d6 por cada dos niveles de slot por encima del 5to.'
  },
  EarthenSpike: {
    id: 'EarthenSpike',
    name: 'Earthen Spike',
    level: 3,
    school: 'Transmutación',
    castTime: '1 acción',
    range: '60 pies',
    components: 'V, S, M (una piedra de granito)',
    duration: 'Concentración, hasta 1 hora',
    cost: '1 Spell Slot de nivel 3 o superior',
    desc: 'Colocas tu mano en el suelo y evocas al elemento tierra, haciendo erupcionar una púa de tierra en un punto del alcance. Ocurre una erupción de 5 pies de radio y 15 pies de alto.\nCada criatura en el área debe realizar una salvación de Destreza. Falla: recibe 6d8 daño contundente; Éxito: la mitad del daño.\nCada criatura afectada por la púa es empujada fuera del área hacia el espacio vacío más cercano y si falla la salvación, cae derribada.',
    higherLevels: 'Cuando lanzas este hechizo usando un slot de nivel 4 o superior, el daño aumenta en 1d8 por cada nivel de slot encima del 3ero.'
  },
  LavaBurst: {
    id: 'LavaBurst',
    name: 'Lava Burst',
    level: 2,
    school: 'Evocación',
    castTime: '1 acción',
    range: '60 pies',
    components: 'V, S',
    duration: 'Instantáneo',
    cost: '1 Spell Slot de nivel 2 o superior',
    desc: 'Manifiestas piedra fundida y magma en una pelota feroz que lanzas hacia un objetivo. El objetivo debe hacer una salvación de Destreza. Falla: recibe 3d6 daño de fuego y 3d6 daño contundente. Éxito: mitad de daño.',
    higherLevels: 'Cuando lanzas usando un slot de nivel 3 o superior, el daño de fuego y contundente incrementan ambos en 1d6 por slot.'
  },
  ...shamanSpells
};

export const generateRacialTraits = (race: string) => {
  const result = [];
  if (race === 'Orc') result.push({ name: 'Furia Sangrienta', type: 'Racial', level: 1, iconKey: 'BloodFury', desc: 'Actívalo para obtener poder de ataque adicional durante un tiempo limitado. Perfecto para situaciones de bursteo cuerpo a cuerpo.' });
  if (race === 'Human') result.push({ name: 'El Espíritu Humano', type: 'Racial', level: 1, iconKey: 'HumanSpirit', desc: 'La diplomacia y el aprendizaje son más naturales. Obtienes puntos adicionales en ciertas interacciones y mayor regeneración espiritual base.' });
  if (race === 'Night Elf') result.push({ name: 'Fusión con Sombras', type: 'Racial', level: 1, iconKey: 'Shadowmeld', desc: 'Puedes desvanecerte en las sombras instantáneamente, soltando el aggro de enemigos si no realizas acciones agresivas.' });
  if (race === 'Tauren') result.push({ name: 'Pisotón de Guerra', type: 'Racial', level: 1, iconKey: 'WarStomp', desc: 'Golpeas el suelo violentamente, paralizando temporalmente y aturdiendo a todos los enemigos cercanos en un radio corto.' });
  if (race === 'Troll') result.push({ name: 'Rabiar', type: 'Racial', level: 1, iconKey: 'Berserking', desc: 'Entras en un frenesí temporal que eleva sustancialmente tu celeridad, acelerando tus ataques y canalizaciones de hechizos.' });
  if (race === 'Forsaken') result.push({ name: 'Voluntad Renegada', type: 'Racial', level: 1, iconKey: 'WillOfTheForsaken', desc: 'Sacudes cualquier efecto invasivo a tu mente que te cause Miedo, Hechizo o Sueño, dándote inmunidad pura durante esa breve ventana.' });
  return result;
}

export const generateClassTraits = (charClass: string, level: number) => {
  const traits = [];
  if (charClass === 'Shaman') {
    if (level >= 1) {
      traits.push({ name: 'Kalimag', type: 'Pasiva', level: 1, iconKey: 'Kalimag', desc: 'Conoces el idioma sagrado de los elementales. Puedes comunicarte fluidamente con ellos. Además, puedes dejar y leer mensajes secretos en rocas, tierra o espejos de agua que solo otros chamanes identificarán, actuando como el hechizo Mensaje con beneficios expandidos por el entorno.' });
      traits.push({ name: 'Lanzamiento de Conjuros Chamánicos', type: 'Magia', level: 1, iconKey: 'Spellcasting', desc: 'Extraerás el poder primitivo de los elementos, manipulando tormentas, fallas magmáticas o mareas purificadoras.' });
    }
    if (level >= 2) {
      traits.push({ name: 'Totemista', type: 'Habilidad de Clase', level: 2, iconKey: 'Totemist', desc: `Puedes usar tu acción adicional para invocar un Tótem Pequeño en un espacio vacío a 15 pies de ti. El tótem tiene CA 15 y Puntos de Golpe iguales al doble de tu nivel de Chamán (PV actuales: ${level * 2}). Es inmune a veneno, psíquico y condiciones. Si llega a 0 HP o pasa 1 minuto, desaparece. Tienes usos limitados por descanso.`});
    }
    if (level >= 5) {
      traits.push({ name: 'Bestia Espiritual', type: 'Transformación', level: 5, iconKey: 'SpiritBeast', desc: 'Ganas el favor de un espíritu animal y eres capaz de asumir su rostro espectral. Elige una bestia pequeña o mediana sin velocidad de vuelo/nado. Como acción, asumes esta forma ilusoria. Tu velocidad cambia a 50 pies. Permaneces así hasta que ataques, lances un hechizo o lo canceles como acción adicional.' });
    }
    if (level >= 10) {
      traits.push({ name: 'Proyección Totémica', type: 'Mejora Totemista', level: 10, iconKey: 'TotemicProjection', desc: 'El alcance para invocar tótems se vuelve 30 pies. Como acción adicional, puedes reposicionar un tótem existente dentro del radio de 60 pies a otro espacio. También puedes lanzar trucos (cantrips) de chamán (rango > 5ft) a través del tótem como si te hallaras en su posición.'});
    }
    if (level >= 13) {
      traits.push({ name: 'Visión Lejana', type: 'Ritual', level: 13, iconKey: 'FarSight', desc: 'Puedes focalizar tu vista en una criatura que hayas visto antes. Realizando un ritual de 10 minutos, intentas lanzar "Scrying" sin componentes. Lanzas un d100. Si el resultado es menor a tu nivel de Chamán, tienes éxito, caso contrario, solo funciona 1 vez cada descanso largo.'});
    }
  }
  return traits;
};
