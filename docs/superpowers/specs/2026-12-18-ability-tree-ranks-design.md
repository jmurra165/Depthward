# Ability Tree: ranks and branch masteries

## Why
The tree costs 36 Sigils and a player can fill it in one session, so it stops being a goal. It should stay something friends and family are still working on weeks in.

## Goals
- The full tree costs about 200 Sigils instead of 36.
- Every Sigil spent still does something a player can feel.
- Nobody loses anything: abilities already owned become rank 1 and keep working exactly as today.

## Not in this change
- No change to how Sigils are earned.
- No new branches, no changes to towers, mines or player levels. More progression elsewhere comes as later changes.

## Must not happen
- A fully ranked account must not make normal mines trivial. Mine Pressure already toughens waves for strong accounts; test runs check it still bites.

## Approaches considered
- **Ranks (chosen, with masteries).** Three ranks per ability with rising cost. Most depth for the least new reading, and existing progress carries over.
- **More abilities.** A fifth branch and extra abilities. Less depth (about 90 Sigils) and more balancing.
- **Slower Sigils.** Achievements pay Geodes instead. Adds nothing and takes rewards away.

## Design
- Each of the 20 abilities has ranks I, II, III. Rank I is today's ability at today's cost (1, 1, 2, 2, 3 down a branch). Rank II costs one more, rank III two more.
- Order: an ability's next rank needs its previous rank, and the ability above it at that same rank. So a branch is filled row by row, three times.
- Each branch ends in a **Mastery** costing 8 Sigils, unlocked when all five abilities are at rank III.
- Cost: 42 per branch + 8 mastery = 50; 200 for the whole tree.
- The tree screen shows three pips per ability, the cost of the next rank, and what the next rank will give.

### Rank values (I / II / III)
| Ability | Effect |
|---|---|
| Stockpile | +150 / +250 / +400 starting gold |
| Bulk Contracts | 8 / 12 / 16% cheaper |
| Assay Office | +25 / +35 / +50% wave payout |
| Salvage Rights | sell for 85 / 90 / 95% |
| Ore Baron | +25 / +35 / +50% shard gold |
| Oiled Gears | 8 / 12 / 16% faster attacks |
| Hardened Tips | Picks crack Obsidian / Picks +10% damage / +20% |
| Survey Lenses | +10 / +14 / +18% range |
| Masterwork | 15 / 22 / 30% cheaper top upgrades |
| Overpressure | +1 pierce, +15% blast / +25% blast / +2 pierce, +30% blast |
| Drill Sergeant | 20 / 28 / 35% shorter troop cooldowns |
| Reinforced Core | +25 / +40 / +60 integrity |
| Veteran Crews | troops hit 50 / 75 / 100% harder |
| Field Promotion | troops ready at start / plus a rank II and III bonus chosen to fit how troops work |
| Second Wind | shield for 3 / 5 / 7 seconds |
| Mentorship | hero deploys at level 3 / 4 / 5 |
| Field Rations | hero +50 / +75 / +100% XP |
| Quick Study | hero cooldown 30 / 38 / 45% shorter |
| Living Legend | hero +1 / +2 / +3 damage, +15 / +20 / +25% range |
| Hall of Fame | hero 40 / 50 / 60% cheaper, deploys 2 / 3 / 4 levels higher (on top of Mentorship, so 5 at rank I as before, up to 9) |

### Masteries
- Quartermaster — **Motherlode:** every fifth wave pays double.
- Engineer — **Perfect Calibration:** all defences deal 10% more damage.
- Warden — **Last Stand:** below 25% integrity (always in Unforgiving), troops recharge twice as fast.
- Lorekeeper — **Legend's Echo:** the hero's ability fires a second, half-strength time.

## Left to the builder
- Exact rank II and III bonus for Field Promotion.
- Small adjustments to numbers above if test runs show a mine becoming trivial or Mine Pressure not keeping up.
