// Emberfall Reliquary — a complete roguelike deckbuilder.
// Climb the drowned lighthouse: pick a path on the room map, fight card
// battles against creatures with telegraphed intents, draft new cards,
// collect relics and potions, and relight the lamp — or fall trying.
import { CARDS, CARD_POOL, ENEMIES, RELICS, POTIONS, EVENTS } from './data.js';
import { cardArt, creatureArt, heroArt, lighthouseArt, icon } from './art.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const $app = document.getElementById('app');
const $status = document.getElementById('status');
const params = new URLSearchParams(location.search);

// ---------- seeded RNG ----------
let seed = (parseInt(params.get('seed') || '0', 10) || (Math.random() * 1e9)) >>> 0;
function rnd() { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- run state ----------
const FLOORS = 15;
let G = null;
function newRun() {
  G = {
    hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: [...Array(5).fill('ember_spark'), ...Array(4).fill('ash_guard'), 'scorch_mark', 'bellows'].map((id) => ({ id, up: false })),
    relics: [], potions: [null, null, null],
    map: genMap(), pos: null, // pos = {floor, idx} of current node; floor 0 = entry row
    stats: { battles: 0, elites: 0, cards: 0, goldEarned: 0, dmgDealt: 0, turns: 0 },
    screen: 'title', combat: null, pending: null, removePrice: 75,
  };
}
function genMap() {
  // rows 1..FLOORS; last row is the boss. Each row 2-4 nodes (boss row 1).
  const rows = [];
  for (let f = 1; f <= FLOORS; f++) {
    if (f === FLOORS) { rows.push([{ type: 'boss', x: 0.5 }]); continue; }
    if (f === FLOORS - 1) { rows.push([{ type: 'rest', x: 0.32 }, { type: 'rest', x: 0.68 }]); continue; }
    const n = f === 1 ? 3 : ri(2, 4);
    const row = [];
    for (let i = 0; i < n; i++) {
      let type = 'battle';
      const r = rnd();
      if (f > 3 && r < 0.14) type = 'elite';
      else if (r < 0.26) type = 'event';
      else if (r < 0.36) type = 'shop';
      else if (r < 0.46) type = 'rest';
      if (f === 1) type = 'battle';
      row.push({ type, x: n === 1 ? 0.5 : 0.14 + (0.72 * i) / (n - 1) + (rnd() - 0.5) * 0.09 + (f % 2 ? 0.02 : -0.02) });
    }
    if (!row.some((nd) => nd.type === 'battle' || nd.type === 'elite')) row[0].type = 'battle';
    rows.push(row);
  }
  // edges: each node connects to 1-2 nearest nodes in the next row; ensure coverage
  rows.forEach((row, fi) => {
    const next = rows[fi + 1]; if (!next) return;
    row.forEach((nd) => {
      const sorted = next.map((t, ti) => ({ ti, d: Math.abs(t.x - nd.x) })).sort((a, b) => a.d - b.d);
      nd.next = [sorted[0].ti];
      if (sorted[1] && rnd() < 0.55) nd.next.push(sorted[1].ti);
    });
    next.forEach((t, ti) => { if (!row.some((nd) => nd.next.includes(ti))) { const src = row.reduce((a, b) => Math.abs(b.x - t.x) < Math.abs(a.x - t.x) ? b : a); src.next.push(ti); } });
    row.forEach((nd) => { nd.next = [...new Set(nd.next)].sort(); });
  });
  return rows;
}
const nodeAt = (f, i) => G.map[f - 1][i];
function reachable() {
  if (!G.pos) return G.map[0].map((_, i) => ({ floor: 1, idx: i }));
  const cur = nodeAt(G.pos.floor, G.pos.idx);
  return (cur.next || []).map((i) => ({ floor: G.pos.floor + 1, idx: i }));
}

// ---------- card helpers ----------
function cardDef(c) {
  const base = CARDS[c.id];
  return c.up && base.up ? { ...base, ...base.up } : base;
}
function cardText(c) {
  const d = cardDef(c);
  return esc(d.text)
    .replace('{d}', `<b>${d.dmg + (G?.combat ? G.combat.str : 0)}</b>`)
    .replace('{b}', `<b>${d.blk}</b>`)
    .replace('{n}', `<b>${d.n ?? ''}</b>`);
}
function cardHTML(c, cls = '', attrs = '') {
  const d = cardDef(c);
  const cost = d.cost < 0 ? '—' : d.cost;
  return `<div class="card rarity-${d.rarity} type-${d.type} ${c.up ? 'upgraded' : ''} ${cls}" ${attrs}
    role="button" aria-label="${esc(d.name)}${c.up ? ' upgraded' : ''}, cost ${cost}">
    <div class="cost ${d.cost === 0 ? 'free' : ''}">${cost}</div>
    <div class="cname">${esc(d.name)}${c.up ? ' +' : ''}</div>
    <div class="cart">${cardArt(d)}</div>
    <div class="ctype">${d.type}</div>
    <div class="ctext"><span>${cardText(c)}</span></div>
    <div class="crarity">${d.rarity}</div></div>`;
}
function rollCardChoices(n = 3, rareBoost = 0) {
  const out = [], seen = new Set();
  while (out.length < n) {
    const r = rnd();
    const rarity = r < 0.08 + rareBoost ? 'rare' : r < 0.42 + rareBoost ? 'uncommon' : 'common';
    const pool = CARD_POOL.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) continue;
    const id = pick(pool); seen.add(id); out.push({ id, up: false });
  }
  return out;
}
function gainRelic(id) {
  if (!id) { const pool = Object.keys(RELICS).filter((r) => !G.relics.includes(r)); if (!pool.length) return null; id = pick(pool); }
  G.relics.push(id);
  if (id === 'iron_lung') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  return id;
}
const hasRelic = (id) => G.relics.includes(id);

// ---------- chrome (top bar) ----------
function topbar() {
  const pct = Math.max(0, (G.hp / G.maxHp) * 100);
  return `<div class="topbar">
    <div class="logo">EMBERFALL<small>RELIQUARY</small></div>
    <div class="hpwrap"><div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
      <div class="hptext">${icon('heart', 13)}&nbsp;${G.hp} / ${G.maxHp}</div></div></div>
    <div class="stat" title="Gold">${icon('coin')} ${G.gold}</div>
    <div class="stat" title="Floor">${icon('up')} Floor ${Math.max(1, G.floor)} / ${FLOORS}</div>
    <button class="iconbtn" data-act="deck" title="View deck (D)">${icon('deck', 16)} Deck ${G.deck.length}</button>
    <div class="relics">${G.relics.map((r) => `<div class="relic" title="${esc(RELICS[r].name)} — ${esc(RELICS[r].text)}">${icon(RELICS[r].icon, 19)}</div>`).join('')}</div>
    <div class="potions">${G.potions.map((p, i) => p
      ? `<button class="potion full" style="--h:${POTIONS[p].hue}" data-act="potion" data-i="${i}" title="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].text)}">${icon('flask', 19)}</button>`
      : `<div class="potion" title="Empty potion slot">${icon('flask', 17)}</div>`).join('')}</div>
    <button class="iconbtn" data-act="mute" title="Mute (M)">${isMuted() ? 'Muted' : 'Sound'}</button>
  </div>`;
}
function render(html) { $app.innerHTML = html; bindChrome(); }
function bindChrome() {
  $app.querySelectorAll('[data-act="deck"]').forEach((b) => b.onclick = () => { sfx.click(); showDeck(); });
  $app.querySelectorAll('[data-act="mute"]').forEach((b) => b.onclick = () => { toggleMute(); refresh(); });
  $app.querySelectorAll('[data-act="potion"]').forEach((b) => b.onclick = () => usePotion(+b.dataset.i));
}
function refresh() { SCREENS[G.screen](); }
function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  $status.textContent = msg;
}
function showDeck() {
  const sorted = [...G.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<h2>Your Deck — ${G.deck.length} cards</h2>
    <div class="deckgrid">${sorted.map((c) => cardHTML(c, 'small')).join('')}</div>
    <button class="btn ghost">Close (Esc)</button>`;
  ov.querySelector('button').onclick = () => ov.remove();
  ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
  document.body.appendChild(ov);
}

// ---------- title ----------
function screenTitle() {
  G.screen = 'title';
  render(`<div class="screen"><div class="center" style="gap:13px">
    <div class="titleart">${lighthouseArt()}</div>
    <h1 class="title">Emberfall Reliquary</h1>
    <p class="subtitle">The lighthouse drowned a century ago, but its lamp still burns below the waves.
    You are its last keeper. Climb fifteen floors of flooded dark with nothing but a deck of ember-cards,
    read each creature's intent, and relight the lamp — or join the ash.</p>
    <div class="howto">
      <div><b>${icon('deck', 16)} Build your deck</b>Win battles to draft 1 of 3 cards. Rest to upgrade, shop to remove weak cards, hoard relics and potions.</div>
      <div><b>${icon('energy', 16)} Spend energy wisely</b>Each turn: 3 Energy, draw 5. Attacks hurt, skills guard, powers last the whole fight. Block melts at turn's end.</div>
      <div><b>${icon('sword', 16)} Read the intent</b>Every enemy telegraphs its next move above its head. Block the big hits, race the buffs, fear the boss.</div>
    </div>
    <button class="btn" id="start">Begin the Climb</button>
    <p class="keys">Mouse to play · <kbd>1</kbd>–<kbd>9</kbd> select card · <kbd>Space</kbd> end turn · <kbd>D</kbd> deck · <kbd>M</kbd> mute · <kbd>Esc</kbd> cancel</p>
  </div></div>`);
  document.getElementById('start').onclick = () => { sfx.power(); screenMap(); };
}

// ---------- map ----------
const NODE_ICON = { battle: 'sword', elite: 'skull', shop: 'shop', rest: 'rest', event: 'event', boss: 'boss' };
const NODE_LABEL = { battle: 'Battle', elite: 'Elite', shop: 'Shop', rest: 'Rest', event: 'Mystery', boss: 'The Keeper' };
function screenMap() {
  G.screen = 'map';
  const reach = reachable();
  const isReach = (f, i) => reach.some((r) => r.floor === f && r.idx === i);
  const yOf = (f) => 97.5 - ((f - 1) / (FLOORS - 1)) * 94; // percent, boss at top
  let edges = '';
  G.map.forEach((row, fi) => row.forEach((nd) => (nd.next || []).forEach((ti) => {
    const t = G.map[fi + 1][ti];
    const hot = G.pos && G.pos.floor === fi + 1 && nd === nodeAt(G.pos.floor, G.pos.idx);
    edges += `<line x1="${nd.x * 100}" y1="${yOf(fi + 1)}" x2="${t.x * 100}" y2="${yOf(fi + 2)}"
      stroke="${hot ? '#ff8a3c' : 'rgba(185,168,136,.38)'}" stroke-width="${hot ? 0.55 : 0.32}" stroke-dasharray="1.1 0.9"/>`;
  })));
  const nodes = G.map.map((row, fi) => row.map((nd, i) => {
    const f = fi + 1;
    const cls = ['node', nd.type,
      G.pos && f < G.pos.floor ? 'done' : '',
      G.pos && f === G.pos.floor && i === G.pos.idx ? 'current' : '',
      isReach(f, i) ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${nd.x * 100}%;top:${yOf(f)}%" data-f="${f}" data-i="${i}"
      ${isReach(f, i) ? '' : 'disabled'} title="Floor ${f} — ${NODE_LABEL[nd.type]}">
      ${icon(NODE_ICON[nd.type], nd.type === 'boss' ? 36 : 25)}<span class="nlabel">${NODE_LABEL[nd.type]}</span></button>`;
  }).join('')).join('');
  const floors = G.map.map((_, fi) => `<div class="floorlab" style="top:${yOf(fi + 1)}%">F${fi + 1}</div>`).join('');
  render(`${topbar()}<div class="screen"><div class="mapwrap">
    <div class="maptitle"><h2>The Drowned Stair</h2>
    <p>${G.pos ? 'Choose your next room — the lamp waits at the top.' : 'Choose your first room. Every path ends at the Hollow Keeper.'}</p></div>
    <div class="mapnodes"><svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>${floors}${nodes}</div>
  </div></div>`);
  $app.querySelectorAll('.node.reachable').forEach((b) => b.onclick = () => enterNode(+b.dataset.f, +b.dataset.i));
}
function enterNode(f, i) {
  G.pos = { floor: f, idx: i }; G.floor = f;
  const type = nodeAt(f, i).type;
  sfx.click();
  if (type === 'battle') startCombat(false, false);
  else if (type === 'elite') startCombat(true, false);
  else if (type === 'boss') startCombat(false, true);
  else if (type === 'shop') screenShop();
  else if (type === 'rest') screenRest();
  else screenEvent();
}

// ---------- combat ----------
function encounterFor(elite, boss) {
  const f = G.floor;
  if (boss) return ['hollow_keeper'];
  if (elite) return [pick(['forge_tyrant', 'widow_of_sparks'])];
  const early = [['soot_imp'], ['cinder_hound'], ['soot_imp', 'soot_imp'], ['gloom_moth'], ['ash_acolyte']];
  const mid = [['cinder_hound', 'soot_imp'], ['ash_acolyte', 'gloom_moth'], ['rust_golem'], ['lantern_wraith'], ['gloom_moth', 'gloom_moth']];
  const late = [['rust_golem', 'soot_imp'], ['lantern_wraith', 'ash_acolyte'], ['cinder_hound', 'cinder_hound'], ['rust_golem'], ['lantern_wraith', 'gloom_moth']];
  return pick(f <= 4 ? early : f <= 9 ? mid : late);
}
function makeEnemy(id) {
  const t = ENEMIES[id];
  const hp = ri(t.hp[0], t.hp[1]) + (G.floor > 10 && !t.boss && !t.elite ? 6 : 0);
  return { id, ...t, hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, intent: null, lastKind: null };
}
function rollIntent(e) {
  let moves = e.moves;
  if (e.lastKind === 'buff') moves = moves.filter((m) => m.kind !== 'buff');
  const total = moves.reduce((s, m) => s + m.w, 0);
  let r = rnd() * total;
  for (const m of moves) { r -= m.w; if (r <= 0) { e.intent = m; e.lastKind = m.kind; return; } }
  e.intent = moves[0]; e.lastKind = moves[0].kind;
}
function startCombat(elite, boss, rewardOverride = null) {
  const enemies = encounterFor(elite, boss).map(makeEnemy);
  enemies.forEach(rollIntent);
  G.combat = {
    enemies, elite, boss, rewardOverride,
    drawPile: shuffle(G.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: hasRelic('paper_crown') ? 6 : 0, str: 0, plated: 0,
    drawPerTurn: 5 + (hasRelic('brass_compass') ? 1 : 0), turn: 0, selected: -1, busy: false,
    attacksPlayed: 0, over: false,
  };
  G.screen = 'combat';
  drawCards(G.combat.drawPerTurn);
  if (hasRelic('everlit_wick')) G.combat.energy += 1;
  G.combat.turn = 1; G.stats.turns++;
  renderCombat(boss ? 'THE HOLLOW KEEPER' : elite ? 'ELITE!' : null,
    boss ? 'Relight the lamp — or join the ash' : elite ? 'A greater terror bars the stair' : null);
  sfx.turn();
}
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { if (!c.discard.length) break; c.drawPile = shuffle(c.discard); c.discard = []; }
    if (c.hand.length >= 10) break;
    c.hand.push(c.drawPile.pop());
  }
}
function intentHTML(e) {
  const m = e.intent; if (!m) return '';
  if (m.kind === 'attack') {
    const dmg = Math.max(0, Math.floor((m.dmg + e.str) * (e.weak > 0 ? 0.75 : 1)));
    return `<div class="intent atk" title="Intends to attack">${icon('sword', 17)} ${dmg}${m.hits > 1 ? ` ×${m.hits}` : ''}</div>`;
  }
  if (m.kind === 'defend') return `<div class="intent def" title="Intends to block">${icon('shield', 17)} ${m.blk}</div>`;
  if (m.kind === 'buff') return `<div class="intent buff" title="Intends to grow stronger">${icon('buff', 17)} Buff</div>`;
  return `<div class="intent debuff" title="Intends to hex you">${icon('debuff', 17)} Hex</div>`;
}
function badgesHTML(u, isHero) {
  const b = [];
  if (u.block > 0) b.push(`<span class="badge blk">${icon('shield', 13)} ${u.block}</span>`);
  if (u.str > 0) b.push(`<span class="badge str">${icon('sword', 13)} +${u.str} Str</span>`);
  if (!isHero && u.vuln > 0) b.push(`<span class="badge vuln">Vulnerable ${u.vuln}</span>`);
  if (!isHero && u.weak > 0) b.push(`<span class="badge weak">Weak ${u.weak}</span>`);
  if (isHero && G.combat.plated > 0) b.push(`<span class="badge blk">Plated ${G.combat.plated}</span>`);
  return `<div class="badges">${b.join('')}</div>`;
}
function hpBarHTML(hp, max) {
  return `<div class="hpbar"><div class="hpfill" style="width:${Math.max(0, (hp / max) * 100)}%"></div>
    <div class="hptext">${icon('heart', 12)}&nbsp;${Math.max(0, hp)} / ${max}</div></div>`;
}
function renderCombat(banner, bannerSub) {
  const c = G.combat;
  const sel = c.selected >= 0 ? c.hand[c.selected] : null;
  const needTarget = sel && cardDef(sel).type === 'attack' && !cardDef(sel).aoe && c.enemies.filter((e) => e.hp > 0).length > 1;
  const fan = c.hand.map((card, i) => {
    const d = cardDef(card);
    const mid = (c.hand.length - 1) / 2, off = i - mid;
    const rot = off * 4.2, lift = Math.abs(off) * Math.abs(off) * 2.6;
    const playable = !d.unplayable && d.cost <= c.energy && !c.busy;
    return cardHTML(card, `${playable ? '' : 'unplayable'} ${i === c.selected ? 'selected' : ''}`,
      `data-hand="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}"`);
  }).join('');
  render(`${topbar()}<div class="screen"><div class="arena" id="arena">
    <div class="arena-back"><svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="1060" cy="110" r="54" fill="#f4ead2" opacity="0.9"/><circle cx="1038" cy="96" r="48" fill="#141238"/>
      ${[150,430,710,990].map(x=>`<path d="M${x} 720 V250 a95 95 0 0 1 190 0 V720" fill="none" stroke="rgba(120,105,190,.34)" stroke-width="26"/>
      <path d="M${x+22} 720 V262 a73 73 0 0 1 146 0 V720" fill="rgba(38,32,84,.35)"/>`).join('')}
      <path d="M0 720 L1280 720 L1280 640 Q640 590 0 640Z" fill="rgba(10,8,30,.55)"/>
    </svg></div><div class="floor-glow"></div>
    <div class="turninfo">FLOOR <b>${G.floor}</b> · TURN <b>${c.turn}</b>${c.boss ? ' · <b>FINAL BATTLE</b>' : c.elite ? ' · <b>ELITE</b>' : ''}</div>
    ${banner ? `<div class="banner">${esc(banner)}${bannerSub ? `<small>${esc(bannerSub)}</small>` : ''}</div>` : ''}
    ${needTarget ? `<div class="hintline">Choose a target for ${esc(cardDef(sel).name)} — or press Esc</div>` : ''}
    <div class="combatants">
      <div class="hero-side"><div class="unit" id="hero-unit">
        <div class="sprite">${heroArt()}</div><div class="uname">The Keeper</div>
        <div class="uhp">${hpBarHTML(G.hp, G.maxHp)}</div>${badgesHTML({ block: c.block, str: c.str }, true)}
      </div></div>
      <div class="enemy-side">${c.enemies.map((e, i) => `
        <div class="unit ${e.boss ? 'boss' : e.elite ? 'elite' : ''} ${e.hp <= 0 ? 'dead' : ''} ${needTarget && e.hp > 0 ? 'targetable' : ''}" data-enemy="${i}">
          ${e.hp > 0 ? intentHTML(e) : ''}
          <div class="sprite" style="width:${Math.round(196 * e.scale)}px;height:${Math.round(188 * e.scale)}px">${creatureArt(e)}</div>
          <div class="uname">${esc(e.name)}</div>
          <div class="uhp">${hpBarHTML(e.hp, e.maxHp)}</div>${badgesHTML(e, false)}
        </div>`).join('')}
      </div>
    </div>
    <div class="handbar">
      <div class="energyorb" title="Energy"><div class="enum">${c.energy}/${c.maxEnergy}</div><div class="elab">ENERGY</div></div>
      <div class="pile draw" id="drawpile" title="Draw pile"><div class="stack">${icon('deck', 26)}</div>
        <div class="plabel">Draw</div><div class="pcount">${c.drawPile.length}</div></div>
      <div class="hand">${fan}</div>
      <div class="pile discard" title="Discard pile"><div class="stack">${icon('flame', 24)}</div>
        <div class="plabel">Discard</div><div class="pcount">${c.discard.length}</div></div>
      <button class="endturn" id="endturn" ${c.busy ? 'disabled' : ''}>End Turn ⏎</button>
    </div>
  </div></div>`);
  $app.querySelectorAll('[data-hand]').forEach((el) => el.onclick = () => clickCard(+el.dataset.hand));
  $app.querySelectorAll('[data-enemy]').forEach((el) => el.onclick = () => clickEnemy(+el.dataset.enemy));
  document.getElementById('endturn').onclick = endTurn;
  document.getElementById('drawpile').onclick = () => toast(`Draw pile: ${c.drawPile.length} cards · Discard: ${c.discard.length} · Exhausted: ${c.exhaustPile.length}`);
  if (banner) setTimeout(() => document.querySelector('.banner')?.remove(), 1700);
}
function floatNum(unitSel, text, cls = '') {
  const u = document.querySelector(unitSel); if (!u) return;
  const f = document.createElement('div'); f.className = `floatnum ${cls}`; f.textContent = text;
  u.appendChild(f); setTimeout(() => f.remove(), 1050);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- playing cards ----------
function clickCard(i) {
  const c = G.combat; if (!c || c.busy || c.over) return;
  const card = c.hand[i], d = cardDef(card);
  if (d.unplayable) { toast('Damp Ash cannot be played — it will burn away at end of turn.'); return; }
  if (d.cost > c.energy) { toast(`Not enough Energy — ${d.name} costs ${d.cost}.`); sfx.click(); return; }
  const alive = c.enemies.map((e, ei) => ({ e, ei })).filter(({ e }) => e.hp > 0);
  if (d.type === 'attack' && !d.aoe && alive.length > 1) {
    c.selected = c.selected === i ? -1 : i; sfx.click(); renderCombat(); return;
  }
  playCard(i, alive.length ? alive[0].ei : -1);
}
function clickEnemy(ei) {
  const c = G.combat; if (!c || c.busy || c.selected < 0) return;
  if (c.enemies[ei].hp <= 0) return;
  playCard(c.selected, ei);
}
async function damageEnemy(ei, raw, pierce = false) {
  const c = G.combat, e = c.enemies[ei];
  if (!e || e.hp <= 0) return;
  let dmg = raw;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  let dealt = dmg;
  if (!pierce && e.block > 0) { const absorbed = Math.min(e.block, dmg); e.block -= absorbed; dealt = dmg - absorbed; }
  e.hp -= dealt; G.stats.dmgDealt += dealt;
  renderCombat();
  floatNum(`[data-enemy="${ei}"]`, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? '' : 'blk');
  const unit = document.querySelector(`[data-enemy="${ei}"]`);
  unit?.classList.add('hitflash'); setTimeout(() => unit?.classList.remove('hitflash'), 180);
  if (dealt >= 14) sfx.bigHit(); else sfx.hit();
  if (e.hp <= 0) { sfx.die(); await sleep(420); }
  else await sleep(300);
}
async function playCard(i, targetEi) {
  const c = G.combat, card = c.hand[i], d = cardDef(card);
  c.busy = true; c.selected = -1;
  c.energy -= Math.max(0, d.cost);
  c.hand.splice(i, 1);
  sfx.play(); renderCombat();
  await sleep(160);
  if (d.type === 'attack') {
    c.attacksPlayed++;
    let bonus = 0;
    if (hasRelic('twin_bell') && c.attacksPlayed % 3 === 0) bonus = 6;
    const hits = d.hits || 1;
    for (let h = 0; h < hits; h++) {
      const targets = d.aoe ? c.enemies.map((e, ei) => ei).filter((ei) => c.enemies[ei].hp > 0) : [targetEi];
      for (const ei of targets) await damageEnemy(ei, d.dmg + c.str + (h === 0 ? bonus : 0));
      if (checkCombatEnd()) return;
    }
    if (d.vuln && c.enemies[targetEi]?.hp > 0) { c.enemies[targetEi].vuln += d.vuln; toast(`${c.enemies[targetEi].name} is Vulnerable (+50% damage taken).`); }
  }
  if (d.blk) { c.block += d.blk; sfx.block(); floatNum('#hero-unit', `+${d.blk} Block`, 'blk'); }
  if (d.aoeWeak) c.enemies.forEach((e) => { if (e.hp > 0) e.weak += d.weak; });
  if (d.str) { c.str += d.str; sfx.power(); floatNum('#hero-unit', `+${d.str} Strength`, 'heal'); }
  if (d.plated) { c.plated += d.plated; sfx.power(); }
  if (d.drawPerTurn) { c.drawPerTurn += d.drawPerTurn; sfx.power(); }
  if (d.energy) { c.energy += d.energy; floatNum('#hero-unit', `+${d.energy} Energy`, 'heal'); }
  if (d.heal) { G.hp = Math.min(G.maxHp, G.hp + d.heal); sfx.heal(); floatNum('#hero-unit', `+${d.heal} HP`, 'heal'); }
  if (d.draw) { drawCards(d.draw); sfx.draw(); }
  if (d.exhaust || d.type === 'power') c.exhaustPile.push(card); else c.discard.push(card);
  c.busy = false;
  renderCombat();
  checkCombatEnd();
}
function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return true;
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; setTimeout(combatVictory, 650); return true; }
  if (G.hp <= 0) { c.over = true; setTimeout(() => screenEnd(false), 800); return true; }
  return false;
}
async function endTurn() {
  const c = G.combat; if (!c || c.busy || c.over) return;
  c.busy = true; c.selected = -1; sfx.turn();
  // discard hand (ethereal burns away)
  for (const card of c.hand) (cardDef(card).ethereal ? c.exhaustPile : c.discard).push(card);
  c.hand = [];
  if (c.plated > 0) c.block += c.plated;
  renderCombat(); await sleep(420);
  // enemies act
  for (let ei = 0; ei < c.enemies.length; ei++) {
    const e = c.enemies[ei]; if (e.hp <= 0) continue;
    const m = e.intent;
    document.querySelector(`[data-enemy="${ei}"]`)?.classList.add('shake');
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = Math.floor((m.dmg + e.str) * (e.weak > 0 ? 0.75 : 1));
        const absorbed = Math.min(c.block, dmg); c.block -= absorbed; dmg -= absorbed;
        G.hp -= dmg;
        renderCombat();
        floatNum('#hero-unit', dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? 'hurt' : 'blk');
        if (dmg > 0) { sfx.hurt(); document.getElementById('arena')?.classList.add('shake'); }
        else sfx.block();
        await sleep(430);
        document.getElementById('arena')?.classList.remove('shake');
        if (G.hp <= 0) { c.busy = false; checkCombatEnd(); return; }
      }
    } else if (m.kind === 'defend') { e.block += m.blk; sfx.block(); renderCombat(); floatNum(`[data-enemy="${ei}"]`, `+${m.blk} Block`, 'blk'); await sleep(380); }
    else if (m.kind === 'buff') { e.str += m.str || 0; e.block += m.blk || 0; sfx.power(); renderCombat(); floatNum(`[data-enemy="${ei}"]`, 'Stronger!', 'heal'); await sleep(420); }
    else { // hex
      if (m.ash) { for (let k = 0; k < m.ash; k++) c.discard.push({ id: 'damp_ash', up: false }); toast(`${e.name} shuffles ${m.ash} Damp Ash into your discard pile.`); }
      if (m.weak) toast(`${e.name} hexes you — your next attacks are weakened.`), c.weakTurns = (c.weakTurns || 0) + m.weak;
      sfx.power(); renderCombat(); await sleep(460);
    }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    rollIntent(e);
  }
  // new player turn
  c.turn++; G.stats.turns++;
  c.block = 0; c.energy = c.maxEnergy;
  if (hasRelic('thorn_censer')) {
    for (let ei = 0; ei < c.enemies.length; ei++) if (c.enemies[ei].hp > 0) await damageEnemy(ei, 3, true);
    if (checkCombatEnd()) { c.busy = false; return; }
  }
  drawCards(c.drawPerTurn);
  c.busy = false;
  sfx.draw();
  renderCombat();
}
function usePotion(i) {
  const id = G.potions[i]; if (!id) return;
  if (G.screen !== 'combat' && id !== 'mending_salve') { toast('Potions are for battle (the salve works anywhere).'); return; }
  G.potions[i] = null; sfx.potion();
  const c = G.combat;
  if (id === 'mending_salve') { G.hp = Math.min(G.maxHp, G.hp + 12); sfx.heal(); toast('Mending Salve: healed 12 HP.'); refresh(); return; }
  if (!c || c.over) return;
  if (id === 'stone_tonic') { c.block += 14; floatNum('#hero-unit', '+14 Block', 'blk'); }
  if (id === 'vigor_elixir') { c.energy += 2; drawCards(2); }
  if (id === 'ember_draught') {
    const alive = c.enemies.map((e, ei) => ei).filter((ei) => c.enemies[ei].hp > 0);
    if (alive.length) { damageEnemy(pick(alive), 14).then(() => { renderCombat(); checkCombatEnd(); }); return; }
  }
  renderCombat();
}

// ---------- rewards ----------
function combatVictory() {
  const c = G.combat;
  G.stats.battles++; if (c.elite) G.stats.elites++;
  if (hasRelic('blood_amber')) G.hp = Math.min(G.maxHp, G.hp + 3);
  if (c.boss) { sfx.win(); screenEnd(true); return; }
  let gold = c.elite ? ri(38, 55) : ri(14, 26);
  if (hasRelic('lucky_coal')) gold = Math.round(gold * 1.25);
  G.gold += gold; G.stats.goldEarned += gold;
  const relicId = (c.elite || c.rewardOverride === 'relic') ? gainRelic() : null;
  let potionId = null;
  if (rnd() < 0.4) {
    const slot = G.potions.indexOf(null);
    if (slot >= 0) { potionId = pick(Object.keys(POTIONS)); G.potions[slot] = potionId; }
  }
  const choices = rollCardChoices(3, c.elite ? 0.12 : 0);
  G.pending = { gold, relicId, potionId, choices };
  sfx.coin();
  screenReward();
}
function screenReward() {
  G.screen = 'reward';
  const p = G.pending;
  render(`${topbar()}<div class="screen"><div class="center">
    <div class="screenhead"><h2>Victory!</h2><p>The ash settles. Choose a card to add to your deck.</p></div>
    <div class="lootline">
      <div class="loot">${icon('coin')} +${p.gold} gold</div>
      ${p.relicId ? `<div class="loot">${icon(RELICS[p.relicId].icon)} Relic: ${esc(RELICS[p.relicId].name)}</div>` : ''}
      ${p.potionId ? `<div class="loot">${icon('flask')} Potion: ${esc(POTIONS[p.potionId].name)}</div>` : ''}
    </div>
    ${p.relicId ? `<p class="subtitle" style="font-size:14px">${esc(RELICS[p.relicId].text)}</p>` : ''}
    <div class="pickrow">${p.choices.map((card, i) => cardHTML(card, 'big', `data-pick="${i}"`)).join('')}</div>
    <button class="btn ghost" id="skip">Skip — keep the deck lean</button>
  </div></div>`);
  $app.querySelectorAll('[data-pick]').forEach((el) => el.onclick = () => {
    const card = p.choices[+el.dataset.pick];
    G.deck.push(card); G.stats.cards++; sfx.power();
    toast(`${CARDS[card.id].name} added to your deck (${G.deck.length} cards).`);
    G.combat = null; screenMap();
  });
  document.getElementById('skip').onclick = () => { sfx.click(); G.combat = null; screenMap(); };
}

// ---------- shop / rest / event ----------
function screenShop() {
  G.screen = 'shop';
  if (!G.pending || G.pending.shopFloor !== G.floor) {
    G.pending = {
      shopFloor: G.floor,
      cards: rollCardChoices(4, 0.06).map((card) => ({ card, price: CARDS[card.id].rarity === 'rare' ? ri(140, 175) : CARDS[card.id].rarity === 'uncommon' ? ri(68, 92) : ri(42, 60), sold: false })),
      relic: (() => { const pool = Object.keys(RELICS).filter((r) => !G.relics.includes(r)); return pool.length ? { id: pick(pool), price: ri(130, 170), sold: false } : null; })(),
      potion: { id: pick(Object.keys(POTIONS)), price: ri(38, 55), sold: false },
      removed: false,
    };
  }
  const p = G.pending;
  render(`${topbar()}<div class="screen"><div class="center">
    <div class="screenhead"><h2>The Drowned Peddler</h2><p>“Cards, relics, tonics — all slightly damp, all fairly priced.”</p></div>
    <div class="shopgrid">
      ${p.cards.map((it, i) => `<div class="shopitem ${it.sold ? 'soldout' : ''}">
        ${cardHTML(it.card, '', `data-buy="${i}"`)}
        <div class="price ${G.gold < it.price ? 'cant' : ''}">${icon('coin', 16)} ${it.sold ? 'SOLD' : it.price}</div></div>`).join('')}
      ${p.relic ? `<div class="shopitem ${p.relic.sold ? 'soldout' : ''}">
        <div class="panel" style="text-align:center;width:168px;height:239px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer" data-buyrelic="1">
          <div class="relic" style="width:64px;height:64px">${icon(RELICS[p.relic.id].icon, 34)}</div>
          <b style="font-family:var(--serif);font-size:18px">${esc(RELICS[p.relic.id].name)}</b>
          <span style="color:var(--dim);font-size:13px;line-height:1.45">${esc(RELICS[p.relic.id].text)}</span></div>
        <div class="price ${G.gold < p.relic.price ? 'cant' : ''}">${icon('coin', 16)} ${p.relic.sold ? 'SOLD' : p.relic.price}</div></div>` : ''}
      <div class="shopitem ${p.potion.sold ? 'soldout' : ''}">
        <div class="panel" style="text-align:center;width:168px;height:239px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer" data-buypotion="1">
          <div class="potion full" style="--h:${POTIONS[p.potion.id].hue};width:64px;height:64px;border-radius:16px">${icon('flask', 34)}</div>
          <b style="font-family:var(--serif);font-size:18px">${esc(POTIONS[p.potion.id].name)}</b>
          <span style="color:var(--dim);font-size:13px;line-height:1.45">${esc(POTIONS[p.potion.id].text)}</span></div>
        <div class="price ${G.gold < p.potion.price ? 'cant' : ''}">${icon('coin', 16)} ${p.potion.sold ? 'SOLD' : p.potion.price}</div></div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
      <button class="btn ghost" id="remove" ${p.removed || G.gold < G.removePrice ? 'disabled' : ''}>Remove a card — ${G.removePrice} gold</button>
      <button class="btn" id="leave">Back to the Stair</button>
    </div>
  </div></div>`);
  $app.querySelectorAll('[data-buy]').forEach((el) => el.onclick = () => {
    const it = p.cards[+el.dataset.buy];
    if (it.sold || G.gold < it.price) { toast('Not enough gold.'); return; }
    G.gold -= it.price; it.sold = true; G.deck.push(it.card); G.stats.cards++; sfx.coin(); screenShop();
  });
  $app.querySelector('[data-buyrelic]')?.addEventListener('click', () => {
    if (p.relic.sold || G.gold < p.relic.price) { toast('Not enough gold.'); return; }
    G.gold -= p.relic.price; p.relic.sold = true; gainRelic(p.relic.id); sfx.power(); screenShop();
  });
  $app.querySelector('[data-buypotion]')?.addEventListener('click', () => {
    const slot = G.potions.indexOf(null);
    if (slot < 0) { toast('Your potion belt is full.'); return; }
    if (p.potion.sold || G.gold < p.potion.price) { toast('Not enough gold.'); return; }
    G.gold -= p.potion.price; p.potion.sold = true; G.potions[slot] = p.potion.id; sfx.potion(); screenShop();
  });
  document.getElementById('remove').onclick = () => pickCardFromDeck('Remove which card?', (idx) => {
    const [gone] = G.deck.splice(idx, 1);
    G.gold -= G.removePrice; G.removePrice += 25; p.removed = true;
    toast(`${CARDS[gone.id].name} removed from your deck.`); screenShop();
  });
  document.getElementById('leave').onclick = () => { G.pending = null; screenMap(); };
}
function pickCardFromDeck(title, cb, filter = () => true) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  const items = G.deck.map((c, i) => ({ c, i })).filter(({ c }) => filter(c));
  ov.innerHTML = `<h2>${esc(title)}</h2>
    <div class="deckgrid">${items.map(({ c, i }) => cardHTML(c, 'small', `data-idx="${i}" style="cursor:pointer"`)).join('') || '<p class="subtitle">No eligible cards.</p>'}</div>
    <button class="btn ghost">Cancel</button>`;
  ov.querySelectorAll('[data-idx]').forEach((el) => el.onclick = () => { ov.remove(); cb(+el.dataset.idx); });
  ov.querySelector('button').onclick = () => ov.remove();
  document.body.appendChild(ov);
}
function screenRest() {
  G.screen = 'rest';
  const heal = Math.floor(G.maxHp * 0.3);
  render(`${topbar()}<div class="screen"><div class="center">
    <div class="screenhead"><h2>A Dry Landing</h2><p>A brazier still burns here, against all reason. The stair waits.</p></div>
    <div class="titleart" style="width:min(420px,80vw)">${lighthouseArt()}</div>
    <div class="choicecol">
      <button class="choice" id="rest-heal"><b>${icon('heart', 18)} Rest by the brazier</b><span>Heal ${heal} HP (30% of max).</span></button>
      <button class="choice" id="rest-up"><b>${icon('up', 18)} Sharpen a card</b><span>Upgrade one card in your deck — permanently stronger.</span></button>
    </div>
  </div></div>`);
  document.getElementById('rest-heal').onclick = () => {
    G.hp = Math.min(G.maxHp, G.hp + heal); sfx.heal(); toast(`Rested. Healed ${heal} HP.`); screenMap();
  };
  document.getElementById('rest-up').onclick = () => pickCardFromDeck('Upgrade which card?', (idx) => {
    G.deck[idx].up = true; sfx.power();
    toast(`${CARDS[G.deck[idx].id].name} upgraded!`); screenMap();
  }, (c) => !c.up && CARDS[c.id].up);
}
function screenEvent() {
  G.screen = 'event';
  if (!G.pending || G.pending.eventFloor !== G.floor) G.pending = { eventFloor: G.floor, ev: pick(EVENTS) };
  const ev = G.pending.ev;
  render(`${topbar()}<div class="screen"><div class="center">
    <div class="screenhead"><h2>${esc(ev.title)}</h2></div>
    <p class="subtitle">${esc(ev.body)}</p>
    <div class="choicecol">${ev.choices.map((ch, i) =>
      `<button class="choice" data-choice="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.sub)}</span></button>`).join('')}
    </div>
  </div></div>`);
  $app.querySelectorAll('[data-choice]').forEach((el) => el.onclick = () => resolveEvent(ev.choices[+el.dataset.choice].fx));
}
function resolveEvent(fx) {
  G.pending = null;
  const done = (msg) => { toast(msg); screenMap(); };
  switch (fx) {
    case 'shrine_reach': {
      G.hp -= 6; const r = gainRelic();
      if (G.hp <= 0) { screenEnd(false); return; }
      sfx.power(); done(r ? `The ash bites (−6 HP) but yields the ${RELICS[r].name}!` : 'The ash bites (−6 HP). Nothing glints anymore.'); break; }
    case 'heal10': G.hp = Math.min(G.maxHp, G.hp + 10); sfx.heal(); done('Warmth seeps back into your hands. +10 HP.'); break;
    case 'heal8': G.hp = Math.min(G.maxHp, G.hp + 8); sfx.heal(); done('You doze by the coals. +8 HP.'); break;
    case 'toll_gold': {
      if (G.gold < 40) { toast('You cannot pay — the ghost sighs and waves you through.'); screenMap(); break; }
      G.gold -= 40; const rare = rollCardChoices(1, 1)[0]; rare.id = pick(CARD_POOL.filter((id) => CARDS[id].rarity === 'rare'));
      G.deck.push(rare); G.stats.cards++; sfx.power(); done(`The ghost pockets your coin and presses ${CARDS[rare.id].name} into your deck.`); break; }
    case 'toll_card': {
      const idx = ri(0, G.deck.length - 1); const [gone] = G.deck.splice(idx, 1);
      G.gold += 30; sfx.coin(); done(`The ghost takes ${CARDS[gone.id].name} and leaves 30 gold in its place.`); break; }
    case 'toll_fight': startCombat(false, false, 'relic'); G.combat.enemies = [makeEnemy('lantern_wraith')]; rollIntent(G.combat.enemies[0]); renderCombat('THE TOLL-KEEPER', 'It does not accept refusals'); break;
    case 'forge_upgrade': {
      const pool = G.deck.filter((c) => !c.up && CARDS[c.id].up);
      if (pool.length) { const c = pick(pool); c.up = true; sfx.power(); done(`The forge remembers ${CARDS[c.id].name} — upgraded!`); }
      else done('Every card already gleams. The forge sighs.'); break; }
    case 'gold45': G.gold += 45; G.stats.goldEarned += 45; sfx.coin(); done('Melted scrap sells well below. +45 gold.'); break;
    default: done('You walk on, lamp held high.');
  }
}

// ---------- end screens ----------
function screenEnd(won) {
  G.screen = 'end'; G.combat = null;
  if (!won) sfx.lose();
  const s = G.stats;
  render(`${topbar()}<div class="screen"><div class="center">
    <div class="titleart" style="width:min(480px,84vw)">${lighthouseArt()}</div>
    <h1 class="title" style="font-size:52px">${won ? 'The Lamp Burns Again' : 'The Ash Claims You'}</h1>
    <p class="subtitle">${won
      ? 'The Hollow Keeper folds like a letter into the dark. You set your ember into the great lamp, and for the first time in a century, light spills across the drowned stair. Ships you will never see turn, grateful, toward home.'
      : `On floor ${G.floor} the dark finally outlasted your light. Somewhere above, the lamp waits for the next keeper. The deck, at least, was beautiful.`}</p>
    <div class="resultstats">
      <div><b>${G.floor} / ${FLOORS}</b><span>Floors climbed</span></div>
      <div><b>${s.battles}</b><span>Battles won</span></div>
      <div><b>${G.deck.length}</b><span>Cards in deck</span></div>
      <div><b>${G.relics.length}</b><span>Relics held</span></div>
      <div><b>${s.elites}</b><span>Elites felled</span></div>
      <div><b>${s.dmgDealt}</b><span>Damage dealt</span></div>
      <div><b>${s.goldEarned}</b><span>Gold earned</span></div>
      <div><b>${s.turns}</b><span>Turns taken</span></div>
    </div>
    <button class="btn" id="again">Climb Again</button>
    <p class="keys">Every run shuffles a new stair, new enemies, new cards.</p>
  </div></div>`);
  document.getElementById('again').onclick = () => { newRun(); sfx.power(); screenMap(); };
}

const SCREENS = { title: screenTitle, map: screenMap, combat: () => renderCombat(), reward: screenReward, shop: screenShop, rest: screenRest, event: screenEvent, end: () => screenEnd(G.hp > 0) };

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelector('.overlay')?.remove();
    if (G.combat && G.combat.selected >= 0) { G.combat.selected = -1; renderCombat(); }
    return;
  }
  if (e.key === 'm' || e.key === 'M') { toggleMute(); refresh(); return; }
  if (e.key === 'd' || e.key === 'D') { if (G.screen !== 'title') showDeck(); return; }
  if (G.screen === 'title' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); screenMap(); return; }
  if (G.screen !== 'combat' || !G.combat) return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endTurn(); return; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9 && n <= G.combat.hand.length) clickCard(n - 1);
});

// ---------- ember background ----------
(function bg() {
  const cv = document.getElementById('bg'), ctx = cv.getContext('2d');
  let W, H, parts = [];
  function resize() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    parts = Array.from({ length: 90 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.4,
      vy: -(0.18 + Math.random() * 0.55), vx: (Math.random() - 0.5) * 0.3,
      hue: 24 + Math.random() * 26, a: 0.25 + Math.random() * 0.65, ph: Math.random() * 6.28,
    }));
  }
  resize(); addEventListener('resize', resize);
  (function frame(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1130'); g.addColorStop(0.55, '#161238'); g.addColorStop(1, '#241238');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, H * 1.05, 40, W / 2, H * 1.05, H * 0.95);
    glow.addColorStop(0, 'rgba(255,138,60,0.30)'); glow.addColorStop(1, 'rgba(255,138,60,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx + Math.sin(t / 900 + p.ph) * 0.22;
      if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
      if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6;
      const tw = 0.65 + 0.35 * Math.sin(t / 500 + p.ph);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29);
      ctx.fillStyle = `hsla(${p.hue},95%,64%,${p.a * tw})`; ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
})();

// ---------- staged screenshots (?shot=title|combat|map|reward) ----------
function stageShot(name) {
  newRun();
  if (name === 'title') { screenTitle(); }
  else if (name === 'map') {
    G.floor = 6; G.hp = 54; G.gold = 163;
    G.deck.push({ id: 'furnace_arc', up: true }, { id: 'molten_heart', up: false }, { id: 'glass_dagger', up: false }, { id: 'smoke_veil', up: false });
    G.relics = ['brass_compass', 'paper_crown', 'thorn_censer'];
    G.potions = ['ember_draught', 'stone_tonic', null];
    // walk a plausible path to floor 6
    let idx = 0;
    for (let f = 1; f <= 6; f++) { G.pos = { floor: f, idx }; idx = (nodeAt(f, idx).next || [0])[0]; }
    screenMap();
  } else if (name === 'combat') {
    G.floor = 7; G.hp = 51; G.gold = 142;
    G.deck.push({ id: 'furnace_arc', up: true }, { id: 'molten_heart', up: false }, { id: 'ember_rain', up: false }, { id: 'smoke_veil', up: false }, { id: 'quenched_blade', up: false });
    G.relics = ['brass_compass', 'everlit_wick', 'twin_bell'];
    G.potions = ['ember_draught', 'vigor_elixir', null];
    G.pos = { floor: 7, idx: 0 };
    startCombat(false, false);
    const c = G.combat;
    c.enemies = [makeEnemy('lantern_wraith'), makeEnemy('cinder_hound')];
    c.enemies[0].hp = 38; c.enemies[0].intent = ENEMIES.lantern_wraith.moves[0];
    c.enemies[1].hp = 27; c.enemies[1].block = 6; c.enemies[1].vuln = 2;
    c.enemies[1].intent = ENEMIES.cinder_hound.moves[1];
    c.hand = [
      { id: 'furnace_arc', up: true }, { id: 'ember_spark', up: false }, { id: 'smoke_veil', up: false },
      { id: 'ember_rain', up: false }, { id: 'ash_guard', up: true }, { id: 'kindle', up: false },
    ];
    c.energy = 3; c.block = 8; c.str = 2; c.turn = 3;
    c.drawPile = c.drawPile.slice(0, 9); c.discard = [{ id: 'bellows', up: false }, { id: 'scorch_mark', up: false }, { id: 'ember_spark', up: false }, { id: 'ash_guard', up: false }];
    renderCombat();
  } else if (name === 'reward') {
    G.floor = 5; G.hp = 58; G.gold = 121;
    G.relics = ['brass_compass', 'blood_amber'];
    G.potions = ['mending_salve', null, null];
    G.pending = { gold: 47, relicId: 'thorn_censer', potionId: 'ember_draught',
      choices: [{ id: 'supernova_bell', up: false }, { id: 'glass_dagger', up: false }, { id: 'wick_armor', up: false }] };
    G.relics.push('thorn_censer'); G.potions[1] = 'ember_draught';
    screenReward();
  }
  window.__shotReady = true;
}

newRun();
const shot = params.get('shot');
if (shot) stageShot(shot); else screenTitle();
window.__game = { get G() { return G; }, newRun, screenMap, startCombat, endTurn, clickCard };
