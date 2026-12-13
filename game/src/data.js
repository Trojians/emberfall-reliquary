// Emberfall Reliquary — all card, enemy, relic and potion definitions.
// Original names, art motifs and numbers. Card text uses {d} damage, {b} block,
// {n} generic number placeholders filled from the (possibly upgraded) values.

export const CARDS = {
  // ---- starter deck ----
  ember_spark: { name: 'Ember Spark', cost: 1, type: 'attack', rarity: 'starter', art: 'spark', hue: 24,
    dmg: 6, text: 'Deal {d} damage.', up: { dmg: 9 } },
  ash_guard: { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', art: 'shield', hue: 210,
    blk: 5, text: 'Gain {b} Block.', up: { blk: 8 } },
  // ---- common ----
  cinder_dart: { name: 'Cinder Dart', cost: 0, type: 'attack', rarity: 'common', art: 'dart', hue: 16,
    dmg: 4, text: 'Deal {d} damage.', up: { dmg: 6 } },
  twin_flares: { name: 'Twin Flares', cost: 1, type: 'attack', rarity: 'common', art: 'twin', hue: 32,
    dmg: 4, hits: 2, text: 'Deal {d} damage twice.', up: { dmg: 5 } },
  slag_wall: { name: 'Slag Wall', cost: 2, type: 'skill', rarity: 'common', art: 'wall', hue: 200,
    blk: 11, text: 'Gain {b} Block.', up: { blk: 15 } },
  soot_step: { name: 'Soot Step', cost: 1, type: 'skill', rarity: 'common', art: 'step', hue: 190,
    blk: 4, draw: 1, text: 'Gain {b} Block. Draw {n} card.', n: 1, up: { blk: 6 } },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', art: 'kindle', hue: 40,
    energy: 1, exhaust: true, text: 'Gain {n} Energy. Exhaust.', n: 1, up: { energy: 2, n: 2 } },
  scorch_mark: { name: 'Scorch Mark', cost: 1, type: 'attack', rarity: 'common', art: 'mark', hue: 8,
    dmg: 5, vuln: 2, text: 'Deal {d} damage. Apply {n} Vulnerable.', n: 2, up: { dmg: 7, vuln: 3, n: 3 } },
  bellows: { name: 'Bellows Breath', cost: 1, type: 'skill', rarity: 'common', art: 'bellows', hue: 150,
    draw: 2, text: 'Draw {n} cards.', n: 2, up: { draw: 3, n: 3 } },
  iron_rations: { name: 'Iron Rations', cost: 1, type: 'skill', rarity: 'common', art: 'ration', hue: 90,
    heal: 4, exhaust: true, text: 'Heal {n} HP. Exhaust.', n: 4, up: { heal: 7, n: 7 } },
  // ---- uncommon ----
  furnace_arc: { name: 'Furnace Arc', cost: 2, type: 'attack', rarity: 'uncommon', art: 'arc', hue: 20,
    dmg: 9, aoe: true, text: 'Deal {d} damage to ALL enemies.', up: { dmg: 12 } },
  glass_dagger: { name: 'Glass Dagger', cost: 1, type: 'attack', rarity: 'uncommon', art: 'dagger', hue: 175,
    dmg: 8, draw: 1, text: 'Deal {d} damage. Draw {n} card.', n: 1, up: { dmg: 11 } },
  molten_heart: { name: 'Molten Heart', cost: 1, type: 'power', rarity: 'uncommon', art: 'heart', hue: 350,
    str: 2, text: 'Gain {n} Strength.', n: 2, up: { str: 3, n: 3 } },
  wick_armor: { name: 'Wick Armor', cost: 1, type: 'power', rarity: 'uncommon', art: 'armor', hue: 220,
    plated: 3, text: 'At the end of your turn, gain {n} Block.', n: 3, up: { plated: 4, n: 4 } },
  smoke_veil: { name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'uncommon', art: 'veil', hue: 260,
    blk: 7, weak: 1, aoeWeak: true, text: 'Gain {b} Block. Apply {n} Weak to ALL enemies.', n: 1, up: { blk: 10, weak: 2, n: 2 } },
  ember_rain: { name: 'Ember Rain', cost: 1, type: 'attack', rarity: 'uncommon', art: 'rain', hue: 28,
    dmg: 3, hits: 3, text: 'Deal {d} damage 3 times.', up: { dmg: 4 } },
  lantern_oil: { name: 'Lantern Oil', cost: 0, type: 'skill', rarity: 'uncommon', art: 'oil', hue: 45,
    draw: 2, exhaust: true, text: 'Draw {n} cards. Exhaust.', n: 2, up: { draw: 3, n: 3 } },
  quenched_blade: { name: 'Quenched Blade', cost: 2, type: 'attack', rarity: 'uncommon', art: 'blade', hue: 195,
    dmg: 14, text: 'Deal {d} damage.', up: { dmg: 19 } },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', art: 'wind', hue: 140,
    blk: 6, energy: 1, text: 'Gain {b} Block and {n} Energy.', n: 1, up: { blk: 9 } },
  // ---- rare ----
  supernova_bell: { name: 'Supernova Bell', cost: 3, type: 'attack', rarity: 'rare', art: 'bell', hue: 48,
    dmg: 24, aoe: true, text: 'Deal {d} damage to ALL enemies.', up: { dmg: 32 } },
  phoenix_rite: { name: 'Phoenix Rite', cost: 2, type: 'skill', rarity: 'rare', art: 'phoenix', hue: 12,
    heal: 12, str: 1, exhaust: true, text: 'Heal {n} HP. Gain 1 Strength. Exhaust.', n: 12, up: { heal: 18, n: 18 } },
  reliquary_key: { name: 'Reliquary Key', cost: 1, type: 'power', rarity: 'rare', art: 'key', hue: 52,
    drawPerTurn: 1, text: 'Draw {n} extra card each turn.', n: 1, up: { cost: 0 } },
  starfall: { name: 'Starfall', cost: 2, type: 'attack', rarity: 'rare', art: 'star', hue: 230,
    dmg: 7, hits: 2, aoe: true, text: 'Deal {d} damage twice to ALL enemies.', up: { dmg: 9 } },
  unburnt_crown: { name: 'Unburnt Crown', cost: 2, type: 'power', rarity: 'rare', art: 'crown', hue: 42,
    str: 3, plated: 2, text: 'Gain {n} Strength. At end of turn, gain 2 Block.', n: 3, up: { str: 4, n: 4 } },
  // ---- status / curse-ish ----
  damp_ash: { name: 'Damp Ash', cost: -1, type: 'status', rarity: 'status', art: 'ash', hue: 0,
    unplayable: true, text: 'Unplayable. Ethereal.', ethereal: true },
};

export const CARD_POOL = Object.keys(CARDS).filter((id) => ['common', 'uncommon', 'rare'].includes(CARDS[id].rarity));

// Enemy templates. moves: weighted list; each move {kind, dmg, hits, blk, str, addAsh, label}
export const ENEMIES = {
  soot_imp: { name: 'Soot Imp', hp: [24, 30], art: 'imp', hue: 265, scale: 0.92, moves: [
    { kind: 'attack', dmg: 6, w: 3 }, { kind: 'attack', dmg: 4, hits: 2, w: 2 }, { kind: 'buff', str: 1, w: 1 }] },
  cinder_hound: { name: 'Cinder Hound', hp: [30, 38], art: 'hound', hue: 18, scale: 1.0, moves: [
    { kind: 'attack', dmg: 8, w: 3 }, { kind: 'attack', dmg: 11, w: 2 }, { kind: 'debuff', weak: 1, w: 1 }] },
  ash_acolyte: { name: 'Ash Acolyte', hp: [34, 42], art: 'acolyte', hue: 200, scale: 1.0, moves: [
    { kind: 'attack', dmg: 7, w: 2 }, { kind: 'defend', blk: 9, w: 2 }, { kind: 'debuff', ash: 1, w: 2 }] },
  rust_golem: { name: 'Rust Golem', hp: [52, 62], art: 'golem', hue: 24, scale: 1.18, moves: [
    { kind: 'attack', dmg: 12, w: 3 }, { kind: 'defend', blk: 14, w: 2 }, { kind: 'attack', dmg: 16, w: 1 }] },
  gloom_moth: { name: 'Gloom Moth', hp: [26, 34], art: 'moth', hue: 285, scale: 0.95, moves: [
    { kind: 'attack', dmg: 5, hits: 2, w: 3 }, { kind: 'debuff', weak: 2, w: 1 }, { kind: 'attack', dmg: 9, w: 2 }] },
  lantern_wraith: { name: 'Lantern Wraith', hp: [44, 54], art: 'wraith', hue: 175, scale: 1.05, moves: [
    { kind: 'attack', dmg: 10, w: 3 }, { kind: 'debuff', ash: 2, w: 1 }, { kind: 'buff', str: 2, w: 1 }] },
  // elites
  forge_tyrant: { name: 'Forge Tyrant', hp: [96, 108], art: 'tyrant', hue: 8, scale: 1.3, elite: true, moves: [
    { kind: 'attack', dmg: 14, w: 3 }, { kind: 'attack', dmg: 7, hits: 3, w: 2 }, { kind: 'buff', str: 2, w: 1 }, { kind: 'defend', blk: 16, w: 1 }] },
  widow_of_sparks: { name: 'Widow of Sparks', hp: [84, 94], art: 'widow', hue: 320, scale: 1.22, elite: true, moves: [
    { kind: 'attack', dmg: 9, hits: 2, w: 3 }, { kind: 'debuff', ash: 2, weak: 1, w: 2 }, { kind: 'attack', dmg: 18, w: 2 }] },
  // boss
  hollow_keeper: { name: 'The Hollow Keeper', hp: [168, 168], art: 'keeper', hue: 45, scale: 1.55, boss: true, moves: [
    { kind: 'attack', dmg: 13, w: 3 }, { kind: 'attack', dmg: 8, hits: 2, w: 2 },
    { kind: 'debuff', ash: 2, w: 1 }, { kind: 'buff', str: 2, blk: 12, w: 1 }, { kind: 'attack', dmg: 21, w: 1 }] },
};

export const RELICS = {
  brass_compass: { name: 'Brass Compass', icon: 'compass', hue: 42, text: 'At the start of combat, draw 1 extra card.' },
  everlit_wick: { name: 'Everlit Wick', icon: 'flame', hue: 28, text: 'Gain 1 extra Energy on your first turn of combat.' },
  iron_lung: { name: 'Iron Lung', icon: 'lung', hue: 200, text: 'Raise max HP by 12 and heal 12.' },
  lucky_coal: { name: 'Lucky Coal', icon: 'coal', hue: 0, text: 'Gain 25% more gold from battles.' },
  thorn_censer: { name: 'Thorn Censer', icon: 'censer', hue: 130, text: 'At the start of your turn, deal 3 damage to ALL enemies.' },
  paper_crown: { name: 'Paper Crown', icon: 'crown', hue: 50, text: 'Start each combat with 6 Block.' },
  blood_amber: { name: 'Blood Amber', icon: 'amber', hue: 350, text: 'Heal 3 HP after each battle.' },
  twin_bell: { name: 'Twin Bell', icon: 'bell', hue: 48, text: 'Every 3rd attack card you play deals 6 extra damage.' },
};

export const POTIONS = {
  ember_draught: { name: 'Ember Draught', icon: 'flask', hue: 18, text: 'Deal 14 damage to a random enemy.' },
  stone_tonic: { name: 'Stone Tonic', icon: 'flask', hue: 210, text: 'Gain 14 Block.' },
  vigor_elixir: { name: 'Vigor Elixir', icon: 'flask', hue: 140, text: 'Gain 2 Energy and draw 2 cards.' },
  mending_salve: { name: 'Mending Salve', icon: 'flask', hue: 330, text: 'Heal 12 HP.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'A Shrine of Cold Ash', art: 'shrine',
    body: 'A stone bowl holds ash that never cools. Something glints at the bottom, and the ash seems to breathe, slow as a sleeper.',
    choices: [
      { label: 'Reach into the ash', sub: 'Lose 6 HP. Gain a random relic.', fx: 'shrine_reach' },
      { label: 'Warm your hands', sub: 'Heal 10 HP.', fx: 'heal10' },
      { label: 'Walk on', sub: 'Nothing happens.', fx: 'none' } ] },
  { id: 'merchant_ghost', title: 'The Toll-Keeper’s Ghost', art: 'ghost',
    body: '“A toll for the stairs,” sighs a translucent keeper, holding out a palm of smoke. “Coin, card, or candlelight — I am not particular.”',
    choices: [
      { label: 'Pay 40 gold', sub: 'Gain a rare card.', fx: 'toll_gold' },
      { label: 'Offer a card', sub: 'Remove a random card from your deck. Gain 30 gold.', fx: 'toll_card' },
      { label: 'Refuse and fight', sub: 'Battle a Lantern Wraith for a relic.', fx: 'toll_fight' } ] },
  { id: 'forge', title: 'The Abandoned Forge', art: 'forge',
    body: 'The bellows still sigh on their own. Your cards hum near the anvil, as if they remember being something sharper.',
    choices: [
      { label: 'Work the forge', sub: 'Upgrade a random card.', fx: 'forge_upgrade' },
      { label: 'Melt down scrap', sub: 'Gain 45 gold.', fx: 'gold45' },
      { label: 'Rest by the coals', sub: 'Heal 8 HP.', fx: 'heal8' } ] },
];
