import { CreatureVariant } from './creatureTypes';

export const creatureDatabase: Record<string, CreatureVariant> = {
  // --- VALLE DE LOS RETOS (Valley of Trials) ---
  mottled_boar: {
    id: 'mottled_boar',
    speciesId: 'boar',
    name: 'Mottled Boar (Jabalí Moteado)',
    rank: 'common',
    classicLevelRange: [1, 2],
    rpgLevelRange: [1, 1],
    subzoneIds: ['valle_de_los_retos'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un jabalí salvaje sarnoso infestado de ácaros locales, rondando el Valle de los Retos.',
    behavior: 'Merodea pacificamente hocicando en el lodo rojizo, pero ataca si se le agrede o molesta de cerca.',
    difficultyRank: 'low',
    discoveryText: 'Divisas un Jabalí Moteado lamiéndose en un charco de lodo seco rojizo.',
    atlasText: 'El animal básico de iniciación en Durotar. Su carne es dura pero nutritiva para los nuevos reclutas orcos.',
    futureCombatRole: 'physical_bruiser',
    fullProfile: {
      creatureVariantId: 'mottled_boar',
      statProfile: {
        level: 1,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 10,
        hitPoints: 15,
        speed: '40 ft.',
        abilityScores: { str: 11, dex: 10, con: 12, int: 2, wis: 9, cha: 4 },
        senses: ['Tremorsense 15 ft.', 'Passive Perception 9', 'Olfato Increíble']
      },
      attacks: [
        {
          id: 'boar_ram',
          name: 'Embestida de Colmillo',
          type: 'melee',
          attackBonus: 2,
          target: 'Un objetivo',
          hitDamage: '1d4',
          damageType: 'Piercing',
          description: 'El jabalí carga de frente usando su cráneo duro y colmillos incipientes.'
        }
      ],
      abilities: [
        {
          id: 'furious_charge',
          name: 'Carga Iracunda',
          type: 'passive',
          description: 'Si se desplaza al menos 20 pies en línea recta hacia un objetivo, su ataque de embestida inflige 2 de daño extra.'
        }
      ],
      tacticalNotes: 'Esquiva su carga inicial para neutralizar su ventaja táctica fundamental antes de contraatacar.',
      ecologyNotes: 'Su sarna endémica es inocua para los orcos, lo que los convierte en la presa ideal para los ritos primigenios de iniciación militar.',
      behaviorNotes: 'Pasa la mayor parte del tiempo asustado, buscando raíces resecas y cactus jugosos en la tierra de Durotar.',
      atlasSeenText: 'Un jabalí asustadizo pero de gran contextura, cubierto de polvo rojizo.',
      atlasFoughtText: 'Agresivo si se le acorrala. Ataca en línea recta con gran ímpetu.',
      atlasDefeatedText: 'Su cadáver rinde carne fibrosa pero nutritiva, y colmillos aptos para artesanías de la Horda.',
      debugFullDescription: 'Mottled Boar básico de entrenamiento. Diseñado para enseñar posicionamiento básico y evasión de cargas.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  scorpid_worker: {
    id: 'scorpid_worker',
    speciesId: 'scorpid',
    name: 'Scorpid Worker (Escórpido Trabajador)',
    rank: 'common',
    classicLevelRange: [1, 3],
    rpgLevelRange: [1, 1],
    subzoneIds: ['valle_de_los_retos'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Pequeños pero acorazados alacranes del cañón que limpian carroña desértica.',
    behavior: 'Pasivo de lejos; despliega letales mordiscos laterales con pinza seguidos de aguijón si se invade su radio de nidos.',
    difficultyRank: 'low',
    discoveryText: 'Un chasquido de caparazones delata a un Escórpido Trabajador entre las piedras calurosas.',
    atlasText: 'Abundan bajo rocas en los límites orientales del Valle de los Reclutas. Su veneno es de acción media.',
    futureCombatRole: 'poison_scout',
    fullProfile: {
      creatureVariantId: 'scorpid_worker',
      statProfile: {
        level: 1,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 12,
        hitPoints: 18,
        speed: '30 ft.',
        abilityScores: { str: 9, dex: 12, con: 11, int: 1, wis: 10, cha: 2 },
        savingThrows: ['Dex +3'],
        senses: ['Tremorsense 30 ft.', 'Passive Perception 10']
      },
      attacks: [
        {
          id: 'pincer_double',
          name: 'Pellizco Doble',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1d4 - 1',
          damageType: 'Bludgeoning',
          description: 'Sujeta fuertemente con sus pinzas delanteras para fijar al enemigo.'
        },
        {
          id: 'sting',
          name: 'Inyección de Ponzoña',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1',
          damageType: 'Poison',
          description: 'Inyecta veneno de acción lenta en el torrente sanguíneo con su cola flexible.'
        }
      ],
      abilities: [
        {
          id: 'toxic_sting',
          name: 'Veneno de Alacrán',
          type: 'passive',
          description: 'El aguijonazo inyecta una toxina leve que inflige 1 punto de daño de naturaleza por asalto durante 3 asaltos.'
        }
      ],
      tacticalNotes: 'Usa remedios de naturaleza o antídotos básicos para neutralizar el efecto del veneno del aguijón.',
      ecologyNotes: 'Los escórbidos limpian de forma natural los cañones de Durotar devorando restos y plagas de insectos gigantes.',
      behaviorNotes: 'Se camufla bajo la arena rojiza y ataca rápido al detectar vibraciones terrestres cercanas.',
      atlasSeenText: 'Un alacrán amarillo-anaranjado con un prominente y curvado aguijón.',
      atlasFoughtText: 'Ataca alternando atenazamientos rítmicos y rápidas punzadas de veneno.',
      atlasDefeatedText: 'Su caparazón dura de quitina y su glándula de ponzoña son materiales valiosos.',
      debugFullDescription: 'Scorpid básico para probar mecánicas de daño prolongado (DoT) de naturaleza.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  vile_familiar: {
    id: 'vile_familiar',
    speciesId: 'demon_imp',
    name: 'Vile Familiar (Familiar Vil)',
    rank: 'common',
    classicLevelRange: [2, 3],
    rpgLevelRange: [1, 1],
    subzoneIds: ['valle_de_los_retos', 'cueva_hoja_ardiente'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Pequeñas criaturas del averno de color morado resplandeciente invocadas por sectas demoníacas.',
    behavior: 'Flota soltando chirridos histéricos. Lanza bolas de fuego vil e invoca maldiciones débiles de azufre.',
    difficultyRank: 'low',
    discoveryText: 'Hueles azufre quemado y descubres a un Familiar Vil levitando y conjurando una esfera morada.',
    atlasText: 'Diablillos traídos a este plano por la influencia corruptora que anida en las grutas del Valle.',
    futureCombatRole: 'ranged_caster',
    fullProfile: {
      creatureVariantId: 'vile_familiar',
      statProfile: {
        level: 1,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 11,
        hitPoints: 16,
        speed: '30 ft. (hover)',
        abilityScores: { str: 6, dex: 13, con: 10, int: 10, wis: 10, cha: 8 },
        savingThrows: ['Dex +3'],
        senses: ['Darkvision 60 ft.', 'Passive Perception 10']
      },
      attacks: [
        {
          id: 'imp_firebolt',
          name: 'Descarga de Fuego Vil',
          type: 'ranged',
          attackBonus: 3,
          target: 'Un objetivo a distancia',
          hitDamage: '1d4 + 1',
          damageType: 'Fire',
          description: 'Lanza una pequeña esfera de energía vil ardiente y corrupta.'
        }
      ],
      abilities: [
        {
          id: 'imp_phase_shift',
          name: 'Fase de Fuego',
          type: 'passive',
          description: 'Puede deslizarse entre planos de forma menor, obteniendo resistencia al daño de fuego.'
        }
      ],
      tacticalNotes: 'Interrumpe su canalización para forzarlo al combate físico directo, donde su resistencia es mínima.',
      ecologyNotes: 'Invocados por acólitos de la Hoja Ardiente en las recónditas cavernas del Valle de los Retos.',
      behaviorNotes: 'Gime histéricamente y ataca desde la distancia segura de las formaciones rocosas.',
      atlasSeenText: 'Un pequeño diablillo morado de cuernos minúsculos envuelto en llamas crepitantes.',
      atlasFoughtText: 'Dispara de forma constante y revolotea esquivando los golpes cuerpo a cuerpo.',
      atlasDefeatedText: 'Deja residuos de azufre tibio y, en raras ocasiones, runas demoníacas menores.',
      debugFullDescription: 'Familiar Vil con toda la estructura para validación del bestiario completo.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  burning_blade_initiate: {
    id: 'burning_blade_initiate',
    speciesId: 'cultist',
    name: 'Burning Blade Initiate (Iniciado Hoja Ardiente)',
    rank: 'common',
    classicLevelRange: [2, 4],
    rpgLevelRange: [1, 2],
    subzoneIds: ['valle_de_los_retos', 'cueva_hoja_ardiente'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Orcos caídos en desgracia sedientos de poder, iniciándose en magias oscuras.',
    behavior: 'Invocadores hostiles que persiguen a los invasores de la Cueva Hoja Ardiente infundiendo dagas ígneas.',
    difficultyRank: 'moderate',
    discoveryText: 'El eco de un canto orco en voz baja revela a un cultista de la Hoja Ardiente velando pergaminos corruptos.',
    atlasText: 'Aprendices de brujo escondidos en la grieta norte de los retos. Sirven como eslavos espirituales menores.',
    futureCombatRole: 'melee_buff_caster',
    fullProfile: {
      creatureVariantId: 'burning_blade_initiate',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 11,
        hitPoints: 22,
        speed: '30 ft.',
        abilityScores: { str: 11, dex: 11, con: 12, int: 11, wis: 9, cha: 10 },
        senses: ['Passive Perception 9']
      },
      attacks: [
        {
          id: 'dagger_burning',
          name: 'Daga de Fuego Rápida',
          type: 'melee',
          attackBonus: 2,
          target: 'Un objetivo',
          hitDamage: '1d4 + 1',
          damageType: 'Fire',
          description: 'Apuñala ferozmente con un puñal templado en fuego mágico.'
        }
      ],
      abilities: [
        {
          id: 'demonic_empowerment',
          name: 'Empoderamiento Oscuro',
          type: 'active',
          description: 'Aumenta temporalmente el daño ígneo de todos sus ataques en +2 durante 3 rondas si su salud disminuye notablemente.'
        }
      ],
      tacticalNotes: 'Termina el combate con rapidez cuando use el Empoderamiento Oscuro para minimizar el daño por quemaduras.',
      ecologyNotes: 'Iniciados orcos que han traicionado el chamanismo ancestral para buscar atajos de poder demoníaco.',
      behaviorNotes: 'Su devoción los vuelve implacables; combaten hasta el último aliento invocando a la Legión.',
      atlasSeenText: 'Un orco desgarbado vistiendo túnicas oscuras con bordados de fuego y ceniza.',
      atlasFoughtText: 'Lucha con fanatismo descontrolado blandiendo armas rústicas encendidas.',
      atlasDefeatedText: 'Produce capuchas desgarradas del culto y dagas oxidadas de mango calcinado.',
      debugFullDescription: 'Iniciado del culto encauzado para la auditoría técnica de perfiles.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- PLAYA DE LOS LANZA NEGRA (Darkspear Strand) ---
  darkspear_makrura: {
    id: 'darkspear_makrura',
    speciesId: 'makrura',
    name: 'Coast Makrura (Makrura Costero)',
    rank: 'common',
    classicLevelRange: [3, 4],
    rpgLevelRange: [1, 2],
    subzoneIds: ['playa_lanza_negra'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Crustáceos corpulentos herederos de las profundidades marinas que patrullan las orillas arenosas.',
    behavior: 'Extremadamente territorial, blande pinzas masivas ahuyentando a los cazadores trol.',
    difficultyRank: 'moderate',
    discoveryText: 'Un Makrura emerge burbujeando del oleaje sureño arrastrando algas gruesas en sus garras.',
    atlasText: 'Abundan en el litoral sur, donde se les caza por su sabrosa carne y caparazones para forja ruda.',
    futureCombatRole: 'tank_disrupter',
    fullProfile: {
      creatureVariantId: 'darkspear_makrura',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 14,
        hitPoints: 38,
        speed: '25 ft., swim 40 ft.',
        abilityScores: { str: 12, dex: 10, con: 14, int: 5, wis: 11, cha: 5 },
        savingThrows: ['Str +3', 'Con +4'],
        skills: ['Athletics +3'],
        damageResistances: ['Cold', 'Acid'],
        senses: ['Darkvision 60 ft.', 'Passive Perception 11']
      },
      attacks: [
        {
          id: 'heavy_claw',
          name: 'Pinza Trituradora',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d6 + 2',
          damageType: 'Piercing',
          description: 'Sujeta y desgarra furiosamente con una gruesa pinza endurecida.'
        }
      ],
      abilities: [
        {
          id: 'hard_shell',
          name: 'Caparazón Endurecido',
          type: 'active',
          description: 'Aumenta temporalmente su clase de armadura en +4 y reduce a la mitad el daño contundente o cortante recibido.'
        }
      ],
      tacticalNotes: 'Usa su Caparazón Endurecido al caer al 30% de vida. Prepárate para aguantar o usar efectos mágicos penetrantes.',
      ecologyNotes: 'Los Makrura componen una de las civilizaciones de crustáceos más sabias y defensivas de los mares de Kalimdor.',
      behaviorNotes: 'Organizan nidos en arrecifes poco profundos de la Playa de los Lanza Negra y patrullan los corales fieramente.',
      atlasSeenText: 'Un crustáceo alto y robusto de un color azulado brillante, cubierto de algas rojas.',
      atlasFoughtText: 'Bloquea ágilmente y sus golpes quebrantan protecciones débiles.',
      atlasDefeatedText: 'Su carne blanquecina es un manjar marino y sus pinzas se pueden vaciar para fabricar armas.',
      debugFullDescription: 'Makrura diseñado para validar picos defensivos tácticos basados en estados de activación de salud.',
      sourceReference: {
        manualName: 'Manual of Monsters',
        manualPage: 'pág. 118',
        source: 'manual-of-monsters'
      }
    }
  },
  surf_crawler: {
    id: 'surf_crawler',
    name: 'Surf Crawler (Cangrejo de Marea)',
    speciesId: 'crab',
    rank: 'common',
    classicLevelRange: [2, 3],
    rpgLevelRange: [1, 1],
    subzoneIds: ['playa_lanza_negra'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Pequeños crustáceos rápidos y acorazados de la marea, arrastrados por el fuerte oleaje costero.',
    behavior: 'Merodea por la playa mojecada buscando carroña y arena húmeda. Ataca con tenazas fuertes si se ve acorralado.',
    difficultyRank: 'low',
    discoveryText: 'Un Cangrejo de Marea emerge arrastrado por la resaca, haciendo chasquear sus pinzas bermellón.',
    atlasText: 'Abundante en las costas templadas africanas de Durotar y Playa de los Lanza Negra.',
    futureCombatRole: 'evasion_skirmisher',
    fullProfile: {
      creatureVariantId: 'surf_crawler',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 13,
        hitPoints: 28,
        speed: '20 ft., swim 30 ft.',
        abilityScores: { str: 10, dex: 12, con: 12, int: 2, wis: 10, cha: 3 },
        savingThrows: ['Con +3'],
        skills: ['Stealth +3'],
        damageResistances: ['Cold'],
        senses: ['Blindsight 30 ft.', 'Passive Perception 10']
      },
      attacks: [
        {
          id: 'clamp',
          name: 'Tenaza de Marea',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1d4 + 1',
          damageType: 'Bludgeoning',
          description: 'Atenaza con sus mandíbulas húmedas de forma veloz.'
        }
      ],
      abilities: [
        {
          id: 'coastal_scuttle',
          name: 'Correría Lateral',
          type: 'passive',
          description: 'Se mueve un 50% más rápido sobre arena húmeda o mojada, inmune a las restricciones de movimiento táctico costero.'
        }
      ],
      tacticalNotes: 'Atrae la pelea lejos del agua de marea para contrarrestar su extrema velocidad de desplazamiento costera.',
      ecologyNotes: 'Se alimentan de algas sueltas, restos de peces arrastrados por las olas e insectos de playa muerta.',
      behaviorNotes: 'Prefiere huir en dirección lateral hacia las rompientes de las olas antes de combatir a muerte.',
      atlasSeenText: 'Un cangrejo de playa de color rojizo con tenazas asimétricas húmedas.',
      atlasFoughtText: 'Esquiva ágilmente y ataca con fintas laterales rápidas desde la resaca.',
      atlasDefeatedText: 'Al morir, se recuperan caparazones ligeros ideales para mezclas y caldos fortificantes de iniciados.',
      debugFullDescription: 'Cangrejo costero diseñado para ensayar terrenos de velocidad asimétricos y penalizadores acuáticos.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  dreadmaw_crocolisk: {
    id: 'dreadmaw_crocolisk',
    speciesId: 'crocolisk',
    name: 'Dreadmaw Crocolisk (Crocolisco Fauces del Pavor)',
    rank: 'common',
    classicLevelRange: [9, 11],
    rpgLevelRange: [3, 4],
    subzoneIds: ['costa_escurridiza', 'vergel_del_eco'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un temible reptil de seis patas acorazado con mandíbulas devastadoras que acecha el litoral arenoso.',
    behavior: 'Permanece inmóvil camuflado entre la resaca o las dunas de marea. Ataca con una dentellada feroz que causa sangrado continuado.',
    difficultyRank: 'high',
    discoveryText: 'Un suave burbujeo bajo el oleaje devela la enorme silueta rojiza de un Crocolisco Fauces del Pavor.',
    atlasText: 'Los crocoliscos de Durotar son famosos por su extraordinaria dureza y su ataque de desgarre. Su piel gruesa es muy codiciada por los peleteros de la Horda.',
    futureCombatRole: 'physical_bruiser',
    fullProfile: {
       creatureVariantId: 'dreadmaw_crocolisk',
       statProfile: {
         level: 3,
         rpgLevelSource: 'subzoneGameLevel+roleModifier',
         levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
         armorClass: 13,
         hitPoints: 38,
         speed: '30 ft., swim 40 ft.',
         abilityScores: { str: 13, dex: 11, con: 14, int: 2, wis: 10, cha: 5 },
         savingThrows: ['Str +3', 'Con +4'],
         skills: ['Stealth +2'],
         senses: ['Tremorsense 20 ft.', 'Passive Perception 10']
       },
       attacks: [
         {
           id: 'bite_croc',
           name: 'Dentellada Brutal',
           type: 'melee',
           attackBonus: 4,
           target: 'Un objetivo',
           hitDamage: '1d8 + 2',
           damageType: 'Piercing',
           description: 'El crocolisco cierra sus fauces serradas con fuerza demoledora, triturando armaduras.'
         }
       ],
       abilities: [
         {
           id: 'croc_tear',
           name: 'Desgarrar Tendones',
           type: 'active',
           description: 'El objetivo mermado sufre 2 de daño de sangrado al comienzo de cada uno de sus asaltos si se desplaza más de 15 pies.'
         }
       ],
       tacticalNotes: 'Evita desplazarte largas distancias una vez mordido para neutralizar el sangrado de Desgarrar Tendones.',
       ecologyNotes: 'Inundan las costas orientales de Durotar de forma esporádica procedentes de la desembocadura del Río Furia del Sur.',
       behaviorNotes: 'Su color rojizo arenoso los hace indetectables hasta que cruzas a centímetros de su radio de asalto.',
       atlasSeenText: 'Un lagarto de seis patas de escamas gruesas rojizas y dientes afilados como dagas.',
       atlasFoughtText: 'Inmoviliza con mordiscos pesados y desgarradores que agotan el aguante.',
       atlasDefeatedText: 'Su piel gruesa de crocolisco es preciada para curtidores y rinde colmillos o carne suculenta.',
       debugFullDescription: 'Crocolisco de Durotar con mecánicas de castigo al movimiento por sangrado.',
       sourceReference: {
         source: 'wow-classic',
         canonical: true
       }
    }
  },

  // --- FUERTE TIRAGARDE (Tiragarde Keep) ---
  kul_tiras_marine: {
    id: 'kul_tiras_marine',
    speciesId: 'human_marine',
    name: 'Kul Tiras Marine (Marino de Kul Tiras)',
    rank: 'common',
    classicLevelRange: [7, 8],
    rpgLevelRange: [3, 3],
    subzoneIds: ['fuerte_tiragarde'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Soldados disciplinados que custodian los muros derruidos de la fortaleza.',
    behavior: 'Ronda en parejas portando armas afiladas reglamentarias y escudos con un odio jurado a la Horda.',
    difficultyRank: 'moderate',
    discoveryText: 'Descubres a un Marino de Kul Tiras patrullando el arco de piedra exterior con espada en guardia.',
    atlasText: 'Ejército de ocupación hostil que huyó tras el fin de la campaña del Almirante Valiente.',
    futureCombatRole: 'balanced_fighter',
    fullProfile: {
      creatureVariantId: 'kul_tiras_marine',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 14,
        hitPoints: 34,
        speed: '30 ft.',
        abilityScores: { str: 12, dex: 11, con: 12, int: 10, wis: 10, cha: 9 },
        savingThrows: ['Str +3'],
        skills: ['Athletics +3'],
        senses: ['Passive Perception 10']
      },
      attacks: [
        {
          id: 'marine_slash',
          name: 'Tajo Disciplinado',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1d8 + 1',
          damageType: 'Slashing',
          description: 'Acomete con su espada reglamentaria trazando un arco defensivo pulcro.'
        }
      ],
      abilities: [
        {
          id: 'shield_block',
          name: 'Bloqueo con Escudo',
          type: 'reaction',
          description: 'Usa su escudo para reducir el daño del próximo ataque físico recibido en un valor igual a su nivel.'
        }
      ],
      tacticalNotes: 'Intenta flanquearlo o usar ataques mágicos a distancia que ignoran su escudo defensivo.',
      ecologyNotes: 'Remanentes militares humanos que resisten en Tiragarde obstaculizando los planes de expansión orcos.',
      behaviorNotes: 'Altamente agresivos hacia cualquier orco, trol o tauren que se acerque al fuerte.',
      atlasSeenText: 'Un infante humano acorazado con el tabardo azul y blanco de Kul Tiras.',
      atlasFoughtText: 'Combate coordinadamente, protegiéndose tras su escudo pesado.',
      atlasDefeatedText: 'Rinde insignias militares de bronce, cotas de malla desgastadas e instrucciones tácticas.',
      debugFullDescription: 'Marino completo para la integridad del Atlas regional.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  kul_tiras_sailor: {
    id: 'kul_tiras_sailor',
    speciesId: 'human_marine',
    name: 'Kul Tiras Sailor (Marinero de Kul Tiras)',
    rank: 'common',
    classicLevelRange: [6, 7],
    rpgLevelRange: [2, 3],
    subzoneIds: ['fuerte_tiragarde'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Tripulación naval ruda adaptada al asalto costero.',
    behavior: 'Compañeros agresivos armados con machetes de abordaje fáciles de exasperar.',
    difficultyRank: 'moderate',
    discoveryText: 'Un marinero humano con ropa manchada de sal y brea vigila los sótanos del fuerte.',
    atlasText: 'La base operativa naval que provee pertrechos y armas a Tiragarde Keep.',
    futureCombatRole: 'offense_skirmisher',
    fullProfile: {
      creatureVariantId: 'kul_tiras_sailor',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 11,
        hitPoints: 28,
        speed: '30 ft.',
        abilityScores: { str: 11, dex: 13, con: 11, int: 9, wis: 9, cha: 10 },
        savingThrows: ['Dex +3'],
        skills: ['Acrobatics +3'],
        senses: ['Passive Perception 9']
      },
      attacks: [
        {
          id: 'sailor_cutlass',
          name: 'Golpe de Machete',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1d6 + 1',
          damageType: 'Slashing',
          description: 'Lanza un rápido y brutal tajo con su sable curvo de abordaje.'
        }
      ],
      abilities: [
        {
          id: 'dirty_kick',
          name: 'Patada Sucia',
          type: 'active',
          description: 'Golpea las espinillas del objetivo ralentizando su velocidad de movimiento a la mitad por 1 turno.'
        }
      ],
      tacticalNotes: 'Sus ataques son rápidos pero carecen de alta protección de armadura; elimínalo primero en combates grupales.',
      ecologyNotes: 'Hombres de mar atrapados en tierra firme tras el hundimiento de gran parte de la flota de Kul Tiras.',
      behaviorNotes: 'Suelen embriagarse con ron barato bajo el torreón, atacando a intrusos con violencia ruda.',
      atlasSeenText: 'Un marinero desaliñado, con pañuelo azul en la cabeza y tatuajes de anclas en los brazos.',
      atlasFoughtText: 'Lucha de forma sucia con golpes bizarros y fintas rápidas poco ortodoxas.',
      atlasDefeatedText: 'Abandona botellas de ron rancio de Kul Tiras, cuerdas gruesas de cánamo y monedas de cobre oxidadas.',
      debugFullDescription: 'Marinero completo para el diagnóstico de integridad regional.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- TERRENOS DE LOS ERGUIDOS/RAZORMANE (terrenos_erizados) ---
  quilboar_scout: {
    id: 'quilboar_scout',
    speciesId: 'quilboar',
    name: 'Razormane Scout (Explorador Erizado)',
    rank: 'common',
    classicLevelRange: [3, 5],
    rpgLevelRange: [1, 2],
    subzoneIds: ['terrenos_erizados'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Humanoides porcinos centinelas de los valles del oeste que guardan los zarzales.',
    behavior: 'Alerta velozmente a las madrigueras lanzando agudos bramidos porcinos si avista invasores.',
    difficultyRank: 'moderate',
    discoveryText: 'Un Explorador Erizado acecha tras las gigantescas raíces de espinos vigilando los caminos.',
    atlasText: 'Los hombres jabalí combaten amargamente a los orcos por el control ecológico y el agua sagrada.',
    futureCombatRole: 'agility_ranger',
    fullProfile: {
      creatureVariantId: 'quilboar_scout',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 13,
        hitPoints: 30,
        speed: '35 ft.',
        abilityScores: { str: 10, dex: 13, con: 12, int: 8, wis: 10, cha: 7 },
        savingThrows: ['Dex +3'],
        skills: ['Perception +2', 'Stealth +3'],
        senses: ['Darkvision 60 ft.', 'Passive Perception 12']
      },
      attacks: [
        {
          id: 'scout_bow',
          name: 'Flecha de Espino',
          type: 'ranged',
          attackBonus: 3,
          target: 'Un objetivo a distancia',
          hitDamage: '1d6 + 1',
          damageType: 'Piercing',
          description: 'Lanza una flecha rústica con punta impregnada de savia pegajosa.'
        }
      ],
      abilities: [
        {
          id: 'agility_dodge',
          name: 'Pirueta de Zarzas',
          type: 'passive',
          description: 'Obtiene ventaja en tiradas de salvación de Destreza cuando lucha dentro de zonas con maleza densa.'
        }
      ],
      tacticalNotes: 'Usa ataques cuerpo a cuerpo de sorpresa para contrarrestar su alcance de tiro a distancia.',
      ecologyNotes: 'Erizados que patrullan incansablemente los lindes de las malezas de Agamaggan.',
      behaviorNotes: 'Huye y emite ruidos agudos si se ve superado por atacantes directos.',
      atlasSeenText: 'Un explorador humanoide porcino ágil cubierto de largas púas marrones.',
      atlasFoughtText: 'Dispara de lejos y corre hacia las zarzas de espino más densas para cubrirse.',
      atlasDefeatedText: 'Rinde colmillos rotos, púas afiladas útiles para flechas y trozos de brezo.',
      debugFullDescription: 'Explorador porcino completo para el atlas.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  quilboar_geomancer: {
    id: 'quilboar_geomancer',
    speciesId: 'quilboar',
    name: 'Razormane Geomancer (Geomante Puercaespín)',
    rank: 'common',
    classicLevelRange: [4, 6],
    rpgLevelRange: [2, 2],
    subzoneIds: ['terrenos_erizados'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Chamanes salvajes de los Erguidos con dominio elemental primitivo de la tierra de Durotar.',
    behavior: 'Canaliza proyectiles de piedra filosa y clava espinas en la tierra ralentizando y atrapando a sus enemigos.',
    difficultyRank: 'moderate',
    discoveryText: 'Un geomante porcino dibuja runas de polvo en el suelo rojizo canalizando estática elemental.',
    atlasText: 'Guiados por chamanes que extraen sabiduría de la mítica bendición de Agamaggan en El Secadal.',
    futureCombatRole: 'crowd_control_caster',
    fullProfile: {
      creatureVariantId: 'quilboar_geomancer',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 11,
        hitPoints: 32,
        speed: '30 ft.',
        abilityScores: { str: 9, dex: 11, con: 12, int: 11, wis: 12, cha: 9 },
        savingThrows: ['Wis +3'],
        senses: ['Tremorsense 20 ft.', 'Passive Perception 11']
      },
      attacks: [
        {
          id: 'earth_spike',
          name: 'Púa de Tierra',
          type: 'ranged',
          attackBonus: 3,
          target: 'Un objetivo a distancia',
          hitDamage: '1d6 + 2',
          damageType: 'Magical Bludgeoning',
          description: 'Invoca un pico de roca sólida que brota bajo el objetivo.'
        }
      ],
      abilities: [
        {
          id: 'thorny_shield',
          name: 'Escudo de Espinas',
          type: 'passive',
          description: 'Cualquier oponente que le golpee con un ataque de melé recibe 2 puntos de daño de naturaleza de regreso debido a las púas.'
        }
      ],
      tacticalNotes: 'Usa ataques de rango o hechizos mágicos para evitar el daño devuelto por su escudo de espinas.',
      ecologyNotes: 'Canalizan la energía de los abrevaderos sagrados del clan para alimentar el crecimiento espinoso de Durotar.',
      behaviorNotes: 'Se sitúa a espaldas de los luchadores porcinos comunes para actuar como soporte con magias de roca.',
      atlasSeenText: 'Un geomante porcino adornado con collares de cráneos de lagartos y plumas rojas.',
      atlasFoughtText: 'Teje magias elementales de tierra mientras sus espinas dañan a los atacantes de melé.',
      atlasDefeatedText: 'Rinde polvos de tierra mágica, runas de arcilla rotas y garras secas de escórpido.',
      debugFullDescription: 'Geomante completo para auditación de integridad.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- ROCA CALAVERA (Skull Rock) / SECTA ---
  burning_blade_cultist: {
    id: 'burning_blade_cultist',
    speciesId: 'cultist',
    name: 'Burning Blade Cultist (Cultista de la Hoja Ardiente)',
    rank: 'common',
    classicLevelRange: [9, 11],
    rpgLevelRange: [3, 4],
    subzoneIds: ['roca_calavera'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Adoradores depravados asentados secretamente al noreste de Cerrotajo.',
    behavior: 'Teje magias de agonía afiladas y lanza azotes de fuego vil sádicos sobre cualquier entrometido.',
    difficultyRank: 'high',
    discoveryText: 'Ves sombras oscuras orcas dibujando circles con polvo de azufre consagrado en Roca Calavera.',
    atlasText: 'Clandestina célula subversiva de la Hoja Ardiente que opera justo en las narices de Orgrimmar.',
    futureCombatRole: 'dark_spellcaster',
    fullProfile: {
      creatureVariantId: 'burning_blade_cultist',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 12,
        hitPoints: 35,
        speed: '30 ft.',
        abilityScores: { str: 10, dex: 12, con: 12, int: 12, wis: 10, cha: 11 },
        savingThrows: ['Int +3'],
        senses: ['Darkvision 60 ft.', 'Passive Perception 10']
      },
      attacks: [
        {
          id: 'shadow_clout',
          name: 'Azote de Sombras',
          type: 'ranged',
          attackBonus: 3,
          target: 'Un objetivo a distancia',
          hitDamage: '1d6 + 2',
          damageType: 'Shadow',
          description: 'Lanza una ráfaga de vacío denso y frío que marchita el espíritu.'
        }
      ],
      abilities: [
        {
          id: 'shadow_curse',
          name: 'Maldición de Agonía',
          type: 'active',
          description: 'El objetivo recibe 2 de daño de sombras al final de cada uno de sus turnos durante 3 rondas.'
        }
      ],
      tacticalNotes: 'Usa purgas mágicas inmediatas o pócimas para contrarrestar la Maldición de Agonía antes de que acumule daño.',
      ecologyNotes: 'Agrupación herética oculta en las sombras de las cuevas costeras de Roca Calavera.',
      behaviorNotes: 'Atacan sin advertencia en nombre de sus sombríos maestros demoníacos, sin piedad.',
      atlasSeenText: 'Un orco encapuchado de ojos inyectados en sangre y runas viles pintadas en los brazos.',
      atlasFoughtText: 'Aplica DoTs (daño en el tiempo) de sombras y dispara ráfagas de vacío constantes de lejos.',
      atlasDefeatedText: 'Deja túnicas ceremoniales rasgadas de la Hoja Ardiente y grimorios menores quemados.',
      debugFullDescription: 'Cultista completo de Roca Calavera.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- BARRANCO DEL SECADAL (Drygulch Ravine/barranco_secadal) ---
  harpy_secadal: {
    id: 'harpy_secadal',
    speciesId: 'harpy',
    name: 'Drygulch Harpy (Arpía del Secadal)',
    rank: 'common',
    classicLevelRange: [8, 10],
    rpgLevelRange: [3, 4],
    subzoneIds: ['barranco_secadal'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Viciosas cazadoras aladas que anidan en las repisas rocosas de los cañones secos.',
    behavior: 'Sobrevuela círculos acechando presas menores, descendiendo en ráfagas picadas con garras desenvainadas.',
    difficultyRank: 'high',
    discoveryText: 'Un chillido agudo rompe el calor y divisas a una Arpía del Secadal girando velozmente sobre tu cabeza.',
    atlasText: 'Anidan en grandes nidos de plumas robadas y huesos limpios en las estribaciones desérticas de Durotar occidental.',
    futureCombatRole: 'fly_skirmisher',
    fullProfile: {
      creatureVariantId: 'harpy_secadal',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 12,
        hitPoints: 35,
        speed: '10 ft., fly 50 ft.',
        abilityScores: { str: 9, dex: 14, con: 11, int: 8, wis: 10, cha: 12 },
        savingThrows: ['Dex +4'],
        skills: ['Acrobatics +4', 'Perception +2'],
        senses: ['Darkvision 60 ft.', 'Passive Perception 12']
      },
      attacks: [
        {
          id: 'harpy_claw_strike',
          name: 'Zarpazo en Vuelo',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d6 + 2',
          damageType: 'Slashing',
          description: 'Se desliza veloz en picado para desgarrar con sus garras córneas afiladas.'
        }
      ],
      abilities: [
        {
          id: 'screech_harpy',
          name: 'Chillido Ensordecedor',
          type: 'active',
          description: 'Un grito agudo que aturde al objetivo durante 1 turno con un 20% de probabilidad.'
        }
      ],
      tacticalNotes: 'Usa ataques de interrupción o aturdimientos para derribarla o asustarla cuando inicie su vuelo picado.',
      ecologyNotes: 'Criaturas híbridas depredadoras salvajes que dominan los cielos y riscos de Kalimdor oriental.',
      behaviorNotes: 'Organizadas en matriarcados feroces; cazan mamíferos y lagartos medianos para alimentar sus nidos.',
      atlasSeenText: 'Un humanoide con torso femenino y grandes alas emplumadas grises con garras afiladas en las patas.',
      atlasFoughtText: 'Se mantiene flotando y desciende con ataques picados desgarradores y chillidos ensordecedores.',
      atlasDefeatedText: 'Abandona plumas grises finas de arpía, garras desgastadas y pequeñas joyas robadas a caravanas orcas.',
      debugFullDescription: 'Arpía completa para validación del Atlas.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- CRESTA TRUENO (Thunder Ridge/cresta_trueno) ---
  thunder_lizard_ct: {
    id: 'thunder_lizard_ct',
    speciesId: 'thunder_lizard',
    name: 'Thunder Lizard (Lagarto Trueno de Cresta)',
    rank: 'common',
    classicLevelRange: [6, 9],
    rpgLevelRange: [2, 3],
    subzoneIds: ['cresta_trueno'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Bestias titánicas de color verduzco que habitan los barrancos anegados.',
    behavior: 'Pacífico si no se le hostiga, pero desencadena rugidos de conmoción eléctrica si se invade su tramo habitual.',
    difficultyRank: 'high',
    discoveryText: 'Un sutil temblor en las orillas del riachuelo desvela la silueta pesada de un Lagarto Trueno devorando vegetación sarnosa.',
    atlasText: 'Invocan la furia de las tormentas de Kalimdor, atrayendo truenos debido a la naturaleza ferrosa del suelo de Durotar.',
    futureCombatRole: 'electrical_tank',
    fullProfile: {
      creatureVariantId: 'thunder_lizard_ct',
      statProfile: {
        level: 4,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 12,
        hitPoints: 60,
        speed: '30 ft.',
        abilityScores: { str: 15, dex: 9, con: 15, int: 2, wis: 10, cha: 5 },
        savingThrows: ['Con +4'],
        damageResistances: ['Lightning'],
        senses: ['Tremorsense 50 ft.', 'Passive Perception 10']
      },
      attacks: [
        {
          id: 'lizard_bite',
          name: 'Mordisco Eléctrico',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d8 + 3',
          damageType: 'Piercing',
          description: 'Atrapa con sus pesadas mandíbulas impregnadas de chispas estáticas.'
        }
      ],
      abilities: [
        {
          id: 'thunder_clap',
          name: 'Descarga de Estática',
          type: 'active',
          description: 'Desata una onda de choque eléctrica que inflige 4 de daño de relámpago a todos los enemigos adyacentes.'
        }
      ],
      tacticalNotes: 'Su alta salud lo hace una pelea larga; mantente hidratado y usa protecciones contra rayos.',
      ecologyNotes: 'Su dieta ruda absorbe sales y minerales ferruginosos del agua de Cresta Trueno, catalizando energía eléctrica.',
      behaviorNotes: 'Su temperamento es pasivo, pero sus descargas de autodefensa son letales al verse acorralado.',
      atlasSeenText: 'Un gigantesco reptil cuadrúpedo de espalda dentada cubierto de escamas gruesas verduzcas.',
      atlasFoughtText: 'Usa pisadas sísmicas lentas combinadas con descargas letales de estática azulada de su lomo.',
      atlasDefeatedText: 'Su robusto pellejo se usa para forja de armaduras resistentes a la estática y rinde colas carnosas.',
      debugFullDescription: 'Lagarto Trueno completo para pruebas de daño por rayos y tanques duros.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // ==========================================
  // --- EXAMPLES OF 2 VETERANS, 2 ELITES, 2 RARES, 1 BOSS ---
  // ==========================================

  // --- VETERANS (2) ---
  elder_mottled_boar: {
    id: 'elder_mottled_boar',
    speciesId: 'boar',
    name: 'Elder Mottled Boar (Jabalí Moteado Anciano)',
    rank: 'veteran',
    classicLevelRange: [3, 4],
    rpgLevelRange: [1, 2],
    subzoneIds: ['valle_de_los_retos'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un jabalí salvaje robusto y sarnoso que ha sobrevivido a las patrullas del Valle de los Retos.',
    behavior: 'Muy agresivo, embiste inmediatamente usando ferocidad de carga directa al detectar olores extraños.',
    difficultyRank: 'moderate',
    discoveryText: 'Te topas con un robusto Jabalí Moteado Anciano afilando sus colmillos en el tronco reseco de un cactus.',
    atlasText: 'Jabalíes alfa que dominan los barrancos apartados del Valle de Pruebas. Sus colmillos rinden excelentes trofeos.',
    futureCombatRole: 'veteran_rammer',
    fullProfile: {
      creatureVariantId: 'elder_mottled_boar',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 11,
        hitPoints: 38,
        speed: '40 ft.',
        abilityScores: { str: 13, dex: 11, con: 14, int: 2, wis: 10, cha: 5 },
        savingThrows: ['Con +4'],
        senses: ['Tremorsense 20 ft.', 'Passive Perception 10', 'Olfato Avanzado']
      },
      attacks: [
        {
          id: 'elder_boar_ram',
          name: 'Embestida de Colmillo Rompedora',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d8 + 2',
          damageType: 'Piercing',
          description: 'El viejo jabalí sacude la cabeza de lado a lado levantando polvo con furia orca.'
        }
      ],
      abilities: [
        {
          id: 'unstoppable_momentum',
          name: 'Inercia Imparable',
          type: 'passive',
          description: 'Tiene ventaja en tiradas para resistir efectos de derribo o ralentización física.'
        }
      ],
      tacticalNotes: 'Usa barreras del terreno o trampas ralentizadoras complejas para aminorar su violento avance frontal.',
      ecologyNotes: 'Alfas indiscutibles del Valle de Pruebas que se alimentan de lagartos y bulbos profundos feculentos.',
      behaviorNotes: 'Extremadamente territorial; embestirá sin dudar a cualquier recolector que toque los arbustos de cactus.',
      atlasSeenText: 'Un jabalí macizo cubierto de cicatrices grises profundas con dos defensas de marfil amarillentas.',
      atlasFoughtText: 'Ataca con ráfagas consecutivas cargadas de ímpetu, resisitiendo golpes directos en la frente.',
      atlasDefeatedText: 'Sus colmillos macizos y piel endurecida rinden excelentes materiales de herrería orca.',
      debugFullDescription: 'Jabalí veterano balanceado.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  makrura_shell_claws: {
    id: 'makrura_shell_claws',
    speciesId: 'makrura',
    name: 'Clallot (Makrura Pinzas de Concha)',
    rank: 'veteran',
    classicLevelRange: [4, 5],
    rpgLevelRange: [2, 2],
    subzoneIds: ['playa_lanza_negra'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un makrura de color coral endurecido que ha sobrevivido a decenas de escaramuzas contra de trols.',
    behavior: 'Ronda la resaca costera de forma solitaria, golpeando el oleaje con pinzas de un azul violáceo fosforescente.',
    difficultyRank: 'moderate',
    discoveryText: 'El agua burbujea violentamente revelando a Clallot, un veterano Makrura de caparazón grueso.',
    atlasText: 'Se desplaza custodiando las calas costeras más ricas en algas salinas rojas.',
    futureCombatRole: 'veteran_brawler',
    fullProfile: {
      creatureVariantId: 'makrura_shell_claws',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 15,
        hitPoints: 48,
        speed: '25 ft., swim 40 ft.',
        abilityScores: { str: 14, dex: 11, con: 14, int: 6, wis: 11, cha: 5 },
        savingThrows: ['Str +4', 'Con +4'],
        damageResistances: ['Cold'],
        senses: ['Tremorsense 30 ft.', 'Passive Perception 11']
      },
      attacks: [
        {
          id: 'clallot_crush',
          name: 'Abrazo de Coral',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d8 + 2',
          damageType: 'Piercing',
          description: 'Atenaza con dureza trituradora usando su enorme garra derecha calcificada.'
        }
      ],
      abilities: [
        {
          id: 'fortified_carapace',
          name: 'Refugio de Coral',
          type: 'passive',
          description: 'Reduce a la mitad el daño físico de corte o perforación que recibe mientras su salud esté por encima del 50%.'
        }
      ],
      tacticalNotes: 'Usa daño mágico directo o armas contundentes de gran peso para quebrar su sólida coraza protectora.',
      ecologyNotes: 'Sujetos ancianos que han mudado su piel tantas veces que las algas coralinas crecen fusionadas al caparazón.',
      behaviorNotes: 'Permanece medio enterrado bajo el agua esperando bancos de peces o intrusos incoscentes.',
      atlasSeenText: 'Un enorme crustáceo con coral petrificado verde y rojo incrustado en su espalda rocosa.',
      atlasFoughtText: 'Esquiva poco pero su caparazón absorbe la gran mayoría de golpes de sables ordinarios.',
      atlasDefeatedText: 'Su carne densa cura heridas y las perlas menores de marea se pueden vender en asentamientos.',
      debugFullDescription: 'Crustáceo veterano para testeo de absorción de daño físico.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- ELITES (2) ---
  kul_tiras_captain: {
    id: 'kul_tiras_captain',
    speciesId: 'human_marine',
    name: 'Kul Tiras Taskmaster (Capataz de Kul Tiras)',
    rank: 'elite',
    classicLevelRange: [6, 8],
    rpgLevelRange: [2, 3],
    subzoneIds: ['fuerte_tiragarde'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un curtido capataz del Almirantazgo que impone disciplina despiadada bajo las banderas de Tiragarde.',
    behavior: 'Organiza defensas cerradas entre sus marinos, utilizando comandas de asedio coordinadas. Posee alta armadura.',
    difficultyRank: 'high',
    discoveryText: 'Un oficial fuertemente armado desenvaina un espadón templado gritando proclamas y ordenes en la torre del fuerte.',
    atlasText: 'Remanentes peligrosos de las fuerzas marinas invasoras. Su erradicación requiere una cuadrilla de iniciados orcos entrenados.',
    futureCombatRole: 'elite_commander',
    fullProfile: {
      creatureVariantId: 'kul_tiras_captain',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 16,
        hitPoints: 85,
        speed: '30 ft.',
        abilityScores: { str: 14, dex: 12, con: 14, int: 12, wis: 11, cha: 12 },
        savingThrows: ['Str +5', 'Con +5', 'Cha +4'],
        skills: ['Athletics +5', 'Intimidation +4'],
        senses: ['Passive Perception 11']
      },
      attacks: [
        {
          id: 'captain_greatsword',
          name: 'Embestida del Almirantazgo',
          type: 'melee',
          attackBonus: 5,
          target: 'Un objetivo',
          hitDamage: '2d6 + 3',
          damageType: 'Slashing',
          description: 'Descarga un golpe masivo bimanual con su espadón templado de Kul Tiras.'
        }
      ],
      abilities: [
        {
          id: 'tactical_shout',
          name: 'Grito de Disciplina',
          type: 'active',
          description: 'Aumenta el daño de ataque de todos los marinos adyacentes en +2 por 2 rondas.'
        }
      ],
      tacticalNotes: 'Separa al Capitán de sus subordinados para evitar que los empodere con sus gritos de mando.',
      ecologyNotes: 'Altos rangos navales supervivientes de la expedición de Proudmoore, determinados a aferrarse al bastión de piedra.',
      behaviorNotes: 'Comanda con orgullo inquebrantable, prefiriendo morir empuñando su espada antes de rendir el cuartel.',
      atlasSeenText: 'Un militar imponente con coraza dorada bruñida, hombreras decorativas y capa azul rasgada.',
      atlasFoughtText: 'Inflige ráfagas brutales de daño físico directo y realinea la patrulla aliada tácticamente.',
      atlasDefeatedText: 'Abandona sables ceremoniales grabados, gemas de Kul Tiras y mapas marítimos de Kalimdor.',
      debugFullDescription: 'Oficial de asedio de élite para testear empoderamientos grupales.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  razormane_thornweaver_elite: {
    id: 'razormane_thornweaver_elite',
    speciesId: 'quilboar',
    name: 'Razormane Thornweaver (Tejedor de Espinas Erguido)',
    rank: 'elite',
    classicLevelRange: [6, 8],
    rpgLevelRange: [2, 3],
    subzoneIds: ['terrenos_erizados'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Ermitaños místicos protegidos por un denso enramado viviente que drenan nutrientes elementales.',
    behavior: 'Invoca barreras de enramadas espinosas infranqueables que devuelven daño al portador de golpes cuerpo a cuerpo.',
    difficultyRank: 'high',
    discoveryText: 'Una enigmática figura engalanada con huesos y ramas curvadas de brezo desvía el viento murmurando cánticos.',
    atlasText: 'Élites sagrados del clan Razormane de Durotar oriental. Custodian de forma intransigente los abrevaderos del oeste.',
    futureCombatRole: 'elite_nature_druid',
    fullProfile: {
      creatureVariantId: 'razormane_thornweaver_elite',
      statProfile: {
        level: 4,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 14,
        hitPoints: 90,
        speed: '30 ft.',
        abilityScores: { str: 10, dex: 12, con: 14, int: 11, wis: 15, cha: 8 },
        savingThrows: ['Wis +5', 'Con +5'],
        senses: ['Tremorsense 30 ft.', 'Passive Perception 12']
      },
      attacks: [
        {
          id: 'thornweaver_bolt',
          name: 'Pica de Brezo Sangriento',
          type: 'ranged',
          attackBonus: 5,
          target: 'Un objetivo a distancia',
          hitDamage: '2d6 + 3',
          damageType: 'Nature',
          description: 'Dispara una densa estaca de espinas endurecidas con savia de pantano directa al pecho.'
        }
      ],
      abilities: [
        {
          id: 'grasping_vines',
          name: 'Enramada Constrictora',
          type: 'active',
          description: 'Atrapa y enreda los pies del enemigo infligiendo 3 de daño de naturaleza y bloqueando su movimiento por 2 rondas.'
        }
      ],
      tacticalNotes: 'Usa pócimas de libertad de movimiento u Oraciones de Naturaleza para romper las enramadas que te inmovilizan.',
      ecologyNotes: 'Chamanes erizados ancianos que se han retirado a los oasis occidentales para cultivar raíces mágicas gigantes.',
      behaviorNotes: 'Absolutamente hostiles; invocan zarzas agresoras de inmediato al avistar sementales o exploradores ajenos.',
      atlasSeenText: 'Un quilboar encorvado de largas púas blancas rodeado por una corona de zarzas vivientes autónomas.',
      atlasFoughtText: 'Combina el enraizamiento táctico con disparos destructivos de picas de pura madera elemental.',
      atlasDefeatedText: 'Deja raíces raras de brezo, báculos de madera espiritual sagrados y gemas ámbar de agilidad.',
      debugFullDescription: 'Élite místico druídico para probar la retención y control de masas en asaltos.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- RARES (2) ---
  sarkoth: {
    id: 'sarkoth',
    speciesId: 'scorpid',
    name: 'Sarkoth (Sarkoth)',
    rank: 'rare',
    classicLevelRange: [4, 4],
    rpgLevelRange: [2, 2],
    subzoneIds: ['valle_de_los_retos'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un escorpión gigante rutilante de caparazón negro-verdoso azabache con veneno altamente concentrado.',
    behavior: 'Permanece inmóvil al acecho bajo una saliente en El Secadal. Carga rápido y paraliza con su sutil toxina.',
    difficultyRank: 'high',
    discoveryText: '¡Avistas un rumor hecho realidad! Sarkoth resplandece en la penumbra bajo el barranco de las rocas.',
    atlasText: 'El legendario azote de los jóvenes reclutas orcos, famoso por su caparazón irrompible y veneno ardiente.',
    futureCombatRole: 'rare_poison_assassin',
    fullProfile: {
      creatureVariantId: 'sarkoth',
      statProfile: {
        level: 2,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 13,
        hitPoints: 45,
        speed: '35 ft.',
        abilityScores: { str: 13, dex: 14, con: 12, int: 3, wis: 11, cha: 4 },
        savingThrows: ['Dex +4'],
        skills: ['Stealth +4'],
        damageResistances: ['Poison'],
        senses: ['Tremorsense 40 ft.', 'Darkvision 60 ft.', 'Passive Perception 10']
      },
      attacks: [
        {
          id: 'sarkoth_claw',
          name: 'Garra Doble Silbante',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d6 + 2',
          damageType: 'Slashing',
          description: 'Sarkoth arremete con sus letales pinzas de color negro brillante acorralando a su presa.'
        },
        {
          id: 'sarkoth_sting',
          name: 'Aguijonazo de Escoria',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d4 + 2',
          damageType: 'Poison',
          description: 'Lanza un letal y veloz golpe con su enorme cola inyectando veneno ardiente.'
        }
      ],
      abilities: [
        {
          id: 'sarkoth_venom',
          name: 'Escoria Paralizante de Sarkoth',
          type: 'passive',
          description: 'El veneno inyectado por Sarkoth paraliza los músculos del objetivo, infligiendo 3 de daño de naturaleza por turno y reduciendo su velocidad a la mitad durante 2 turnos.'
        },
        {
          id: 'sarkoth_camouflage',
          name: 'Camuflaje de Sombras',
          type: 'passive',
          description: 'Tiene ventaja en tiradas de Sigilo cuando está en El Secadal o en zonas rocosas erosionadas.'
        }
      ],
      tacticalNotes: 'Evita ser flanqueado y usa purgas contra venenos o raciones curativas para contrarrestar el letal y ardiente veneno acoplado a su aguijón.',
      ecologyNotes: 'Un espécimen hipertrofiado único en Durotar, mutado por las trazas mágicas de asedio y los residuos de ponzoña en El Secadal.',
      behaviorNotes: 'Acecha bajo los peñascos en las orillas del Valle de los Retos, atacando salvajemente a cualquiera que perturbe su nido.',
      atlasSeenText: 'Un enorme alacrán de color oscuro con reflejos verdosos de quitina densa y blindada.',
      atlasFoughtText: 'Combate en ráfagas rápidas y furiosas, alternando ataques de pinzas letales y puñaladas de cola rápida.',
      atlasDefeatedText: 'Su caparazón irrompible rinde quitinas de alto valor y su glándula de veneno destila sustancias ácidas muy deseadas.',
      debugFullDescription: 'Sarkoth completo para auditar el sistema progresivo de revelado de datos del Atlas en nivel derrotado.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  gazz_uz: {
    id: 'gazz_uz',
    speciesId: 'cultist',
    name: "Gazz'uz (Gazz'uz)",
    rank: 'boss',
    classicLevelRange: [12, 14],
    rpgLevelRange: [4, 5],
    subzoneIds: ['roca_calavera'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Un orco nigromante consumido por el vacío vil y rodeado por fuego sombrío crepitante.',
    behavior: 'Teje magias prohibidas del vacío y desata ráfagas de dolor sombrío. Altamente escurridizo.',
    difficultyRank: 'deadly',
    discoveryText: "Ves una silueta orca coronada por un halo de brasas púrpuras crepitantes: ¡Es Gazz'uz!",
    atlasText: "Cabecilla renegado de la secta de la Hoja Ardiente que opera rituales oscuros de invocación de demonios.",
    futureCombatRole: 'rare_void_warlock',
    fullProfile: {
      creatureVariantId: 'gazz_uz',
      statProfile: {
        level: 4,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 13,
        hitPoints: 50,
        speed: '30 ft.',
        abilityScores: { str: 10, dex: 13, con: 12, int: 15, wis: 11, cha: 13 },
        savingThrows: ['Int +5', 'Cha +4'],
        senses: ['Darkvision 60 ft.', 'Passive Perception 11']
      },
      attacks: [
        {
          id: 'shadow_bolt_gazz',
          name: 'Descarga de Vacío Ardiente',
          type: 'ranged',
          attackBonus: 5,
          target: 'Un objetivo a distancia',
          hitDamage: '1d10 + 3',
          damageType: 'Shadow',
          description: "Gazz'uz teje un orbe ruidoso de energía purpúrea inestable antes de arrojarlo."
        }
      ],
      abilities: [
        {
          id: 'summon_voidwalker',
          name: 'Llamado del Vacío (Ayuda)',
          type: 'active',
          description: "Invoca un clon menor del vacío que desvía el próximo ataque directo recibido por Gazz'uz."
        }
      ],
      tacticalNotes: 'Interrumpe su invocación del vacío o prioriza bajar su salud antes de que pueda acumular barreras oscuras.',
      ecologyNotes: 'Un orco desterrado del clan que abrazó los pactos del vacío residual del Concilio de la Sombra.',
      behaviorNotes: 'Extremadamente hostil y soberbio; prefiere sacrificarse explotando en energía de vacío antes que rendirse.',
      atlasSeenText: 'Un orco brujo de ojos púrpuras fulgurantes que levita ligeramente sobre el suelo en Roca Calavera.',
      atlasFoughtText: "Se cubre con un escudo sombrío y dispara ráfagas abrasadoras mientras convoca sombras errantes.",
      atlasDefeatedText: "Deja su báculo quemado de la Hoja Ardiente, runas demoníacas raras e insignias de la secta.",
      debugFullDescription: "Rare Gazz'uz completo.",
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },

  // --- BOSS (1) ---
  captain_benedict: {
    id: 'captain_benedict',
    speciesId: 'human_marine',
    name: 'Lieutenant Benedict (Teniente Benedict)',
    rank: 'boss',
    classicLevelRange: [8, 9],
    rpgLevelRange: [3, 3],
    subzoneIds: ['fuerte_tiragarde'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'El comandante supremo de las fuerzas invasoras rebeldes humanas de Kul Tiras en Durotar.',
    behavior: 'Blande un mandoble heráldico pesado rindiendo tajo triple, invoca asaltos coordinados de mosquetes y posee alta resiliencia.',
    difficultyRank: 'deadly',
    discoveryText: '¡Frente a ti se yergue el implacable Teniente Benedict, portando la armadura dorada del Almirantazgo!',
    atlasText: 'Líder militar atrincherado en el torreón interior del Fuerte Tiragarde. Representa la mayor amenaza extranjera directa contra las fronteras de la nueva patria de la Horda.',
    futureCombatRole: 'world_boss_champion',
    fullProfile: {
      creatureVariantId: 'captain_benedict',
      statProfile: {
        level: 4,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 17,
        hitPoints: 120,
        speed: '30 ft.',
        abilityScores: { str: 16, dex: 12, con: 16, int: 11, wis: 12, cha: 14 },
        savingThrows: ['Str +6', 'Con +6', 'Cha +5'],
        senses: ['Passive Perception 12']
      },
      attacks: [
        {
          id: 'benedict_strike',
          name: 'Mandoble del León Marino',
          type: 'melee',
          attackBonus: 6,
          target: 'Un objetivo',
          hitDamage: '2d8 + 4',
          damageType: 'Slashing',
          description: 'Descarga un sablazo majestuoso de arriba a abajo con su pesado mandoble heráldico de Kul Tiras.'
        }
      ],
      abilities: [
        {
          id: 'summon_reinforcements',
          name: 'Llamada de Artillería',
          type: 'active',
          description: 'Ordena un disparo Coordinado de Mosquetes del fuerte en la posición de sus enemigos, infligiendo 12 de daño de perforación masiva repartidos en un área de 15 ft.'
        }
      ],
      tacticalNotes: 'Sepárense durante el combate para disminuir el daño masivo de la Llamada de Artillería y mantengan un sanador atento.',
      ecologyNotes: 'El comandante designado para asegurar la cabeza de puente de Kul Tiras en Kalimdor oriental, atrincherado con disciplina naval feroche.',
      behaviorNotes: 'Lucha con fanatismo inflexible, considerándose a sí mismo la última línea legítima civilizadora sobre las tierras de los salvajes de la Horda.',
      atlasSeenText: 'Un comandante alto, con armadura militar dorada del Almirantazgo reluciente, capa heráldica y un yelmo emplumado de gala militar.',
      atlasFoughtText: 'Bloquea y devuelve golpes con su mandoble pesado mientras convoca fuegos coordinados de artillería del torreón.',
      atlasDefeatedText: 'Rinde los planos de invasión secretos del Fuerte Tiragarde, la Llave de la Torre militar y su magnífico Espadón del León Marino.',
      debugFullDescription: 'Jefe final Benedict balanceado de Durotar.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  kolkar_centaur: {
    id: 'kolkar_centaur',
    speciesId: 'centaur',
    name: 'Kolkar Centaur (Centauro Kolkar)',
    rank: 'common',
    classicLevelRange: [6, 8],
    rpgLevelRange: [3, 3],
    subzoneIds: ['colinas_kolkar'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Centauros del clan Kolkar que asaltan caravanas desérticas sin piedad.',
    behavior: 'Altamente territorial, ataca con picas rústicas ante cualquier intruso.',
    difficultyRank: 'moderate',
    discoveryText: 'Divisas un centauro de piel curtida afilando una lanza de madera entre las dunas.',
    atlasText: 'Los centauros Kolkar dominan el Peñón Kolkar al oeste de Durotar, atacando constantemente a las caravanas orcas.',
    futureCombatRole: 'melee_fighter',
    fullProfile: {
      creatureVariantId: 'kolkar_centaur',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 11,
        hitPoints: 32,
        speed: '45 ft.',
        abilityScores: { str: 12, dex: 11, con: 12, int: 7, wis: 9, cha: 6 },
        savingThrows: ['Str +2'],
        senses: ['Passive Perception 9']
      },
      attacks: [
        {
          id: 'centaur_spear_strike',
          name: 'Lanzazo Kolkar',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1d6 + 1',
          damageType: 'Piercing',
          description: 'Acomete violentamente con su robusta lanza con punta de cantera.'
        }
      ],
      abilities: [],
      tacticalNotes: 'Su alta velocidad terrestre le permite acortar distancias muy rápido.',
      ecologyNotes: 'Los centauros son descendientes del semidiós Cenarius que se han vuelto violentos y tribales.',
      behaviorNotes: 'Patrullan en parejas alrededor del Peñón Kolkar defendiendo sus tiendas.',
      atlasSeenText: 'Un híbrido cuadrúpedo parte humano y parte caballo, de pelaje marrón cenizo.',
      atlasFoughtText: 'Carga con gran velocidad empuñando su lanza rústica.',
      atlasDefeatedText: 'Se obtienen pezuñas ásperas y lanzas talladas a mano de madera del desierto.',
      debugFullDescription: 'Centauro Kolkar común de dificultad moderada.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  kolkar_wrangler: {
    id: 'kolkar_wrangler',
    speciesId: 'centaur',
    name: 'Kolkar Wrangler (Adiestrador Kolkar)',
    rank: 'common',
    classicLevelRange: [8, 10],
    rpgLevelRange: [4, 4],
    subzoneIds: ['colinas_kolkar'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Veterano capturador y dominador de bestias del desierto del clan Kolkar.',
    behavior: 'Altamente peligroso; utiliza redes y azotes pesados combinados con silbidos tácticos.',
    difficultyRank: 'high',
    discoveryText: 'Un robusto adiestrador centauro patrulla portando una red de cáñamo grueso.',
    atlasText: 'Los adiestradores son responsables de entrenar hienas salvajes para apoyar las avanzadas tácticas de ataque del clan.',
    futureCombatRole: 'melee_disrupter',
    fullProfile: {
      creatureVariantId: 'kolkar_wrangler',
      statProfile: {
        level: 4,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 12,
        hitPoints: 42,
        speed: '45 ft.',
        abilityScores: { str: 13, dex: 12, con: 13, int: 8, wis: 10, cha: 7 },
        savingThrows: ['Str +3', 'Dex +3'],
        senses: ['Passive Perception 10']
      },
      attacks: [
        {
          id: 'wrangler_whip',
          name: 'Azote de Cuero',
          type: 'melee',
          attackBonus: 4,
          target: 'Un objetivo',
          hitDamage: '1d8 + 1',
          damageType: 'Slashing',
          description: 'Lanza un latigazo sibilante enfocado en desarmar u hostigar.'
        }
      ],
      abilities: [
        {
          id: 'net_throw',
          name: 'Lanzamiento de Red',
          type: 'active',
          description: 'Arroja una red pesada de espinas que inmoviliza al objetivo por 1 turno.'
        }
      ],
      tacticalNotes: 'Evita quedar enredado manteniéndolo a distancia o interrumpiendo su lanzamiento.',
      ecologyNotes: 'Utilizan látigos de cuero de lagarto trueno trenzado para someter a las hienas del desierto.',
      behaviorNotes: 'Comanda y defiende los corrales de bestias con gran disciplina.',
      atlasSeenText: 'Un centauro imponente con correas de cuero curtido y una red colgada en su lomo.',
      atlasFoughtText: 'Usa tácticas de control atrapando las piernas antes de reírse con desprecio.',
      atlasDefeatedText: 'Suelen rendir redes intactas de cazador y látigos de cuero resistentes.',
      debugFullDescription: 'Adiestrador Kolkar de rol strong.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  },
  southfury_snapper: {
    id: 'southfury_snapper',
    speciesId: 'turtle',
    name: 'Southfury Snapper (Tortuga Mordedora Furia del Sur)',
    rank: 'common',
    classicLevelRange: [6, 8],
    rpgLevelRange: [3, 3],
    subzoneIds: ['rio_furia_sur'],
    ecosystemIds: ['durotar_ecosystem'],
    source: 'wow-classic',
    canonical: true,
    description: 'Tortugas de río de caparazón espinoso rudo y mordisco letal.',
    behavior: 'Vigila el cauce fluvial de forma solitaria, mordiendo ferozmente si es amenazada.',
    difficultyRank: 'moderate',
    discoveryText: 'Una ruda Tortuga Mordedora asoma su cabeza picuda cerca de la orilla del Río Furia.',
    atlasText: 'Habitan en las orillas húmedas del Río Furia del Sur. Su caparazón resiste golpes masivos.',
    futureCombatRole: 'turtle_tank',
    fullProfile: {
      creatureVariantId: 'southfury_snapper',
      statProfile: {
        level: 3,
        rpgLevelSource: 'subzoneGameLevel+roleModifier',
        levelNormalizationNote: 'Normalized Durotar legacy RPG Level'
        armorClass: 14,
        hitPoints: 34,
        speed: '20 ft., swim 40 ft.',
        abilityScores: { str: 11, dex: 9, con: 14, int: 2, wis: 10, cha: 4 },
        savingThrows: ['Con +4'],
        senses: ['Passive Perception 10']
      },
      attacks: [
        {
          id: 'snapper_bite',
          name: 'Mascada Rápida',
          type: 'melee',
          attackBonus: 3,
          target: 'Un objetivo',
          hitDamage: '1d6 + 1',
          damageType: 'Piercing',
          description: 'Lanza su cuello flexible en un rápido y potente mordisco de sierra.'
        }
      ],
      abilities: [
        {
          id: 'spiked_shell',
          name: 'Caparazón de Púas',
          type: 'passive',
          description: 'Su robusto caparazón espinoso inflige 1 daño físico de regreso a los atacantes cuerpo a cuerpo.'
        }
      ],
      tacticalNotes: 'Sus movimientos son lentos en tierra pero resiste gran castigo. Elimínala con ataques mágicos o a distancia.',
      ecologyNotes: 'Se alimentan de pequeños peces y algas del lecho del río Furia del Sur.',
      behaviorNotes: 'Rara vez ataca proactivamente a menos que busques pescar en su territorio de anidación.',
      atlasSeenText: 'Una tortuga enorme de color verdoso apagado con un caparazón cubierto por picos duros.',
      atlasFoughtText: 'Se esconde parcialmente bajo su caparazón reduciendo el daño mientras muerde con precisión.',
      atlasDefeatedText: 'Abandona ricas carnes de tortuga tierna y trozos de caparazón espinoso apto para escudos rústicos.',
      debugFullDescription: 'Tortuga mordedora fluvial del Río Furia del Sur.',
      sourceReference: {
        source: 'wow-classic',
        canonical: true
      }
    }
  }
};
