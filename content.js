/* ------------------------------------------------------------------
   EDIT THIS FILE to personalise the website. Nothing else needs to change.
   Photos: put image files in the /images folder and reference them below.
   Any missing photo shows a soft placeholder, so the site always looks finished.
------------------------------------------------------------------- */
window.SITE = {
  name: 'Vishakha',
  from: 'Harsh',
  tabTitle: 'Happy Birthday, Vishakha ♡',

  // The sealed envelope she opens first.
  intro: {
    for: 'For Vishakha',
    hint: 'Tap the seal to open',
    cardTop: 'Happy Birthday',
    cardBottom: 'with all my love',
  },

  hero: {
    eyebrow: 'Happy Birthday',
    tagline: 'A little corner of the internet, made only for you.',
    date: 'Turning 22 · 27 August',
    // Monogram shown in the arch (no photos needed)
    monogram: { a: 'V', b: 'H', line: '05 · 08 · 2026', sub: 'since day one' },
  },

  // Her birthday (YYYY-MM-DD). Used for the age and days-alive facts.
  birthday: '2004-08-27',
  // Live counter of how long you have been together. Format: 'YYYY-MM-DD'.
  // Leave it empty ('') to hide this section.
  together: {
    since: '2026-08-05',
    eyebrow: 'Together for',
    title: 'Every second with you counts',
  },

  marquee: { words: ['Happy Birthday', 'Vishakha', 'Made for you', 'Harsh ♡ Vishakha', 'Since 05.08.2026'] },
  // Songs in the /songs folder. Edit titles, reorder, or remove lines freely.
  music: {
    folder: 'songs/',
    tracks: [
      { file: 'Dilruba-Dilnasheen-SnapYT.App.mp3', title: 'Dilruba Dilnasheen' },
      { file: 'Thodi-Si-Daaru-SnapYT.App.mp3', title: 'Thodi Si Daaru' },
      { file: 'Ed-Sheeran-SnapYT.App.mp3', title: 'Ed Sheeran' },
      { file: 'Mera-Yaar-Lyric-SnapYT.App.mp3', title: 'Mera Yaar' },
      { file: 'Dildara-Stand-SnapYT.App.mp3', title: 'Dildara (Stand By Me)' },
      { file: 'Ve-Haaniyaan-SnapYT.App.mp3', title: 'Ve Haaniyaan' },
      { file: 'Nazm-Nazm-SnapYT.App.mp3', title: 'Nazm Nazm' },
      { file: 'Ishq-Bulaava-Full-SnapYT.App.mp3', title: 'Ishq Bulaava' },
      { file: 'Tum-Se-Hi-SnapYT.App.mp3', title: 'Tum Se Hi' },
    ],
  },
  letter: {
    title: 'A letter for you',
    paragraphs: [
      'Dear Vishakha,',
      'Some people walk into your life and quietly make everything softer, brighter and a little more magical. You did that for me.',
      'Thank you for the laughter, for the patience, and for being exactly who you are. Every ordinary day feels special because you are in it.',
      'I hope this year brings you everything you deserve: happiness, love, beautiful surprises and endless reasons to smile.',
    ],
    signoff: 'With all my love,',
    signature: 'Harsh',
  },

  // The story of you two. Replace the placeholder text with your real moments.
  story: {
    title: 'Our story',
    subtitle: 'A few of my favourite chapters.',
    items: [
      { big: '05', small: 'Aug 2026', date: 'Day one', title: 'Where it all started', text: 'The day our story began. I did not know it then, but my life was about to get so much brighter.', note: 'day one' },
      { big: '∞', small: 'Since then', date: 'Little by little', title: 'Becoming us', text: 'Every day since has felt like a small gift. Some moments become memories. Some people become everything.', note: 'us' },
      { big: '♥', small: 'Today', date: 'Your birthday', title: 'And here we are', text: 'We met 22 days before you turned 22. I get to celebrate you today, and this is only the beginning of us.', note: 'just the beginning' },
    ],
  },
  // Flip cards. Tap a card to read the back. Edit these with your real details.
  us: {
    title: 'Us, in little things',
    subtitle: 'Tap a card.',
    cards: [
      { icon: '✦', front: 'The day we began', back: '5 August 2026. The best date in my calendar.' },
      { icon: '☺', front: 'Your smile', back: 'It is my favourite thing to look at, and my favourite thing to cause.' },
      { icon: '♪', front: 'Our song', back: 'Add the song that is yours. Every time it plays, I think of you.' },
      { icon: '☾', front: 'Late-night talks', back: 'The ones where time disappears and I never want them to end.' },
      { icon: '✿', front: 'Your kindness', back: 'You care so gently about people. It is why I fell for you.' },
      { icon: '♡', front: 'What I wish for', back: 'More days, more laughs, more of us.' },
    ],
  },
  // A tiny quiz. Every answer is sweet, so she cannot lose. 'right' is the index of the best answer.
  quiz: {
    eyebrow: 'Just for fun',
    title: 'How well do you know us?',
    subtitle: 'Three little questions.',
    questions: [
      { q: 'When did our story begin?', options: ['5 July 2026', '5 August 2026', '5 September 2026'], right: 1, yes: 'Yes. 5 August 2026. I will never forget it.', no: 'Close, but it was 5 August 2026. I count that day as my favourite.' },
      { q: 'What do I love most about you?', options: ['Your smile', 'Your laugh', 'Your heart', 'Everything'], right: 3, yes: 'Everything. Every single bit of you.', no: 'That is on the list, but the real answer is everything.' },
      { q: 'How much do I care about you?', options: ['A lot', 'So much', 'More than words', 'To the moon and back'], right: 2, yes: 'More than words can say.', no: 'Sweet guess, but it is more than words can say.' },
    ],
    done: 'You passed with all my love.',
  },
  // Birthday vouchers she can redeem (remembered on her device). Make them real promises!
  vouchers: {
    eyebrow: 'Birthday gifts',
    title: 'Vouchers, just for you',
    subtitle: 'Tap to redeem. Each one is a promise.',
    items: [
      { icon: '🎬', title: 'A movie night', text: 'You pick the film, I bring the snacks.' },
      { icon: '🤗', title: 'Unlimited hugs', text: 'Valid anytime, anywhere, no expiry.' },
      { icon: '🍰', title: 'A dessert date', text: 'Your favourite sweet, my treat.' },
      { icon: '🌅', title: 'A sunset walk', text: 'Just us, and a long talk.' },
      { icon: '🎶', title: 'A song for you', text: 'Your choice. I will even sing badly.' },
      { icon: '✨', title: 'One wish granted', text: 'Ask me for anything. I will try.' },
    ],
  },
  someday: {
    title: 'Our someday list',
    subtitle: 'Things I want to do with you. Tick them off as we go.',
    items: ['Watch the sunrise together', 'Take a trip somewhere new', 'Cook a whole meal together', 'Dance in the rain', 'Write down our favourite memories', 'Celebrate many more birthdays'],
  },
  // Two hidden-surprise toys: hold the heart to charge it, scratch the card to reveal.
  secrets: {
    eyebrow: 'Little secrets',
    title: 'Two small surprises',
    meter: { title: 'Charge my heart', hint: 'Press and hold the heart', done: 'Fully charged', doneText: 'That is exactly how full my heart is when I think of you.' },
    scratch: { title: 'Scratch to reveal', hint: 'Use your finger or mouse', message: ['I love you', 'more than yesterday,', 'less than tomorrow.'] },
  },
  // Little sealed notes she can open whenever she needs them.
  openWhen: {
    eyebrow: 'Open when',
    title: 'Little letters for every kind of day',
    subtitle: 'Tap an envelope.',
    items: [
      { label: 'you miss me', text: ['Close your eyes for a second. I am right there with you, always.', 'Distance is just a number. My heart has never once left yours.'] },
      { label: 'you need a smile', text: ['Remember the way you laugh when you think nobody is watching?', 'That is my favourite sound in the whole world. Go smile at the mirror, beautiful.'] },
      { label: 'you doubt yourself', text: ['You are far stronger, kinder and more wonderful than you believe.', 'I have seen it every single day. Believe me, even when you cannot believe yourself.'] },
      { label: 'you cannot sleep', text: ['Take a slow breath. Whatever is on your mind will still be there tomorrow, and so will I.', 'Goodnight, my love. Sweet dreams.'] },
    ],
    signature: '— Harsh',
  },

  reasons: {
    title: 'Reasons I love you',
    subtitle: 'Tap the heart. There is always one more.',
    list: [
      'You make ordinary days feel magical.',
      'Your smile fixes my worst days.',
      'You are kind in ways that most people never notice.',
      'You laugh with your whole heart.',
      'You believe in me even when I forget to.',
      'Home feels like wherever you are.',
      'You make me want to be a better person.',
      'Your hugs are my favourite place.',
      'You turn small moments into memories.',
      'Because it is you. It will always be you.',
    ],
  },

  wish: {
    title: 'Make a wish',
    subtitle: 'Close your eyes, think of something wonderful, then blow out the candles.',
    afterTitle: 'May every wish come true',
    afterText: 'Whatever you wished for, I hope the year ahead gives it to you. And if I can help, I will.',
  },

  closing: {
    title: 'Happy Birthday, Vishakha',
    lines: [
      'You are my favourite person, my happiest memory and my favourite adventure.',
      'I hope your life is always filled with love, laughter and endless magical moments.',
      'I love you. ❤️',
    ],
    signature: 'Harsh',
    // Optional: a button that lets her reply. Example for WhatsApp:
    // href: 'https://wa.me/91XXXXXXXXXX?text=I%20loved%20it%20%E2%9D%A4%EF%B8%8F'
    reply: { label: 'Send me a hug', href: '' }, // leave href empty to hide the button
  },
}
