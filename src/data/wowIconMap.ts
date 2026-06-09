export const BASE_ICON_URL = "https://wow.zamimg.com/images/wow/icons/large/";

export const wowIconMap: Record<string, { iconName: string; fallback: boolean; fallbackReason?: string }> = {
  // Racial
  BloodFury: { iconName: 'racial_orc_berserkerstrength', fallback: false },
  HumanSpirit: { iconName: 'spell_holy_resurrection', fallback: true, fallbackReason: 'Espíritu humano' },
  Shadowmeld: { iconName: 'ability_ambush', fallback: false },
  WarStomp: { iconName: 'ability_warstomp', fallback: false },
  Berserking: { iconName: 'racial_troll_berserk', fallback: false },
  WillOfTheForsaken: { iconName: 'spell_shadow_raisedead', fallback: false },

  // Class
  Kalimag: { iconName: 'inv_misc_book_09', fallback: true, fallbackReason: 'Idioma elemental' },
  Spellcasting: { iconName: 'spell_nature_lightning', fallback: true, fallbackReason: 'Lanzamiento de conjuros chamánicos' },
  Totemist: { iconName: 'ability_shaman_earthbindtotem', fallback: false },
  SpiritBeast: { iconName: 'spell_nature_spiritwolf', fallback: false },
  TotemicProjection: { iconName: 'ability_shaman_totemicmastery', fallback: false },
  FarSight: { iconName: 'spell_nature_farsight', fallback: false },

  // Attunements & Bindings
  AttunementAir: { iconName: 'spell_nature_elementalshields', fallback: true, fallbackReason: 'Afinidad Aire' },
  AttunementEarth: { iconName: 'spell_nature_stoneskintotem', fallback: true, fallbackReason: 'Afinidad Tierra' },
  AttunementFire: { iconName: 'spell_fire_firearmor', fallback: true, fallbackReason: 'Afinidad Fuego' },
  AttunementWater: { iconName: 'spell_nature_healingstreamtotem', fallback: true, fallbackReason: 'Afinidad Agua' },
  
  BindingElemental: { iconName: 'spell_nature_wispheal', fallback: true, fallbackReason: 'Elemental' },
  BindingEnhancement: { iconName: 'ability_shaman_stormstrike', fallback: true, fallbackReason: 'Mejora' },
  BindingRestoration: { iconName: 'spell_nature_magicimmunity', fallback: true, fallbackReason: 'Restauración' },

  // Totem Powers
  GraceOfAir: { iconName: 'spell_nature_invisibilitytotem', fallback: false },
  StrengthOfEarth: { iconName: 'spell_nature_earthbindtotem', fallback: false },
  Flametongue: { iconName: 'spell_nature_guardianward', fallback: false },
  CleansingStream: { iconName: 'spell_nature_diseasecleansingtotem', fallback: false },
  WindfuryTotem: { iconName: 'spell_nature_windfury', fallback: false },

  // Binding Traits & Totems
  TranquilMind: { iconName: 'spell_nature_brilliance', fallback: true, fallbackReason: 'Tranquil Mind' },
  ElementalFury: { iconName: 'spell_nature_elementalshields', fallback: true, fallbackReason: 'Furia Elemental' },
  EchoOfTheElements: { iconName: 'spell_nature_wispsplode', fallback: true, fallbackReason: 'Eco de los Elementos' },
  MartialCalling: { iconName: 'ability_warrior_battleshout', fallback: true, fallbackReason: 'Llamado Marcial' },
  MaelstromWeapon: { iconName: 'spell_shaman_maelstromweapon', fallback: false },
  ExtraAttack: { iconName: 'ability_warrior_punishingblow', fallback: true, fallbackReason: 'Ataque Adicional' },
  Riptide: { iconName: 'spell_nature_riptide', fallback: false },
  AncestralGuidance: { iconName: 'spell_shaman_ancestralguidance', fallback: false },
  NullifyingForces: { iconName: 'spell_nature_purge', fallback: true, fallbackReason: 'Fuerzas Anuladoras' },

  // Weapon Strikes
  Bouldering: { iconName: 'ability_warrior_sunder', fallback: true, fallbackReason: 'Golpe físico con tierra' },
  ElementalLash: { iconName: 'spell_nature_chainlightning', fallback: true, fallbackReason: 'Látigo elemental' },
  ElementalStrike: { iconName: 'spell_nature_elementalprecision', fallback: true, fallbackReason: 'Golpe elemental' },
  Frostbrand: { iconName: 'ability_shaman_frostbrandweapon', fallback: false },
  Rockbite: { iconName: 'ability_shaman_rockbiterweapon', fallback: false },
  Stormstrike: { iconName: 'ability_shaman_stormstrike', fallback: false },
  Crashing: { iconName: 'ability_warrior_earthshatter', fallback: true, fallbackReason: 'Golpe sísmico' },

  // Spells
  LightningShield: { iconName: 'spell_nature_lightningshield', fallback: false },
  LightningBlast: { iconName: 'spell_nature_lightning', fallback: true, fallbackReason: 'Cantrip de relámpago' },
  HealingRain: { iconName: 'spell_nature_healingway', fallback: true, fallbackReason: 'Lluvia sanadora' },
  EarthenSpike: { iconName: 'spell_nature_earthquake', fallback: true, fallbackReason: 'Púa de tierra' },
  LavaBurst: { iconName: 'spell_shaman_lavaburst', fallback: false },
  InvokeElements: { iconName: 'spell_nature_earthbind', fallback: true },
  Frostbite: { iconName: 'spell_frost_frostbolt02', fallback: true },
  ProduceFlame: { iconName: 'spell_fire_flamebolt', fallback: true },
  ShockingGrasp: { iconName: 'spell_nature_chainlightning', fallback: true },
  Thunderwave: { iconName: 'spell_nature_thunderclap', fallback: true },
  ElementalShock: { iconName: 'spell_nature_earthshock', fallback: false },
  CallLightning: { iconName: 'spell_nature_callstorm', fallback: false },

  // New Shaman Spells - Cantrips
  BoomingBlade: { iconName: 'spell_nature_storm', fallback: true },
  ControlFlames: { iconName: 'spell_fire_fire', fallback: true },
  CreateBonfire: { iconName: 'spell_fire_incinerate', fallback: true },
  FireBolt: { iconName: 'spell_fire_firebolt', fallback: true },
  Gust: { iconName: 'spell_nature_cyclone', fallback: true },
  LightningLure: { iconName: 'spell_nature_chainlightning', fallback: true },
  Mending: { iconName: 'trade_engineering', fallback: true },
  MoldEarth: { iconName: 'spell_nature_earthquake', fallback: true },
  ShapeWater: { iconName: 'spell_frost_frost', fallback: true },
  Thunderclap: { iconName: 'spell_nature_earthbind', fallback: true },

  // Level 1
  AbsorbElements: { iconName: 'spell_nature_elementalshields', fallback: true },
  CreateOrDestroyWater: { iconName: 'spell_frost_summonwaterelemental', fallback: true },
  CureWounds: { iconName: 'spell_nature_healingtouch', fallback: true },
  DetectMagic: { iconName: 'spell_holy_magicalsentry', fallback: true },
  DetectPoisonAndDisease: { iconName: 'spell_nature_nullifypoison', fallback: true },
  EarthTremor: { iconName: 'spell_nature_earthquake', fallback: true },
  FogCloud: { iconName: 'spell_frost_chillingblast', fallback: true },
  SearingSmite: { iconName: 'spell_fire_immolation', fallback: true },
  ThunderousSmite: { iconName: 'spell_nature_lightning', fallback: true },

  // Level 2
  Augury: { iconName: 'spell_nature_farsight', fallback: true },
  ContinualFlame: { iconName: 'spell_fire_sealoffire', fallback: true },
  DustDevil: { iconName: 'spell_nature_cyclone', fallback: true },
  GustOfWind: { iconName: 'spell_nature_cyclone', fallback: true },
  HealingSpirit: { iconName: 'spell_holy_spiritualguidence', fallback: true },
  HeatMetal: { iconName: 'spell_fire_burnout', fallback: true },
  LesserRestoration: { iconName: 'spell_nature_removecurse', fallback: true },
  MaximiliansEarthenGrasp: { iconName: 'spell_nature_stranglevine', fallback: true },
  ProtectionFromPoison: { iconName: 'spell_nature_poisoncleansingtotem', fallback: true },
  Shatter: { iconName: 'spell_nature_earthquake', fallback: true },
  Skywrite: { iconName: 'spell_holy_divineintervention', fallback: true },
  WardingWind: { iconName: 'spell_nature_invisibilitytotem', fallback: true },

  // Level 3
  ChainHeal: { iconName: 'spell_nature_healingwavegreater', fallback: false },
  Counterspell: { iconName: 'spell_frost_iceshock', fallback: true },
  DispelMagic: { iconName: 'spell_nature_moonkey', fallback: true },
  EruptingEarth: { iconName: 'spell_nature_earthquake', fallback: true },
  LightningBolt: { iconName: 'spell_nature_lightning', fallback: false },
  MagicCircle: { iconName: 'spell_nature_astralrecal', fallback: true },
  MeldIntoStone: { iconName: 'spell_nature_stoneskintotem', fallback: true },
  ProtectionFromEnergy: { iconName: 'spell_nature_resistancetotem', fallback: true },
  Revivify: { iconName: 'spell_holy_resurrection', fallback: true },
  SpiritGuardians: { iconName: 'spell_holy_powerwordshield', fallback: true },
  ThunderStep: { iconName: 'spell_nature_astralrecal', fallback: true },
  TidalWave: { iconName: 'spell_frost_summonwaterelemental', fallback: true },
  WallOfWater: { iconName: 'spell_frost_frost', fallback: true },
  WaterBreathing: { iconName: 'spell_nature_waterbreathing', fallback: false },
  WaterWalk: { iconName: 'spell_nature_waterwalking', fallback: false },
  WindWall: { iconName: 'spell_nature_cyclone', fallback: true },

  // Level 4
  ConjureMinorElementals: { iconName: 'spell_nature_elementalshields', fallback: true },
  ControlWater: { iconName: 'spell_frost_frost', fallback: true },
  ElementalBane: { iconName: 'spell_nature_elementalprecision', fallback: true },
  FreedomOfMovement: { iconName: 'spell_holy_freedomofmovement', fallback: true },
  LocateCreature: { iconName: 'spell_nature_bloodlust', fallback: true },
  Polymorph: { iconName: 'spell_nature_polymorph', fallback: false },
  StoneShape: { iconName: 'spell_nature_earthquake', fallback: true },
  Stoneskin: { iconName: 'spell_nature_stoneskintotem', fallback: true },
  StormSphere: { iconName: 'spell_nature_callstorm', fallback: true },
  WallOfFire: { iconName: 'spell_fire_fire', fallback: true },
  WaterySphere: { iconName: 'spell_frost_chillingblast', fallback: true },

  // Level 5
  BloodlustAndHeroism: { iconName: 'spell_nature_bloodlust', fallback: false },
  CommuneWithNature: { iconName: 'spell_nature_elementalshields', fallback: true },
  ConjureElemental: { iconName: 'spell_nature_earthquake', fallback: true },
  ControlWinds: { iconName: 'spell_nature_cyclone', fallback: true },
  GreaterRestoration: { iconName: 'spell_nature_healingtouch', fallback: true },
  LegendLore: { iconName: 'spell_holy_magicalsentry', fallback: true },
  Maelstrom: { iconName: 'spell_frost_chillingblast', fallback: true },
  MassCureWounds: { iconName: 'spell_nature_healingway', fallback: true },
  Reincarnation: { iconName: 'spell_nature_reincarnation', fallback: false },
  Scrying: { iconName: 'spell_holy_magicalsentry', fallback: true },
  SteelWindStrike: { iconName: 'spell_nature_storm', fallback: true },
  WallOfStone: { iconName: 'spell_nature_stoneskintotem', fallback: true }

};

export const getIconUrl = (key: string): string => {
  const mapping = wowIconMap[key];
  if (mapping) {
    return `${BASE_ICON_URL}${mapping.iconName}.jpg`;
  }
  if (key && key.toLowerCase().match(/^(inv|spell|ability|racial|trade)_/)) {
    return `${BASE_ICON_URL}${key.toLowerCase()}.jpg`;
  }
  return `${BASE_ICON_URL}inv_misc_questionmark.jpg`;
};
