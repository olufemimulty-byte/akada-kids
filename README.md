# Akada Kids 🐢

**Learn & play the Naija way.** A free, ad-free learning app for Nigerian children aged 2–8. It runs in the phone's browser and installs to the home screen like a normal app. It keeps working with no data.

▶ **Play:** https://olufemimulty-byte.github.io/akada-kids/
📲 **Get it on your phone:** https://olufemimulty-byte.github.io/akada-kids/install.html

![QR code](icons/qr.png)

## What's inside
| World | Games |
|---|---|
| 🔤 ABC | Learn cards (A for Akara, J for Jollof…), Tap & Find, Letter tracing, Memory |
| 🔢 123 | Learn 1–10 in English + Yoruba/Igbo/Hausa, Counting, Tap & Find, Memory |
| 🎨 Colours · 🦁 Animals · 🍛 Naija Food · 🧒🏾 My Body · 🔺 Shapes | Learn, Tap & Find, Memory |
| 👋🏾 Greetings | When to say Ẹ káàárọ̀ / Ụtụtụ ọma / Ina kwana, and more |
| 💵 Naira Market | Meet the Notes (who is on each note, and why they matter), Know your Naira, Who is on the note?, Market Shopping, Brain Challenge. Parents can photograph their own real notes in the grown-ups area; photos stay on the phone and the games use them. |
| 📖 Story Time | 6 original 10-page stories set across Nigeria (Enugu, Kano, Lagos, Delta, Nsukka), each with 8 questions: remember, understand and think-hard (maths, word meanings, lessons), with explanations |

Every world (except Story Time) also has a 🔥 **Brain Challenge** for ages 5–8: fresh questions each time, covering spelling, word problems, times tables, sharing, number patterns, translating English ↔ Yoruba/Igbo/Hausa, naira change and comparing money, shapes and solids, and good manners. Ages 7–8 get harder questions and 10 per round.

Plus: stars, a sticker book, a daily streak, and a grown-ups area (maths gate, progress, daily screen-time limit, language, voice speed).

## Install on a phone
- **Android (Chrome):** open the link, tap **Install** (or ⋮ → *Install app*).
- **iPhone (Safari):** open the link, tap **Share** → **Add to Home Screen**.

## Run locally
```
python -m http.server 8000
```
Then open http://localhost:8000.

## Project layout
- `index.html`, `styles.css`, `app.js`: the app
- `data.js`: all words, stories and prices. Add content here.
- `sw.js`, `manifest.webmanifest`: offline support and install
- `DESIGN.md`: what we learned from Lingokids and how Akada Kids differs

## Content
Yoruba, Igbo and Hausa words should be reviewed by native speakers. Corrections are welcome in `data.js`. All stories, characters and art are original.
