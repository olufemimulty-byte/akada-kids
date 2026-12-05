// Akada Kids: all learning content lives here.
// Local words: yo = Yoruba, ig = Igbo, ha = Hausa. Missing = not shown (we don't guess).
const LANGS = { yo: 'Yoruba', ig: 'Igbo', ha: 'Hausa' };

const TOPICS = [
  {
    id: 'abc', title: 'ABC', emoji: '🔤', color: '#ff7a45',
    acts: ['learn', 'quiz', 'trace', 'memory', 'challenge'],
    items: [
      { letter: 'A', en: 'Akara', e: '🧆' }, { letter: 'B', en: 'Bus', e: '🚌' },
      { letter: 'C', en: 'Cow', e: '🐄' }, { letter: 'D', en: 'Drum', e: '🥁' },
      { letter: 'E', en: 'Elephant', e: '🐘' }, { letter: 'F', en: 'Fish', e: '🐟' },
      { letter: 'G', en: 'Goat', e: '🐐' }, { letter: 'H', en: 'Hen', e: '🐔' },
      { letter: 'I', en: 'Ice cream', e: '🍦' }, { letter: 'J', en: 'Jollof', e: '🍛' },
      { letter: 'K', en: 'Kite', e: '🪁' }, { letter: 'L', en: 'Lion', e: '🦁' },
      { letter: 'M', en: 'Mango', e: '🥭' }, { letter: 'N', en: 'Nose', e: '👃' },
      { letter: 'O', en: 'Orange', e: '🍊' }, { letter: 'P', en: 'Puff-puff', e: '🍩' },
      { letter: 'Q', en: 'Queen', e: '👑' }, { letter: 'R', en: 'Rain', e: '🌧️' },
      { letter: 'S', en: 'Suya', e: '🍢' }, { letter: 'T', en: 'Tortoise', e: '🐢' },
      { letter: 'U', en: 'Umbrella', e: '☂️' }, { letter: 'V', en: 'Van', e: '🚐' },
      { letter: 'W', en: 'Water', e: '💧' }, { letter: 'X', en: 'X-ray', e: '🩻' },
      { letter: 'Y', en: 'Yam', e: '🍠' }, { letter: 'Z', en: 'Zebra', e: '🦓' },
    ],
  },
  {
    id: 'num', title: '123', emoji: '🔢', color: '#3b82f6',
    acts: ['learn', 'count', 'quiz', 'memory', 'challenge'],
    items: [
      { n: 1, en: 'One', yo: 'Ọ̀kan', ig: 'Otu', ha: 'Ɗaya', e: '🥭' },
      { n: 2, en: 'Two', yo: 'Èjì', ig: 'Abụọ', ha: 'Biyu', e: '🍊' },
      { n: 3, en: 'Three', yo: 'Ẹ̀ta', ig: 'Atọ', ha: 'Uku', e: '🐐' },
      { n: 4, en: 'Four', yo: 'Ẹ̀rin', ig: 'Anọ', ha: 'Huɗu', e: '🐔' },
      { n: 5, en: 'Five', yo: 'Àrún', ig: 'Ise', ha: 'Biyar', e: '🍌' },
      { n: 6, en: 'Six', yo: 'Ẹ̀fà', ig: 'Isii', ha: 'Shida', e: '⚽' },
      { n: 7, en: 'Seven', yo: 'Èje', ig: 'Asaa', ha: 'Bakwai', e: '⭐' },
      { n: 8, en: 'Eight', yo: 'Ẹ̀jọ', ig: 'Asatọ', ha: 'Takwas', e: '🐟' },
      { n: 9, en: 'Nine', yo: 'Ẹ̀sán', ig: 'Itoolu', ha: 'Tara', e: '🍩' },
      { n: 10, en: 'Ten', yo: 'Ẹ̀wá', ig: 'Iri', ha: 'Goma', e: '🥁' },
    ],
  },
  {
    id: 'col', title: 'Colours', emoji: '🎨', color: '#a855f7',
    acts: ['learn', 'quiz', 'memory', 'challenge'],
    items: [
      { en: 'Red', hex: '#e53935', yo: 'Pupa', ig: 'Uhie', ha: 'Ja', fact: 'Red like fresh tomatoes and pepper!' },
      { en: 'Green', hex: '#0e9f6e', yo: 'Àwọ̀ ewé', ig: 'Akwụkwọ ndụ', ha: 'Kore', fact: 'Green like the Nigerian flag and fresh leaves.' },
      { en: 'White', hex: '#ffffff', yo: 'Funfun', ig: 'Ọcha', ha: 'Fari', fact: 'White like the middle of our flag, and like rice.' },
      { en: 'Blue', hex: '#2563eb', yo: 'Àwọ̀ aró', ig: 'Anụnụ anụnụ', ha: 'Shuɗi', fact: 'Blue like the sky, and like adire cloth dyed with indigo.' },
      { en: 'Yellow', hex: '#facc15', ig: 'Odo', ha: 'Rawaya', fact: 'Yellow like a Lagos danfo bus!' },
      { en: 'Black', hex: '#1f2937', yo: 'Dúdú', ig: 'Oji', ha: 'Baƙi', fact: 'Black like the night sky.' },
      { en: 'Orange', hex: '#fb923c', fact: 'Orange like ripe pawpaw inside.' },
      { en: 'Purple', hex: '#9333ea', fact: 'Purple like garden eggs... almost!' },
      { en: 'Pink', hex: '#f472b6', fact: 'Pink like a pretty flower.' },
      { en: 'Brown', hex: '#92400e', fact: 'Brown like garri and chocolate.' },
    ],
  },
  {
    id: 'ani', title: 'Animals', emoji: '🦁', color: '#f59e0b',
    acts: ['learn', 'quiz', 'memory', 'challenge'],
    items: [
      { en: 'Cat', e: '🐈', yo: 'Ológbò', ig: 'Nwamba', ha: 'Mage', fact: 'Cats say meow and love to nap in the sun.' },
      { en: 'Dog', e: '🐕', yo: 'Ajá', ig: 'Nkịta', ha: 'Kare', fact: 'Dogs say woof! They guard the compound.' },
      { en: 'Goat', e: '🐐', yo: 'Ewúrẹ́', ig: 'Ewu', ha: 'Akuya', fact: 'Goats say meeh! Many families keep goats.' },
      { en: 'Chicken', e: '🐔', yo: 'Adìẹ', ig: 'Ọkụkọ', ha: 'Kaza', fact: 'The cock crows kokorokoo in the morning.' },
      { en: 'Cow', e: '🐄', yo: 'Màálù', ig: 'Ehi', ha: 'Saniya', fact: 'Cows give us milk for fura da nono.' },
      { en: 'Fish', e: '🐟', yo: 'Ẹja', ig: 'Azụ', ha: 'Kifi', fact: 'Fish swim in rivers like the Niger and the Benue.' },
      { en: 'Lion', e: '🦁', yo: 'Kìnìún', ig: 'Ọdụm', ha: 'Zaki', fact: 'The lion is called the king of the bush. Roar!' },
      { en: 'Elephant', e: '🐘', yo: 'Erin', ig: 'Enyi', ha: 'Giwa', fact: 'Elephants are very big and never forget.' },
      { en: 'Tortoise', e: '🐢', yo: 'Ìjàpá', ig: 'Mbe', ha: 'Kunkuru', fact: 'In our stories, the tortoise is very clever!' },
      { en: 'Snake', e: '🐍', yo: 'Ejò', ig: 'Agwọ', ha: 'Maciji', fact: 'Snakes have no legs. They slide. Sssss!' },
      { en: 'Bird', e: '🐦', yo: 'Ẹyẹ', ig: 'Nnụnụ', ha: 'Tsuntsu', fact: 'Birds sing in the trees every morning.' },
      { en: 'Horse', e: '🐎', yo: 'Ẹṣin', ig: 'Ịnyịnya', ha: 'Doki', fact: 'Horses ride proudly at the Durbar festival.' },
    ],
  },
  {
    id: 'food', title: 'Naija Food', emoji: '🍛', color: '#ef4444',
    acts: ['learn', 'quiz', 'memory', 'challenge'],
    items: [
      { en: 'Jollof rice', e: '🍛', fact: 'Jollof rice is the star of every Naija party!' },
      { en: 'Akara', e: '🧆', yo: 'Àkàrà', ig: 'Akara', ha: 'Kosai', fact: 'Akara is made from beans and fried until golden.' },
      { en: 'Puff-puff', e: '🍩', fact: 'Puff-puff is soft, round and sweet.' },
      { en: 'Suya', e: '🍢', fact: 'Suya is spicy grilled meat on a stick.' },
      { en: 'Yam', e: '🍠', yo: 'Iṣu', ig: 'Ji', ha: 'Doya', fact: 'We celebrate yam at the New Yam Festival.' },
      { en: 'Beans', e: '🫘', yo: 'Ẹ̀wà', ig: 'Agwa', ha: 'Wake', fact: 'Beans make you strong. Moi moi and akara come from beans!' },
      { en: 'Rice', e: '🍚', yo: 'Ìrẹsì', ig: 'Osikapa', ha: 'Shinkafa', fact: 'Rice can be white, fried or jollof.' },
      { en: 'Egg', e: '🥚', yo: 'Ẹyin', ig: 'Akwa', ha: 'Ƙwai', fact: 'Hens lay eggs. Boiled egg in jollof is the best!' },
      { en: 'Orange', e: '🍊', yo: 'Ọsàn', ig: 'Oroma', ha: 'Lemu', fact: 'Oranges are juicy and full of vitamin C.' },
      { en: 'Bread', e: '🍞', yo: 'Búrẹ́dì', ha: 'Burodi', fact: 'Soft bread with tea is a sweet breakfast.' },
      { en: 'Water', e: '💧', yo: 'Omi', ig: 'Mmiri', ha: 'Ruwa', fact: 'Drink water every day to stay healthy.' },
      { en: 'Meat', e: '🍖', yo: 'Ẹran', ig: 'Anụ', ha: 'Nama', fact: 'Meat makes stew and soup extra tasty.' },
    ],
  },
  {
    id: 'body', title: 'My Body', emoji: '🧒🏾', color: '#ec4899',
    acts: ['learn', 'quiz', 'memory', 'challenge'],
    items: [
      { en: 'Head', e: '🙆🏾', yo: 'Orí', ig: 'Isi', ha: 'Kai', fact: 'Touch your head!' },
      { en: 'Eye', e: '👁️', yo: 'Ojú', ig: 'Anya', ha: 'Ido', fact: 'We see with our eyes. Blink blink!' },
      { en: 'Ear', e: '👂🏾', yo: 'Etí', ig: 'Ntị', ha: 'Kunne', fact: 'We hear with our ears. Listen!' },
      { en: 'Nose', e: '👃🏾', yo: 'Imú', ig: 'Imi', ha: 'Hanci', fact: 'We smell yummy jollof with our nose.' },
      { en: 'Mouth', e: '👄', yo: 'Ẹnu', ig: 'Ọnụ', ha: 'Baki', fact: 'We eat and talk with our mouth.' },
      { en: 'Tooth', e: '🦷', yo: 'Eyín', ig: 'Eze', ha: 'Haƙori', fact: 'Brush your teeth morning and night!' },
      { en: 'Hand', e: '✋🏾', yo: 'Ọwọ́', ig: 'Aka', ha: 'Hannu', fact: 'Wash your hands before you eat.' },
      { en: 'Leg', e: '🦵🏾', yo: 'Ẹsẹ̀', ig: 'Ụkwụ', ha: 'Ƙafa', fact: 'We walk, run and dance with our legs!' },
    ],
  },
  {
    id: 'greet', title: 'Greetings', emoji: '👋🏾', color: '#14b8a6',
    acts: ['learn', 'quiz', 'challenge'],
    items: [
      { en: 'Good morning', e: '🌅', when: 'When you wake up in the morning', yo: 'Ẹ káàárọ̀', ig: 'Ụtụtụ ọma', ha: 'Ina kwana', fact: 'In many homes, children kneel or bow to greet elders in the morning.' },
      { en: 'Good night', e: '🌙', when: 'When it is time to sleep', yo: 'Ó dàárọ̀', ig: 'Ka chi foo', ha: 'Sai da safe' },
      { en: 'Hello', e: '👋🏾', when: 'When you meet a friend', yo: 'Báwo ni', ig: 'Kedu', ha: 'Sannu' },
      { en: 'Thank you', e: '🙏🏾', when: 'When someone gives you something', yo: 'Ẹ ṣé', ig: 'Daalụ', ha: 'Na gode' },
      { en: 'Please', e: '🥺', when: 'When you ask for something', yo: 'Jọ̀ọ́', ig: 'Biko', ha: 'Don Allah' },
      { en: 'Welcome', e: '🏠', when: 'When a visitor comes to your house', yo: 'Ẹ káàbọ̀', ig: 'Nnọọ', ha: 'Barka da zuwa' },
      { en: 'Goodbye', e: '🚶🏾', when: 'When someone is leaving', yo: 'Ó dàbọ̀', ig: 'Ka ọ dị', ha: 'Sai an jima' },
      { en: 'Sorry', e: '🤗', when: 'When you hurt someone by mistake', yo: 'Má bínú', ig: 'Ndo', ha: 'Yi haƙuri' },
    ],
  },
  {
    id: 'shape', title: 'Shapes', emoji: '🔺', color: '#6366f1',
    acts: ['learn', 'quiz', 'memory', 'challenge'],
    items: [
      { en: 'Circle', shape: 'circle', fact: 'A circle is round like a puff-puff.' },
      { en: 'Square', shape: 'square', fact: 'A square has 4 sides, all the same.' },
      { en: 'Triangle', shape: 'triangle', fact: 'A triangle has 3 sides, like a slice of pizza.' },
      { en: 'Rectangle', shape: 'rectangle', fact: 'A rectangle is like a door or a naira note.' },
      { en: 'Star', shape: 'star', fact: 'A star has 5 points. You are a star!' },
      { en: 'Heart', shape: 'heart', fact: 'A heart means love.' },
      { en: 'Oval', shape: 'oval', fact: 'An oval is like an egg.' },
      { en: 'Diamond', shape: 'diamond', fact: 'A diamond looks like a kite in the sky.' },
    ],
  },
  {
    id: 'naira', title: 'Naira Market', emoji: '💵', color: '#0e9f6e',
    acts: ['notecards', 'notes', 'who', 'market', 'challenge'],
    items: [],
  },
  {
    id: 'story', title: 'Story Time', emoji: '📖', color: '#8b5cf6',
    acts: ['story'],
    items: [],
  },
];

// Naira notes. The drawn cards are "play notes": simple colours, not copies of real banknote designs.
// "who" is the person (or people) pictured on the real note. Parents can add photos of real notes (stored on the phone only).
const NOTES = [
  { v: 5, c: '#a855f7', words: 'Five naira', who: 'Abubakar Tafawa Balewa', heads: 1, fact: 'Nigeria’s first Prime Minister, when Nigeria became independent in 1960.' },
  { v: 10, c: '#f97316', words: 'Ten naira', who: 'Alvan Ikoku', heads: 1, fact: 'A great teacher who worked hard so that more Nigerian children could go to school.' },
  { v: 20, c: '#16a34a', words: 'Twenty naira', who: 'Murtala Muhammed', heads: 1, fact: 'A former Head of State of Nigeria. Lagos airport is named after him.' },
  { v: 50, c: '#0ea5e9', words: 'Fifty naira', who: 'Four Nigerians', heads: 4, fact: 'The four people stand for Nigerians from different parts of the country, living together as one.' },
  { v: 100, c: '#7c3aed', words: 'One hundred naira', who: 'Obafemi Awolowo', heads: 1, fact: 'First Premier of the old Western Region. He started free primary education there.' },
  { v: 200, c: '#0d9488', words: 'Two hundred naira', who: 'Ahmadu Bello', heads: 1, fact: 'The Sardauna of Sokoto, first Premier of the old Northern Region.' },
  { v: 500, c: '#2563eb', words: 'Five hundred naira', who: 'Nnamdi Azikiwe', heads: 1, fact: 'Nigeria’s first President. People lovingly called him “Zik”.' },
  { v: 1000, c: '#a16207', words: 'One thousand naira', who: 'Aliyu Mai-Bornu and Clement Isong', heads: 2, fact: 'The first two Nigerians to lead the Central Bank of Nigeria, the bank that makes our money.' },
];

const MARKET = [
  { en: 'Puff-puff', e: '🍩', p: [20, 50, 100] }, { en: 'Banana', e: '🍌', p: [50, 100, 150] },
  { en: 'Orange', e: '🍊', p: [50, 100, 200] }, { en: 'Akara', e: '🧆', p: [30, 50, 100] },
  { en: 'Sweet', e: '🍬', p: [10, 20, 30] }, { en: 'Bread', e: '🍞', p: [500, 700, 1200] },
  { en: 'Egg', e: '🥚', p: [100, 150, 250] }, { en: 'Tomatoes', e: '🍅', p: [200, 300, 500] },
  { en: 'Pencil', e: '✏️', p: [50, 100, 200] }, { en: 'Football', e: '⚽', p: [1000, 1500, 2500] },
  { en: 'Mango', e: '🥭', p: [100, 200, 300] }, { en: 'Juice', e: '🧃', p: [200, 400, 600] },
];

// Stories live in stories.js

const STICKERS = ['🦁', '🐘', '🦒', '🦓', '🐢', '🐐', '🐔', '🥁', '🪘', '⚽', '🚌', '🌍', '🥭', '🍍', '🌴', '🦜', '🦋', '🌈', '⭐', '👑', '🎈', '🏆', '🎨', '🚀'];

const AVATARS = ['🦁', '🐢', '🐘', '🦒', '🐒', '🦜', '🐆', '🦓'];

const CHEERS = ['Well done!', 'Correct!', 'You try well!', 'Brilliant!', 'Oya, you got it!', 'Super star!', 'Excellent!', 'Ehen! That is it!'];
const TRYAGAIN = ['Try again!', 'Almost! Try again.', 'Not that one. Try again!'];
