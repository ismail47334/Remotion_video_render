# 5 — Self-review (stills, before render)

Checked: 31 stills covering every scene (3 contact sheets + zoomed single frames), then a fix pass + 4 re-check stills.

## Fixed after looking
| what | where | fix |
|---|---|---|
| orphan word "তো" alone on its line (proportional split put it last) | S1, S13 | line shortened to «আপা, ওই কথাটা», time window pulled in |
| topbar chapter read "পর্ব ১১" (ASCII digits) | whole video | replaced `BN[k+1]` with `bn(k+1)` |
| middle plate slid **into** the text and stayed half-visible | S10 | now shrinks + fades to 0 with a downward rotate |
| duplicate "সালমা জানতে চাইলো" twice on screen | S11/S12 | S11 now ends at 61.07 and carries the line; S12 starts at 61.07 and shows «কামাল শুধু বললো» |
| "শুনতে হলো" landed after the stamp (out of order) | S12 | removed; the stamp «রুমার মুখে» is the only text at 66.49 |
| S4 avatars left-aligned under a centred chip (ragged) | S4 | column centred |
| end card had two small identical caps lines | END | brand → «ধন্যবাদ», then follow / subscribe on separate lines |
| S25 heart too small for the payoff | S25 | 84px heart, green glow |

## Checked and left as they are
- Focal point: exactly one per scene (counter/stamp/quote/diagram). Chip + statement is the reference's own pattern, not a second focus.
- No text cut off at 720 px, nothing under the topbar (150 px) or the bottom 400 px zone.
- Numbers on screen = spoken numbers only (৮, ৪০,০০০, ৫০,০০০, ৩, ১); no invented figure.
- The 5 quote cards show the spoken line itself (not a paraphrase), so nothing on screen contradicts the voice.
- Colour code is stable: gold = insight, brick = damage, green = repair, navy = Kamal, rose = Ruma, cream-grey = শাশুড়ি মা.
- End card is silent (voice ends 168.39) with a 3.5 s tail — no `--mute` needed.
- No emoji anywhere; icons come from `engine/icons.js`, everything else is CSS shapes/text.

## Known limits (to state in the report)
- Word timings inside a cue are proportional (no word-level JSON was supplied); cue boundaries are exact.
- The reference's hand-drawn cartoon people cannot be reproduced; replaced by initial avatars with fixed colours — declared, not hidden.
- The book scene is a typographic card (author / title / law), not a copy of a real cover.
