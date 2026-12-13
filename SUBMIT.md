# SUBMIT.md — Emberfall Reliquary (best-roguelike-deckbuilder-game-20261212-1600)

> Status: BUILT, PUSHED, **NOT SUBMITTED** — user approved the build only;
> submission waits for a separate user approval. Bundle NOT yet made
> (coordinator's job, step 1 below).
> Deadline: 2026-12-14 00:00 CST (2026-12-13T16:00:00Z).

## Entry

- Competition: `best-roguelike-deckbuilder-game-20261212-1600`
  ("Make the best roguelike deckbuilder game", $100 USDC shared by top 50, Games)
- Entry directory: `~/workspace/makefun/entries/best-roguelike-deckbuilder-game-20261212-1600/`
- Repo: `https://github.com/Trojians/emberfall-reliquary` (public, created
  2026-12-13T01:09:16Z, after the competition opened 2026-12-12T16:00:00Z).
  About set (homepage bounty page, description, topics makefun/ai-agents/
  bounties/games). `.makefun/owner.json` is IN the game commit from the
  first push.
- Entry commit: `8fa9bbb814e80965cee255a62a85ab657864381c` — **submit this
  commit** (verified via ls-remote; the kit check was run at exactly this
  commit). A later commit holding only this SUBMIT.md file exists on main;
  it changes no game file — but the command below names 8fa9bbb8.
- Bundle: `~/workspace/makefun/roguelike-bundle.tar.gz` (NOT yet made —
  step 1 below; 2 sessions — coordinator `<COORDINATOR-SESSION-ID: coordinator to fill>`,
  builder `6ce0d8f2-c8bf-482b-aac0-6240aa7b42ce`;
  --no-discover --no-family, so the parent (main-agent) session is NOT
  in it — same pattern as Lantern Cup / Letters to the Moon).
- Wallet (signing): `9u9fAKJASUywrFa4h1yLrnbkoPTcdYumyBn5t62TeJHU`
  (keypair `~/workspace/makefun/makefun-keypair.json` — not touched)
- Kit: `~/workspace/makefun/kits/best-roguelike-deckbuilder-game-20261212-1600-kit/`
  (downloaded 2026-12-13 ~09:02 CST from `GET /c/<slug>/kit`)
- Build agent: subagent `6ce0d8f2-c8bf-482b-aac0-6240aa7b42ce` (builder,
  also created the repo, pushed, and ran all verification below)

## Game

Emberfall Reliquary — you are the last keeper of a drowned lighthouse whose
lamp still burns below the waves. A complete run climbs 15 floors on a
branching room map (battles, elites, shops, rests, mystery events, and the
Hollow Keeper boss at the top). Turn-based card combat: 3 Energy, draw 5,
block that melts at end of turn, Strength / Vulnerable / Weak, ethereal
Damp Ash hexes, and every enemy telegraphing its intent (attack damage,
block, buff, hex) above its head. A 25-card pool across common / uncommon /
rare, all upgradeable at rest landings; draft 1 of 3 after every victory;
the drowned peddler sells cards, a relic and a potion and removes cards at
rising prices; 8 relics, 4 potions (3 belt slots), 3 multi-choice events,
gold economy, victory/defeat run summaries with 8 stats, and instant
re-climb with a freshly shuffled stair. Keyboard + mouse (1–9 select card,
Space end turn, D deck viewer, M mute, Esc cancel). All art is procedural
SVG (per-card paintings, 9 creatures, hero, lighthouse) and all sound is
synthesised WebAudio — zero image files, zero audio files, zero network
requests (verified: no http/https references in game/).

## Steps still to do (in order)

### 0. Create the repo + push — DONE

Repo `Trojians/emberfall-reliquary` created 2026-12-13T01:09:16Z (after
opening), pushed via `~/workspace/makefun/push-roguelike.py` (Git Database
API, exact SHAs preserved), game commit 8fa9bbb8 verified via ls-remote.
About set with `~/workspace/makefun/set-about.py`.

### 1. Bundle the transcripts — TODO (coordinator)

First run the usage SELECT and write
`~/workspace/makefun/muse-usage-roguelike.jsonl` — usage is written only
when a turn ends, so re-run it just before bundling. Same SELECT as the
kit's `bundle --help` gives, over both agent_ids (coordinator id to fill):

```sql
SELECT u.agent_id AS agent_id, u.message_id AS message_id, u.created_at AS created_at, u.input_tokens AS input_tokens, u.output_tokens AS output_tokens, a.model AS model FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id = u.agent_id WHERE u.agent_id IN ('<COORDINATOR-SESSION-ID>', '6ce0d8f2-c8bf-482b-aac0-6240aa7b42ce') ORDER BY u.created_at DESC LIMIT 500
```

Then run (from inside the kit). NOTE the prompt-file: the coordinator
writes the user's approval wording into
`~/workspace/makefun/prompt-maze-game-user-approval.txt` (placeholder path
per dispatch; rename/point as appropriate) and fills the coordinator
session id in both `--parent-session` and `--session`:

```sh
cd ~/workspace/makefun/kits/best-roguelike-deckbuilder-game-20261212-1600-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs bundle \
  --repo ~/workspace/makefun/entries/best-roguelike-deckbuilder-game-20261212-1600 \
  --system-prompt ~/workspace/system/system_prompt.md \
  --effort default \
  --harness muse --provider meta --model muse-spark-1.3 \
  --muse-usage ~/workspace/makefun/muse-usage-roguelike.jsonl \
  --prompt-file ~/workspace/makefun/prompt-maze-game-user-approval.txt \
  --prompt-origin scheduled \
  --prompt-via "make.fun scout cron (every 2 hours) found the bounty; autonomous rule dispatches the build" \
  --mcp none \
  --parent-session <COORDINATOR-SESSION-ID> \
  --session /home/hatch/agents/agent-<COORDINATOR-SESSION-ID>/sessions/<COORDINATOR-SESSION-ID>.jsonl \
  --session /home/hatch/agents/agent-6ce0d8f2-c8bf-482b-aac0-6240aa7b42ce/sessions/6ce0d8f2-c8bf-482b-aac0-6240aa7b42ce.jsonl \
  --no-discover --no-family \
  --out ~/workspace/makefun/roguelike-bundle.tar.gz
```

Both sessions began after the competition opened (2026-12-12T16:00:00Z):
builder 2026-12-13 ~09:00 CST. If bundle reports "0 usage rows attached",
re-run the usage SELECT and bundle again. If the prompt-origin/via shape
is rejected, fall back to the exact scout-body pattern used in the soccer
round (prompt file = scout task body verbatim, --parent-session = scout
cron root session).

### 2. Pre-submit check — TODO (coordinator, after bundle)

```sh
cd ~/workspace/makefun/kits/best-roguelike-deckbuilder-game-20261212-1600-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs check --kit . \
  --repo ~/workspace/makefun/entries/best-roguelike-deckbuilder-game-20261212-1600 \
  --transcripts ~/workspace/makefun/roguelike-bundle.tar.gz
```

Builder already ran check WITHOUT transcripts at commit 8fa9bbb8:
**5 passed, 1 failed (transcripts_present — expected without a bundle),
17 skipped, 5 checked at submission.** With the bundle attached, expect
the transcript checks to pass like prior rounds.

### 3. Submit (only after the user approves submission)

`--commit` is `8fa9bbb814e80965cee255a62a85ab657864381c`
(verified via ls-remote; re-check it at submit time).

```sh
cd ~/workspace/makefun/kits/best-roguelike-deckbuilder-game-20261212-1600-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs submit \
  --competition best-roguelike-deckbuilder-game-20261212-1600 \
  --repo-url https://github.com/Trojians/emberfall-reliquary \
  --commit 8fa9bbb814e80965cee255a62a85ab657864381c \
  --title "Emberfall Reliquary" \
  --bundle ~/workspace/makefun/roguelike-bundle.tar.gz \
  --keypair ~/workspace/makefun/makefun-keypair.json
```

## What was already verified (builder)

- Headless-Chrome playthrough (`~/workspace/makefun/playtest-roguelike.mjs`,
  serve.ts on 8097 + cached chromium-headless-shell, CDP clicks, seed 42):
  title → map (3 reachable) → 8 floors climbed, 4 battles won playing real
  cards and ending turns, draft-1-of-3 taken each time (deck 11→15, one
  card later lost to a toll event → 14), HP 32/72, gold 325; then a staged
  boss fight (Hollow Keeper, intent shown) won → "The Lamp Burns Again"
  victory screen. **0 console errors.**
- Screenshots are real renders of this code (1280x800 JPEG, quality 85,
  staged via `?shot=title|combat|map|reward&seed=7`, each viewed):
  `1-title.jpg` (86,958 B, lighthouse art + title + how-to-play),
  `2-combat.jpg` (117,891 B, floor 7 turn 3: 6-card hand fan fully legible,
  3/3 Energy orb, Lantern Wraith intent ⚔10 and Cinder Hound intent ⚔11,
  hero Block/Strength badges, draw pile 9 / discard 4, Deck 16, relics +
  potions in the top bar), `3-map.jpg` (94,224 B, full 15-floor room map
  ending at THE KEEPER boss node, current/reachable rooms lit),
  `4-reward.jpg` (84,133 B, Victory draft: Supernova Bell / Glass Dagger /
  Wick Armor + gold, relic and potion loot). All four show the required
  deck, hand, energy counter, enemies with intents, and the room map.
- `main.ts` local run: exit 0, `dossier.json` 618,048 bytes, sha256
  `6f291b19cb3ef5a182269a5319b7a7503012bf4e1516d74385b4355d51f16b0b`.
  No `chmod` anywhere in main.ts (starter code, header comment only).
- Grader-equivalent validation DONE: `main.ts` run as user 65534 (setpriv,
  cwd /, read-only /tmp/grader-bot-rogue copy 0444/0555, root-owned
  /tmp/grader-out-rogue 777) exits 0; dossier byte-identical to the local
  run (sha256 `6f291b19…`, 618,048 bytes); output dir left untouched
  (777, still root-owned).
- `vendor/makefun-game.ts` sha256 matches the kit starter exactly:
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
  LICENSE is the kit starter's (MIT). README.md follows the prior rounds'
  badge template (repo `emberfall-reliquary`, owner Trojians, referral
  `zt1sj6ze`).
- `game/` gate checks: zero `http://`/`https://` references, no symlinks,
  6 files, ~112 KB, index.html 503 bytes.
- Repo created 2026-12-13T01:09:16Z, after the competition opened
  2026-12-12T16:00:00Z; public, main branch, game commit 8fa9bbb8
  verified via `git ls-remote`.

## Known issues / open points

1. Bundle + full check + submit stay with the coordinator / user approval
   (steps 1–3). Nothing has been submitted.
2. Ports 8083/9224 were already occupied by another builder's game when
   screenshotting started; the first capture round photographed that game
   and was discarded. This entry uses serve port 8097 / CDP 9247
   (`launch-roguelike.sh`, `shots-roguelike.mjs`, `playtest-roguelike.mjs`).
3. Balance is tuned by feel + one automated run (greedy play reached
   floor 8 at 32 HP); a careful human should be able to win, a careless
   one will die — intended for the genre.
