# 1 — Reference → style (measured, not guessed)

Source: `references/taare_zameen_par/…Bangla 720P.mp4` (the video the user attached last time).
Measured with `tools/analyze_refs.py` (data in `plan/refs/taare_zameen_par/data.json`, 8 contact sheets).

| What | Measured |
|---|---|
| Size / fps | 720 × 1280 (9:16), 30 fps, 120 s |
| Pace | 48 visual changes → one every **2.45 s**; 7 hard cuts (avg 15 s per illustrated background) |
| Mood | warm, mid brightness (115/255); dark brown ground, cream panels |
| Base palette | `#23181E`, `#B78565`, `#E6CDAF`, `#707776`, `#2C384E`, `#7F584D`, `#78322E` |
| Accents | `#993632` (brick), `#B46047`, `#D68F51` (gold), `#3C3753` |

## What I saw in the sheets
- **Ground:** warm dark-brown illustration; no pure black, no neon.
- **Text:** Bengali bold, cream on a **cream headline strip with dark brown text at the very top** of every shot.
- **Labels:** short phrases in **rounded chips** at the bottom third — dark maroon chip with cream text, or cream chip with dark text; keywords in red.
- **People:** flat vector characters, each with a fixed colour identity (Salma green saree, Ruma pink, mother-in-law white/blue).
- **Motion:** simple, readable — characters pop in, chips snap, a slow push on the illustration; no glitch, no neon glow.
- **Meaning of colour:** brick red = the painful turn; gold = emphasis/insight; green = repair/growth.

## What we take, what we do not
Taken: 9:16 at 720×1280, warm brown ground, cream top strip, rounded chips, gold/brick accents,
2–3 s visual beat, one idea per shot, colour-coded persons.
Not taken: the hand-drawn cartoon characters, the exact headline text, the channel logo.
Self-made instead: stylised circular avatars (initials + fixed colours) for Salma/Kamal/Ruma/mother-in-law,
typographic quote cards, icon diagrams.

Theme: `theme.css` (font Hind Siliguri Bold, cream `--fg: #F6E7CF`, gold `#E0A45C`, brick `#CB5A42`,
green `#6FA97F`, grain 0.035). Size in `config.json`: **720×1280**.
