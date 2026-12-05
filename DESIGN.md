# Akada Kids: design notes

## What we studied in Lingokids (feature teardown, from public product behaviour)

| Lingokids pattern | Why it works | What Akada Kids does with it |
|---|---|---|
| Topic "worlds" (animals, food, colours…) | Small, themed chunks a toddler can finish | 10 Naija topic worlds: ABC, 123, Colours, Animals, Naija Food, My Body, Greetings, Shapes, Naira Market, Story Time |
| Short mini-games (2–3 min) mixing listen, tap, match | Repetition without boredom | Learn cards, Tap & Find quiz, Memory match, Letter tracing, Counting, Market shopping, Know-your-Naira |
| Audio-first prompts | Pre-readers can play alone | Every prompt and card is read aloud (Nigerian-English voice when the device has one) |
| Rewards: stars + collectibles | Motivation loop | Stars (1–3 per game), sticker book unlocks every 5 stars, daily streak |
| Parent area behind a gate | Keeps kids out of settings | Maths gate, progress per topic, daily screen-time limit, language and voice settings |
| Subscription paywall for most content | Revenue | **Everything free**, no ads, no account, no data leaves the phone |

## Where Akada Kids aims to be better
1. **Nigerian context, not translated context.** Akara, suya, danfo, naira notes, the market, folk-tale style stories with Ìjàpá the tortoise.
2. **Mother-tongue learning built in.** Every word card can show Yoruba, Igbo or Hausa alongside English.
3. **Money skills.** A Naira Market game where children pay exact prices with notes. Lingokids has nothing like this.
4. **Works offline and on cheap phones.** Installable web app, about 100 KB of code, no app store, no download size worry, keeps working with no data.
5. **Privacy.** No sign-up, no tracking. Progress is stored only on the device.
6. **Screen-time limit** set by the parent, with a friendly "time to rest" screen.
7. **Age bands** (2–4, 5–6, 7–8) change the number of answer choices, rounds, card pairs and prices.

## Architecture
- Static web app (HTML/CSS/vanilla JS), hosted on GitHub Pages.
- `manifest.webmanifest` + `sw.js` make it installable ("Add to Home screen") and offline.
- `data.js` holds all content; `app.js` holds screens and games; state in `localStorage`.
- Speech: Web Speech API. Local-language words fall back to a plain-letter reading if the phone has no Yoruba/Igbo/Hausa voice.

## Content note
Yoruba, Igbo and Hausa words were written carefully but should be checked by native speakers before wide release. Where we weren't sure of a word, we left it out rather than guess.
