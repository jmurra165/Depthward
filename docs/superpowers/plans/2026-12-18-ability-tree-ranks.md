# Ability Tree Ranks and Masteries Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each of the 20 abilities three ranks and each branch a Mastery, raising the tree from 36 to 200 Sigils without taking anything from existing saves.

**Architecture:** `save.nodes[id]` changes from `true` to a rank number (legacy `true` reads as 1). One helper returns a rank, one picks the value for that rank; every existing `has('x')?A:B` site switches to the per-rank value. The tree screen and its click handler are rewritten around ranks.

**Tech Stack:** `public/index.html` (plain JS); Playwright checks in `tests/`.

**Spec:** `docs/superpowers/specs/2026-12-18-ability-tree-ranks-design.md`

## Global Constraints

- Rank I values and costs are exactly today's (costs 1,1,2,2,3 down a branch). Rank II costs +1, rank III +2. Mastery costs 8. Branch total 50, tree total 200.
- Rank R of an ability needs rank R-1 of itself and rank R of the ability above it. Mastery needs all five at rank III.
- A save with `nodes:{e1:true}` behaves as rank 1 and is never rewritten to lose it.
- Reset returns every Sigil.
- Tree screen: tap targets at least 44 px on phones, no sideways scroll at 360-414 and 1440.
- Escape dynamic strings; no new libraries.
- Rank values: the table in the spec, verbatim. Field Promotion II / III: all troops are instantly ready again at the start of every 10th / every 5th wave.

## Review Focus

1. Legacy save (`true` values, including unknown ids): loads, counts as rank 1, Sigils spent unchanged.
2. Tapping with too few Sigils or out of order: nothing changes, nothing is charged.
3. Reset with ranks and a Mastery owned: all Sigils back, effects gone on the next run.
4. A run resumed from a checkpoint after ranks changed: no crash, stats recomputed.
5. Full tree at Mine Pressure VI on a mid mine: waves still leak for a modest build (not trivial).

## Task 1: Rank model and effects

**Files:** Modify `public/index.html`; Create `tests/tree-test.js`.

**Interfaces — Produces:**
- `rk(id: string): 0|1|2|3` — rank owned (legacy `true` is 1; masteries are 0 or 1).
- `rv(id: string, vals: [a,b,c], none?): any` — `vals[rk-1]`, or `none` (default 0) at rank 0.
- `has(id)` stays, equals `rk(id)>0`.
- `nodeCost(n, r: 1|2|3): number` = `n.c + r - 1`; masteries `{id:'m_eco'|'m_ars'|'m_cmd'|'m_lore', c:8, mastery:true}` live in `NODE` and on `branch.mastery`.
- `sigilsSpent()` sums `nodeCost` over owned ranks plus owned masteries.
- `canRank(n): boolean` — order and Sigil rules from Global Constraints.
- `buyRank(n): boolean` — applies it, persists, returns whether it bought.

- [ ] **Step 1: failing tests** (`node tests/tree-test.js model`): legacy save `{e1:true,e2:true,zz:true}` gives `rk('e1')===1`, `sigilsSpent()===2`; `buyRank` refuses e1 rank II until... (it is allowed: first node) and refuses e2 rank II before e1 rank II; refuses with 0 free Sigils and leaves `save.nodes` untouched; full purchase of one branch spends exactly 50, whole tree 200; mastery refused until five rank IIIs; reset returns all. Effects with rank III everywhere vs none: starting gold 750 -> 1150; `costMult()` .84; lives 160; `sellVal` 95%; `troopCd` x.65; `troopPow()` 2; `heroStartLvl()` 7; `heroCost` x.4; `heroAbCd` x.55; hero XP x2; a Pick's `s.rate` divided by 1.16, range x1.18, pierce +2; wave payout x1.5 and doubled again on wave 5 with Motherlode; Second Wind shield 7 s; Field Promotion III refreshes troops at wave 5 start; Last Stand doubles troop recharge below 25% integrity; Legend's Echo triggers a second ability use about a second later; Perfect Calibration raises damage dealt by 10%.
- [ ] **Step 2:** run, expect FAIL.
- [ ] **Step 3:** implement helpers and switch every `has('..')` effect site to `rv`. Hero ability body moves into `heroAbility(h, k)` (k = strength, 1 or .5) so the echo can reuse it.
- [ ] **Step 4:** run `model`, expect PASS; run `tests/feat.js` and `tests/menu-test.js all`, expect no failures.
- [ ] **Step 5:** commit.

## Task 2: Tree screen

**Files:** Modify `public/index.html`, `tests/tree-test.js`.

**Interfaces — Consumes:** `rk`, `nodeCost`, `canRank`, `buyRank`, `branch.mastery`.

- [ ] **Step 1: failing tests** (`ui`): each ability shows three pips with `rk` filled; shows the next rank's cost and a "Next:" line with the next rank's text; rank III shows "Max" and no cost; a tap on an available ability raises its rank by one and lowers free Sigils by its cost; a tap on an unavailable one changes nothing (Review Focus 2); each branch shows a Mastery card, locked until five rank IIIs; legacy save renders (Review Focus 1); reset (Review Focus 3); at 390 px every ability button is at least 44 px tall and the page has no sideways scroll; header shows Sigils spent out of 200.
- [ ] **Step 2:** run, expect FAIL.
- [ ] **Step 3:** each node gets `r:[text I, text II, text III]` descriptions; rewrite `openTree` and the click handler.
- [ ] **Step 4:** run `ui`, expect PASS. Screenshot at 390 and 1440 and look at them.
- [ ] **Step 5:** commit.

## Task 3: Balance check and release

- [ ] **Step 1:** Review Focus 4 test: start a run, save checkpoint, buy ranks, resume: no errors.
- [ ] **Step 2:** Review Focus 5: simulate a mid mine (The Maw) to wave 30 with a fixed modest build, once with an empty tree at pressure 0 and once with a full tree at the pressure that account gets. Record leaks for both in the ledger. If the full tree leaks nothing by a wide margin, raise Mine Pressure's reach (count Sigils spent beyond 48 toward extra pressure strength) until it does, with a test pinning the new formula.
- [ ] **Step 3:** run every test file; expect all pass.
- [ ] **Step 4:** update How to Play / tree intro text if it states the old tree size.
- [ ] **Step 5:** commit, merge to `main`, push (publishes the game).
