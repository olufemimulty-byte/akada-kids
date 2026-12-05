// Akada Kids: Brain Challenge question generators (ages 5–8).
// Each generator gets lvl (2 = ages 5–6, 3 = ages 7–8) and returns
// { q, o: [correct, ...wrong], why } or null if it can't make a question right now.
const CHALLENGE = (() => {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pk = (a) => a[Math.floor(Math.random() * a.length)];
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lang = () => (S.settings.lang && S.settings.lang !== 'none' ? S.settings.lang : null);
  const L = () => LANGS[lang()];
  const items = (id) => TOPICS.find((t) => t.id === id).items;
  const money = (v) => '₦' + v.toLocaleString('en-NG');
  const NAMES = ['Tolu', 'Emeka', 'Aisha', 'Ngozi', 'Musa', 'Efe', 'Bayo', 'Zainab', 'Chidi', 'Amaka', 'Kemi', 'Ibrahim'];
  const nums = (ans, spread = 3, min = 0) => {
    const s = new Set([ans]); let g = 0;
    while (s.size < 4 && g++ < 60) { const v = ans + ri(-spread, spread); if (v >= min) s.add(v); }
    let k = 1; while (s.size < 4) s.add(ans + spread + k++);
    return [...s].map(String);
  };
  const moneyOpts = (ans, step) => {
    const s = new Set([ans]);
    for (const c of mix([ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans * 2, ans + 3 * step])) { if (s.size >= 4) break; if (c > 0) s.add(c); }
    return [...s].map(money);
  };
  const fact = (list) => () => { const f = pk(list); return { q: f[0], o: [f[1], ...mix(f[2]).slice(0, 3)], why: f[3] }; };
  // Translate between English and the chosen Nigerian language, both directions.
  const translate = (id) => () => {
    const l = lang(); if (!l) return null;
    const pool = items(id).filter((i) => i[l]); if (pool.length < 4) return null;
    const it = pk(pool), others = mix(pool.filter((x) => x !== it)).slice(0, 3);
    if (Math.random() < 0.5) return { q: `What does “${it[l]}” mean in English?`, o: [it.en, ...others.map((x) => x.en)], why: `In ${L()}, “${it[l]}” means ${it.en.toLowerCase()}.` };
    return { q: `How do you say “${it.en}” in ${L()}?`, o: [it[l], ...others.map((x) => x[l])], why: `${it.en} in ${L()} is “${it[l]}”.` };
  };

  /* ---------- ABC: spelling and letters ---------- */
  const WORDS2 = ['AKARA', 'SUYA', 'MANGO', 'ZEBRA', 'DANFO', 'GARRI', 'LAGOS', 'KANO', 'ENUGU', 'ABUJA', 'BREAD', 'PEPPER', 'SCHOOL', 'LION', 'GOAT', 'DRUM'];
  const WORDS3 = ['JOLLOF', 'TORTOISE', 'ELEPHANT', 'UMBRELLA', 'MARKET', 'PLANTAIN', 'TEACHER', 'FOOTBALL', 'RAINBOW', 'BANANA', 'CHICKEN', 'NIGERIA', 'BICYCLE', 'BUTTERFLY', 'KITCHEN', 'HOSPITAL'];
  const word = (lvl) => pk(lvl >= 3 ? [...WORDS2, ...WORDS3] : WORDS2);
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const misspell = (w) => {
    const out = new Set(); let g = 0; const V = 'AEIOU';
    while (out.size < 3 && g++ < 80) {
      const i = ri(1, w.length - 2), a = w.split(''); const k = ri(0, 3);
      if (k === 0) [a[i], a[i + 1]] = [a[i + 1], a[i]];
      else if (k === 1) a.splice(i, 1);
      else if (k === 2) a.splice(i, 0, a[i]);
      else { const vi = a.findIndex((c, j) => j > 0 && V.includes(c)); if (vi < 0) continue; a[vi] = pk(V.split('').filter((v) => v !== a[vi])); }
      const m = a.join(''); if (m !== w) out.add(m);
    }
    return [...out];
  };
  const abc = [
    (lvl) => { const w = word(lvl); const m = misspell(w); if (m.length < 3) return null; return { q: 'Which word is spelled correctly?', o: [w, ...m], why: `It is spelled ${w.split('').join('-')}.` }; },
    (lvl) => { const w = word(lvl); const i = ri(0, w.length - 1); const masked = w.slice(0, i) + '_' + w.slice(i + 1);
      return { q: `Which letter is missing?  ${masked}`, o: [w[i], ...mix(ABC.split('').filter((c) => c !== w[i])).slice(0, 3)], why: `The word is ${w}.` }; },
    (lvl) => { const i = ri(1, 24); const c = ABC[i];
      if (lvl >= 3 && Math.random() < 0.5) return { q: `Which letter comes just BEFORE ${c}?`, o: [ABC[i - 1], ABC[i + 1], ABC[Math.max(0, i - 2)] === ABC[i - 1] ? ABC[i + 2] : ABC[Math.max(0, i - 2)], c].filter((x, k, a) => a.indexOf(x) === k), why: `… ${ABC[i - 1]}, ${c}, ${ABC[i + 1]} …` };
      return { q: `Which letter comes just AFTER ${c}?`, o: [ABC[i + 1], ABC[i - 1], ABC[Math.min(25, i + 2)], c].filter((x, k, a) => a.indexOf(x) === k), why: `… ${ABC[i - 1]}, ${c}, ${ABC[i + 1]} …` }; },
    (lvl) => { const w = word(lvl); return { q: `How many letters are in the word ${w}?`, o: nums(w.length, 2, 2), why: `${w.split('').join(' ')}: that is ${w.length} letters.` }; },
    (lvl) => { const w = word(lvl); const last = w[w.length - 1]; return { q: `What is the LAST letter of ${w}?`, o: [last, w[0], ...mix(ABC.split('').filter((c) => c !== last && c !== w[0])).slice(0, 2)], why: `${w} ends with ${last}.` }; },
    (lvl) => { if (lvl < 3) return null; const ws = []; const used = new Set();
      for (const w of mix([...WORDS2, ...WORDS3])) { if (!used.has(w[0])) { used.add(w[0]); ws.push(w); } if (ws.length === 4) break; }
      const sorted = ws.slice().sort(); return { q: 'Which word comes FIRST in ABC order?', o: [sorted[0], ...sorted.slice(1)], why: `${sorted.map((w) => w[0]).join(', ')}: ${sorted[0][0]} comes first in the alphabet.` }; },
    (lvl) => { if (lvl < 3) return null; const w = pk(WORDS3); const n = w.split('').filter((c) => 'AEIOU'.includes(c)).length;
      return { q: `How many vowels (A, E, I, O, U) are in ${w}?`, o: nums(n, 2, 0), why: `The vowels in ${w} are ${w.split('').filter((c) => 'AEIOU'.includes(c)).join(', ')}.` }; },
  ];

  /* ---------- 123: maths ---------- */
  const THINGS = ['mangoes', 'oranges', 'sweets', 'pencils', 'puff-puffs', 'marbles', 'biscuits', 'groundnuts'];
  const local = (n) => { const l = lang(); const it = items('num')[n - 1]; return l && it && it[l]; };
  const num = [
    (lvl) => { const max = lvl >= 3 ? 60 : 12; const a = ri(2, max), b = ri(2, lvl >= 3 ? 40 : 8); const [n, m] = mix(NAMES); const th = pk(THINGS);
      return { q: `${n} has ${a} ${th}. ${m} gives ${n} ${b} more. How many ${th} does ${n} have now?`, o: nums(a + b, lvl >= 3 ? 10 : 3, 1), why: `${a} + ${b} = ${a + b}.` }; },
    (lvl) => { const a = ri(lvl >= 3 ? 30 : 8, lvl >= 3 ? 99 : 20), b = ri(2, a - 1); const n = pk(NAMES); const th = pk(THINGS);
      return { q: `${n} had ${a} ${th} and gave away ${b}. How many are left?`, o: nums(a - b, lvl >= 3 ? 10 : 3, 0), why: `${a} − ${b} = ${a - b}.` }; },
    (lvl) => { const a = ri(2, lvl >= 3 ? 9 : 4), b = ri(2, lvl >= 3 ? 12 : 5);
      return { q: `There are ${a} danfo buses. Each bus carries ${b} passengers. How many passengers altogether?`, o: nums(a * b, lvl >= 3 ? 6 : 3, 1), why: `${a} groups of ${b}: ${a} × ${b} = ${a * b}.` }; },
    (lvl) => { if (lvl < 3) return null; const k = ri(2, 6), each = ri(2, 9); const n = pk(NAMES);
      return { q: `${n} shares ${k * each} sweets equally among ${k} friends. How many sweets does each friend get?`, o: nums(each, 3, 1), why: `${k * each} ÷ ${k} = ${each}.` }; },
    (lvl) => { const step = lvl >= 3 ? pk([3, 4, 5, 10, 25]) : pk([2, 5, 10]); const st = ri(0, 5) * step; const seq = [0, 1, 2, 3].map((k) => st + k * step);
      return { q: `What comes next?  ${seq.join(', ')}, __`, o: nums(st + 4 * step, step, 0), why: `The numbers go up by ${step} each time. ${seq[3]} + ${step} = ${st + 4 * step}.` }; },
    (lvl) => { const max = lvl >= 3 ? 999 : 99; const s = new Set(); while (s.size < 4) s.add(ri(10, max)); const a = [...s]; const big = Math.max(...a);
      return { q: 'Which number is the BIGGEST?', o: [String(big), ...a.filter((x) => x !== big).map(String)], why: `${big} is the largest of ${a.join(', ')}.` }; },
    (lvl) => { const a = ri(1, 5), b = ri(1, 10 - a - 0); if (a + b > 10 || !local(a)) return null;
      return { q: `In ${L()}: what is ${local(a)} + ${local(b)}?`, o: [local(a + b), ...mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== a + b)).slice(0, 3).map(local)], why: `${local(a)} (${a}) + ${local(b)} (${b}) = ${local(a + b)} (${a + b}).` }; },
    (lvl) => { if (lvl < 3) return null; const n = ri(11, 89); const more = Math.random() < 0.5;
      return { q: `What is 10 ${more ? 'more' : 'less'} than ${n}?`, o: [String(more ? n + 10 : n - 10), String(more ? n + 1 : n - 1), String(more ? n - 10 : n + 10), String(more ? n + 100 : n - 9)], why: `${n} ${more ? '+' : '−'} 10 = ${more ? n + 10 : n - 10}. Only the tens digit changes.` }; },
    (lvl) => { const ev = ri(5, lvl >= 3 ? 99 : 20) * 2; const odds = new Set(); while (odds.size < 3) odds.add(ri(1, lvl >= 3 ? 99 : 20) * 2 + 1);
      return { q: 'Which number is EVEN?', o: [String(ev), ...[...odds].map(String)], why: `Even numbers end in 0, 2, 4, 6 or 8. ${ev} can be shared into two equal groups.` }; },
  ];

  /* ---------- Colours ---------- */
  const CNAMES = ['Red', 'Yellow', 'Blue', 'Green', 'Orange', 'Purple', 'Pink', 'Brown', 'White', 'Black', 'Grey'];
  const col = [
    () => { const m = pk([['Red', 'Yellow', 'Orange'], ['Blue', 'Yellow', 'Green'], ['Red', 'White', 'Pink'], ['Red', 'Blue', 'Purple'], ['Black', 'White', 'Grey']]);
      return { q: `If you mix ${m[0]} paint and ${m[1]} paint, what colour do you get?`, o: [m[2], ...mix(CNAMES.filter((c) => !m.includes(c))).slice(0, 3)], why: `${m[0]} + ${m[1]} = ${m[2]}.` }; },
    () => { const t = pk([['a ripe tomato', 'Red'], ['a Lagos danfo bus', 'Yellow'], ['fresh ugu leaves', 'Green'], ['a clear sky on a sunny day', 'Blue'], ['charcoal', 'Black'], ['milk', 'White'], ['a ripe banana', 'Yellow'], ['chocolate', 'Brown'], ['the middle stripe of the Nigerian flag', 'White'], ['the two outer stripes of the Nigerian flag', 'Green']]);
      return { q: `What colour is ${t[0]}?`, o: [t[1], ...mix(CNAMES.filter((c) => c !== t[1])).slice(0, 3)], why: `${t[0][0].toUpperCase() + t[0].slice(1)} is ${t[1].toLowerCase()}.` }; },
    translate('col'),
    (lvl) => { if (lvl < 3) return null; const r = ri(2, 6), y = ri(1, 5), g = ri(1, 5);
      return { q: `A trader has ${r} red, ${y} yellow and ${g} green peppers. How many peppers are NOT red?`, o: nums(y + g, 3, 0), why: `Not red means yellow + green: ${y} + ${g} = ${y + g}.` }; },
    fact([['How many stripes does the Nigerian flag have?', '3', ['2', '4', '5'], 'Green, white, green: 3 stripes.'],
      ['Which colours are on the Nigerian flag?', 'Green and white', ['Red and yellow', 'Blue and white', 'Green and yellow'], 'The flag is green, white, green.']]),
  ];

  /* ---------- Animals ---------- */
  const ANAMES = ['Cat', 'Dog', 'Goat', 'Chicken', 'Cow', 'Fish', 'Lion', 'Elephant', 'Tortoise', 'Snake', 'Bird', 'Horse'];
  const animalFact = (q, ans, exclude, why) => () => ({ q, o: [ans, ...mix(ANAMES.filter((a) => a !== ans && !exclude.includes(a))).slice(0, 3)], why });
  const LEGS = { Chicken: 2, Goat: 4, Bird: 2, Snake: 0, Horse: 4, Cat: 4, Dog: 4, Cow: 4, Elephant: 4, Lion: 4 };
  const ani = [
    translate('ani'),
    animalFact('Which animal lays eggs?', 'Chicken', ['Bird', 'Snake', 'Fish', 'Tortoise'], 'Hens lay eggs. (Birds, snakes, fish and tortoises do too!)'),
    animalFact('Which animal has no legs and slides on the ground?', 'Snake', ['Fish'], 'Snakes have no legs. They slide.'),
    animalFact('Which animal breathes underwater using gills?', 'Fish', ['Tortoise'], 'Fish use gills to breathe in water.'),
    animalFact('Which animal is the BIGGEST?', 'Elephant', [], 'The elephant is the biggest land animal in the world.'),
    animalFact('Which animal carries its shell on its back?', 'Tortoise', [], 'The tortoise’s shell is its home and its armour.'),
    animalFact('Which animal do riders show off at the Durbar festival?', 'Horse', [], 'Durbar riders in the North ride beautifully dressed horses.'),
    (lvl) => { const a = pk(Object.keys(LEGS));
      if (lvl < 3) return { q: `How many legs does a ${a.toLowerCase()} have?`, o: nums(LEGS[a], 2, 0), why: `A ${a.toLowerCase()} has ${LEGS[a]} legs.` };
      const g = ri(2, 6), c = ri(2, 6); return { q: `A farm has ${g} goats and ${c} chickens. How many legs altogether?`, o: nums(g * 4 + c * 2, 4, 0), why: `Goats: ${g} × 4 = ${g * 4}. Chickens: ${c} × 2 = ${c * 2}. Total ${g * 4 + c * 2}.` }; },
    fact([['Which of these is a WILD animal that lives in the bush?', 'Lion', ['Goat', 'Dog', 'Chicken', 'Cat'], 'Lions live in the wild, not in our homes.'],
      ['Which animal is usually kept on a farm?', 'Goat', ['Lion', 'Elephant', 'Zebra'], 'Many families keep goats at home or on the farm.']]),
    (lvl) => { if (lvl < 3) return null; const b = pk([['goat', 'Kid'], ['chicken', 'Chick'], ['cow', 'Calf'], ['dog', 'Puppy'], ['cat', 'Kitten']]);
      return { q: `A baby ${b[0]} is called a…`, o: [b[1], ...['Kid', 'Chick', 'Calf', 'Puppy', 'Kitten'].filter((x) => x !== b[1]).slice(0, 3)], why: `A baby ${b[0]} is a ${b[1].toLowerCase()}.` }; },
  ];

  /* ---------- Naija Food ---------- */
  const food = [
    translate('food'),
    fact([['Akara and moi moi are made from…', 'Beans', ['Yam', 'Rice', 'Corn'], 'Both are made from ground beans.'],
      ['Garri is made from…', 'Cassava', ['Yam', 'Rice', 'Beans'], 'Garri is made from grated, dried cassava.'],
      ['Dodo is fried…', 'Plantain', ['Potato', 'Bread', 'Egg'], 'Dodo is ripe plantain, fried.'],
      ['Suya is mostly made of…', 'Meat', ['Beans', 'Yam', 'Bread'], 'Suya is spiced meat grilled on sticks.'],
      ['Which food comes from a hen?', 'Egg', ['Yam', 'Bread', 'Rice'], 'Hens lay eggs.'],
      ['Which fruit is full of vitamin C?', 'Orange', ['Bread', 'Meat', 'Rice'], 'Oranges have lots of vitamin C to keep you strong.'],
      ['Which drink is best for your body every day?', 'Water', ['Fizzy drink', 'Very sweet juice', 'Coffee'], 'Water keeps your body healthy and has no sugar.'],
      ['Many communities celebrate harvest with the…', 'New Yam Festival', ['Durbar', 'Christmas', 'Independence Day'], 'The New Yam Festival celebrates the yam harvest.'],
      ['Kosai is the Hausa name for…', 'Akara', ['Suya', 'Jollof', 'Puff-puff'], 'Akara is called kosai in Hausa.']]),
    (lvl) => { const p = lvl >= 3 ? pk([150, 250, 350, 500]) : pk([100, 200, 500]); const q = ri(2, lvl >= 3 ? 5 : 3);
      return { q: `One stick of suya costs ${money(p)}. How much for ${q} sticks?`, o: moneyOpts(p * q, p), why: `${q} × ${money(p)} = ${money(p * q)}.` }; },
    (lvl) => { const note = lvl >= 3 ? 1000 : 500; const c = ri(2, (note / 50) - 2) * 50;
      return { q: `You buy jollof rice for ${money(c)} and pay with a ${money(note)} note. How much change do you get?`, o: moneyOpts(note - c, 50), why: `${money(note)} − ${money(c)} = ${money(note - c)}.` }; },
  ];

  /* ---------- My Body ---------- */
  const PARTS = ['Nose', 'Ears', 'Eyes', 'Teeth', 'Legs', 'Hands', 'Mouth', 'Brain', 'Heart'];
  const bodyFact = (q, a, why) => () => ({ q, o: [a, ...mix(PARTS.filter((p) => p !== a)).slice(0, 3)], why });
  const body = [
    translate('body'),
    bodyFact('What do we use to smell?', 'Nose', 'We smell with our nose.'),
    bodyFact('What do we use to hear?', 'Ears', 'We hear with our ears.'),
    bodyFact('What should we brush every morning and night?', 'Teeth', 'Brushing keeps our teeth strong and clean.'),
    (lvl) => { if (lvl < 3) return null; return bodyFact('Which part of the body helps you think?', 'Brain', 'Your brain is inside your head. It helps you think and learn.')(); },
    (lvl) => { if (lvl < 3) return null; return bodyFact('Which part of the body pumps blood?', 'Heart', 'Your heart pumps blood all around your body.')(); },
    (lvl) => { const n = ri(2, lvl >= 3 ? 12 : 5);
      return pk([{ q: `How many eyes do ${n} children have altogether?`, o: nums(n * 2, 3, 1), why: `${n} × 2 = ${n * 2}.` },
        { q: `How many fingers do ${lvl >= 3 ? n : 2} children have altogether?`, o: nums((lvl >= 3 ? n : 2) * 10, 10, 1), why: `Each child has 10 fingers: ${lvl >= 3 ? n : 2} × 10 = ${(lvl >= 3 ? n : 2) * 10}.` }]); },
    fact([['When should you wash your hands?', 'Before eating and after using the toilet', ['Only on Sundays', 'Never', 'Only when they look dirty'], 'Washing hands removes germs we cannot see.'],
      ['When you cough, you should cover your mouth with…', 'Your elbow or a tissue', ['Your friend’s shirt', 'Nothing', 'Your plate'], 'This stops germs spreading to other people.'],
      ['How long should you brush your teeth?', 'About 2 minutes', ['2 seconds', '1 hour', 'No need to brush'], 'Two minutes is enough to clean every tooth.']]),
  ];

  /* ---------- Greetings ---------- */
  const greet = [
    translate('greet'),
    () => { const l = lang(); if (!l) return null; const pool = items('greet').filter((g) => g[l]); const it = pk(pool);
      return { q: `${it.when}. What do you say in ${L()}?`, o: [it[l], ...mix(pool.filter((x) => x !== it)).slice(0, 3).map((x) => x[l])], why: `${it.when}, we say “${it[l]}” (${it.en}).` }; },
    () => { const it = pk(items('greet')); const ls = Object.keys(LANGS).filter((k) => it[k]); if (!ls.length) return null; const k = pk(ls);
      return { q: `“${it[k]}” is a greeting in which language?`, o: [LANGS[k], ...Object.keys(LANGS).filter((x) => x !== k).map((x) => LANGS[x]), 'French'], why: `“${it[k]}” is ${LANGS[k]} for “${it.en}”.` }; },
    fact([['In many Yoruba homes, how do boys traditionally greet elders?', 'They lie down to greet (dọ̀bálẹ̀)', ['They wave from far away', 'They shout hello', 'They walk past'], 'Lying down to greet shows respect for elders.'],
      ['In many Yoruba homes, how do girls traditionally greet elders?', 'They kneel to greet (kúnlẹ̀)', ['They wave from far away', 'They jump', 'They walk past'], 'Kneeling to greet shows respect for elders.'],
      ['When an elder is talking, you should…', 'Listen and wait for your turn', ['Talk louder', 'Walk away', 'Laugh at them'], 'Listening shows good manners and respect.'],
      ['Many families teach you to receive things from elders with…', 'Both hands or your right hand', ['Only your left hand', 'Your feet', 'Your mouth'], 'It is a respectful way to accept a gift.']]),
  ];

  /* ---------- Shapes ---------- */
  const SH = ['Circle', 'Triangle', 'Square', 'Rectangle', 'Pentagon', 'Hexagon'];
  const SIDES = { Triangle: 3, Square: 4, Rectangle: 4, Pentagon: 5, Hexagon: 6, Circle: 0 };
  const shape = [
    (lvl) => { const s = pk(lvl >= 3 ? Object.keys(SIDES) : ['Triangle', 'Square', 'Rectangle', 'Circle']);
      return { q: `How many straight sides does a ${s.toLowerCase()} have?`, o: nums(SIDES[s], 2, 0), why: `A ${s.toLowerCase()} has ${SIDES[s]} straight sides.` }; },
    fact([['Which shape has no corners?', 'Circle', ['Square', 'Triangle', 'Rectangle'], 'A circle is round all the way, with no corners.'],
      ['A naira note is shaped like a…', 'Rectangle', ['Circle', 'Triangle', 'Star'], 'It has 4 sides: 2 long and 2 short.'],
      ['Which shape has 3 sides?', 'Triangle', ['Square', 'Circle', 'Hexagon'], 'Tri means three.']]),
    (lvl) => { if (lvl < 3) return null; return fact([['A football is shaped like a…', 'Sphere', ['Cube', 'Cone', 'Cylinder'], 'A sphere is round in every direction, like a ball.'],
      ['A tin of tomato paste is shaped like a…', 'Cylinder', ['Cube', 'Cone', 'Sphere'], 'A cylinder has two round ends and a curved side.'],
      ['A dice is shaped like a…', 'Cube', ['Sphere', 'Cone', 'Cylinder'], 'A cube has 6 square faces.'],
      ['A honeycomb cell has 6 sides. It is a…', 'Hexagon', ['Pentagon', 'Square', 'Triangle'], 'Hexa means six.']])(); },
    (lvl) => { const a = ri(1, lvl >= 3 ? 5 : 2), b = ri(1, lvl >= 3 ? 4 : 2);
      return { q: `How many sides do ${a} triangle${a > 1 ? 's' : ''} and ${b} square${b > 1 ? 's' : ''} have altogether?`, o: nums(3 * a + 4 * b, 3, 1), why: `${a} × 3 = ${3 * a} and ${b} × 4 = ${4 * b}. Total ${3 * a + 4 * b}.` }; },
    (lvl) => { if (lvl < 3) return null; const s = ri(2, 9);
      return { q: `A square garden has sides of ${s} metres. How far is it all the way around?`, o: [`${4 * s} metres`, `${s} metres`, `${2 * s} metres`, `${s * s} metres`].filter((x, k, a) => a.indexOf(x) === k), why: `A square has 4 equal sides: 4 × ${s} = ${4 * s} metres.` }; },
  ];

  /* ---------- Naira ---------- */
  const naira = [
    (lvl) => { const pool = lvl >= 3 ? [50, 100, 200, 500, 1000] : [10, 20, 50, 100]; const ns = Array.from({ length: lvl >= 3 ? ri(3, 4) : ri(2, 3) }, () => pk(pool)); const t = ns.reduce((a, b) => a + b, 0);
      return { q: `You have ${ns.map(money).join(' + ')}. How much money is that altogether?`, o: moneyOpts(t, lvl >= 3 ? 50 : 10), why: `${ns.map(money).join(' + ')} = ${money(t)}.` }; },
    (lvl) => { const note = lvl >= 3 ? pk([500, 1000]) : pk([100, 200]); const step = lvl >= 3 ? 50 : 10; const c = ri(1, note / step - 1) * step;
      return { q: `A pencil costs ${money(c)}. You pay with a ${money(note)} note. How much change?`, o: moneyOpts(note - c, step), why: `${money(note)} − ${money(c)} = ${money(note - c)}.` }; },
    (lvl) => { const n = lvl >= 3 ? pk([50, 100, 200]) : pk([10, 20, 50]); const k = ri(2, lvl >= 3 ? 10 : 5);
      return { q: `How many ${money(n)} notes make ${money(n * k)}?`, o: nums(k, 2, 1), why: `${k} × ${money(n)} = ${money(n * k)}.` }; },
    (lvl) => { const opts = mix([[2, 100], [1, 500], [3, 200], [4, 50], [1, 1000], [5, 20], [6, 100]]).slice(0, 4).filter((x, i, a) => a.findIndex((y) => y[0] * y[1] === x[0] * x[1]) === i);
      if (opts.length < 3) return null; const best = opts.slice().sort((a, b) => b[0] * b[1] - a[0] * a[1])[0];
      const txt = (x) => `${x[0]} × ${money(x[1])} note${x[0] > 1 ? 's' : ''}`;
      return { q: 'Which is the MOST money?', o: [txt(best), ...opts.filter((x) => x !== best).map(txt)], why: `${txt(best)} = ${money(best[0] * best[1])}, more than the others.` }; },
    (lvl) => { const p = lvl >= 3 ? pk([30, 40, 50, 70]) : pk([20, 50]); const k = ri(2, 8); const extra = lvl >= 3 ? ri(0, p - 10) : 0; const m = p * k + extra;
      return { q: `Puff-puff costs ${money(p)} each. You have ${money(m)}. What is the MOST puff-puff you can buy?`, o: nums(k, 2, 1), why: `${k} × ${money(p)} = ${money(p * k)}${extra ? `, with ${money(extra)} left over` : ''}.` }; },
  ];

  const GEN = { abc, num, col, ani, food, body, greet, shape, naira };
  function make(topicId, lvl, count) {
    const gens = GEN[topicId] || []; const out = []; const seen = new Set(); let g = 0;
    while (out.length < count && g++ < 400) {
      const q = pk(gens)(lvl); if (!q || seen.has(q.q)) continue;
      const opts = [...new Set(q.o.map(String))]; if (opts.length < 3) continue;
      seen.add(q.q); out.push({ ...q, o: opts.slice(0, 4) });
    }
    return out;
  }
  return { make };
})();
