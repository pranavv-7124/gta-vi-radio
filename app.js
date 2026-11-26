const rockstar = 'https://www.rockstargames.com';
const site = rockstar + '/VI';
const media = site + '/_next/static/media/';
const trailers = [
  ['Launch Trailer', 'launch-trailer', '76orsa95', 'launch-trailer-mobile.11.007xolt5y2.jpg'],
  ['An Extended Look', 'an-extended-look', 'rk721912', 'an-extended-look-mobile.0f0-3vo3w9u26.jpg'],
  ['Out Now', 'out-now', '55kss26g', 'pre-load.0zuzm7cd1f3h1.jpg'],
  ['Trailer 2', 'trailer-2', 'cpys7u21', 'trailer-2.0l.7aqib91fz6.jpg'],
  ['Trailer 1', 'trailer-1', 'rkoCtr1r', 'trailer-1.06b6paykx247w.jpg'],
];

const make = (tag, value) => {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  return element;
};

function tile({ label, title, image, href, action }) {
  const element = make(href ? 'a' : 'button');
  element.className = 'tile reveal';
  if (href) element.href = href;
  else element.addEventListener('click', action);
  if (image) {
    const img = make('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = media + image;
    img.addEventListener('error', () => img.remove(), { once: true });
    element.append(img);
  }
  const text = make('span');
  text.append(make('small', label), make('strong', title));
  element.append(text);
  return element;
}

const navigation = document.querySelector('#navigation');
const youtube = ['rz1B4B2yBZY','tJbzMqJGH4k','_yl5ELcmugI','VQRLujxTm3c','QdBZY2fkU-0'];
trailers.forEach(([title, slug,, image],index) => {
  const card = tile({label:'▶ FULL FILM ON YOUTUBE', title, image, href:'https://www.youtube.com/watch?v='+youtube[index]});
  card.target='_blank'; card.rel='noopener';
  if(index === 0) card.classList.add('feature');
  const film = document.createElement('video');
  film.className='preview-film'; film.muted=true; film.loop=true; film.playsInline=true;
  film.preload='metadata'; film.src='media/'+slug.replaceAll('-','_')+'.mp4';
  card.prepend(film);
  document.querySelector('.trailer-grid').append(card);
});

[
  ['#explore', [
    ['MUSIC', 'In-Game Radio, Soundtrack, and Score', trailers[1][3], site + '/music'],
    ['SCREENSHOTS', 'The Launch Gallery', trailers[3][3], site + '/launch-gallery'],
    ['DOWNLOADS', 'Media & Artwork', 'poster_full.0az_iud2g3y4j.jpg', site + '/media'],
    ['PEOPLE & PLACES', 'Only in Leonida', trailers[4][3], '#cast'],
    ['MEMBERSHIP', 'GTA+', trailers[2][3], site + '/gta-plus'],
  ]],
].forEach(([selector, items]) => {
  const group = document.querySelector(selector);
  items.forEach(([label, title, image, href]) => group.append(tile({ label, title, image, href })));
});

[
  ['Grand Theft Auto VI: The Album (Deluxe Edition)', 'November 23, 2026', '178ok8411a55o5'],
  ['Grand Theft Auto VI Now Available', 'November 19, 2026', '39akk424a9oo53'],
  ['Pre-Load Grand Theft Auto VI Now', 'November 10, 2026', '89834o94713o21'],
].forEach(([title, date, id]) => {
  const link = make('a', title);
  link.href = rockstar + '/newswire/article/' + id;
  link.append(make('time', date));
  document.querySelector('.news-grid').append(link);
});

document.querySelector('#menu-button').addEventListener('click', () => navigation.showModal());
navigation.querySelector('nav').addEventListener('click', (event) => {
  if (event.target.closest('a')) navigation.close();
});
[navigation].forEach((dialog) => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

const sequence = document.querySelector('.sequence');
const letters = document.querySelector('#letters');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let queued = false;
function drawIntro() {
  queued = false;
  if (reducedMotion.matches) return;
  const travel = Math.max(1, sequence.offsetHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, -sequence.getBoundingClientRect().top / travel));
  const scale = Math.exp(5.1 * progress);
  letters.setAttribute('transform', 'translate(463 357) scale(' + scale + ') translate(-463 -357)');
  sequence.style.setProperty('--zoom', 1.08 - .08 * progress);
  sequence.style.setProperty('--opening', Math.max(0, 1 - progress * 5));
  sequence.style.setProperty('--arrival', Math.max(0, (progress - .54) / .46));
  document.querySelector('.iris').style.opacity = Math.min(1, (1-progress)*6);
}
function scheduleIntro() {
  if (!queued) { queued = true; requestAnimationFrame(drawIntro); }
}
addEventListener('scroll', scheduleIntro, { passive: true });
addEventListener('resize', scheduleIntro);
reducedMotion.addEventListener('change', scheduleIntro);
drawIntro();

let audio;
document.addEventListener('click', event => {
  
  const control = event.target.closest('button,a,summary');
  if (!control) return;
  if (!reducedMotion.matches && event.detail) {
    const pulse = make('i');
    pulse.className = 'pulse';
    pulse.style.left = event.clientX + 'px';
    pulse.style.top = event.clientY + 'px';
    (document.querySelector('dialog[open]') || document.body).append(pulse);
    setTimeout(() => pulse.remove(), 360);
  }
  if (audio && audio.state === 'running') {
    const back = control.matches('.close,[aria-label="Previous image"]');
    const start = audio.currentTime;
    for (const [delay, frequency, peak] of [[0, back ? 580 : 390, .055], [.035, back ? 310 : 780, .036]]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const t = start + delay;
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(frequency, t);
      tone.frequency.exponentialRampToValueAtTime(frequency * .8, t + .065);
      gain.gain.setValueAtTime(.001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + .004);
      gain.gain.exponentialRampToValueAtTime(.001, t + .07);
      tone.connect(gain).connect(audio.destination);
      tone.start(t); tone.stop(t + .075);
    }
  }
});

const characterChapters = [...document.querySelectorAll('.lead')];
let chapterFrame = 0;
function updateChapters() {
  chapterFrame = 0;
  const distance = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  document.documentElement.style.setProperty('--read', (100 * scrollY / distance) + '%');
  for (const chapter of characterChapters) {
    const rect = chapter.getBoundingClientRect();
    const offset = reducedMotion.matches ? 0 : Math.max(-25, Math.min(25, (innerHeight / 2 - rect.top - rect.height / 2) * .09));
    chapter.style.setProperty('--drift', offset + 'px');
  }
}
function requestChapterUpdate() {
  if (!chapterFrame) chapterFrame = requestAnimationFrame(updateChapters);
}
addEventListener('scroll', requestChapterUpdate, {passive:true});
addEventListener('resize', requestChapterUpdate);
updateChapters();
const credit = document.querySelector('.credit');
credit.querySelector('path').setAttribute('pathLength','1');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      credit.classList.add('inking');
      observer.disconnect();
    }
  }, {threshold:.35});
  observer.observe(credit);
}

const radio = new Audio('media/hurricane.m4a');
radio.loop = true;
radio.volume = 0.17;
const musicToggle = document.querySelector('#music-toggle');
try { radio.muted = localStorage.getItem('vi-music-muted') === 'true'; } catch {}
function displayMusicState() {
  musicToggle.setAttribute('aria-pressed', String(!radio.muted));
  musicToggle.querySelector('.music-label').textContent = radio.muted ? 'Music off' : 'Music on';
}
displayMusicState();
musicToggle.addEventListener('click', () => {
  radio.muted = !radio.muted;
  displayMusicState();
  if (!radio.muted && radio.paused) radio.play().catch(() => {});
  try { localStorage.setItem('vi-music-muted', String(radio.muted)); } catch {}
});
const entry = document.querySelector('#entry');
history.scrollRestoration = 'manual';
window.scrollTo({top:0, behavior:'instant'});
entry.showModal();
entry.addEventListener('cancel', event => event.preventDefault());
function enter(event) {
  if (!entry.open || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  radio.play().catch(() => {});
  try { audio = new AudioContext(); audio.resume().catch(() => {}); } catch {}
  entry.close();
  window.scrollTo({top:0, behavior:'instant'});
  document.querySelector('.mark').focus({preventScroll:true});
}
entry.addEventListener('click', enter);
entry.addEventListener('keydown', enter);
document.addEventListener('click', () => {
  if (!entry.open && radio.paused) radio.play().catch(() => {});
});
const clipNames = ['Jason_Duval','Lucia_Caminos','Cal_Hampton','Boobie_Ike','DreQuan_Priest','Real_Dimez','Raul_Bautista','Brian_Heder'];
const visibleClips = new Set();
function syncClips() {
  document.querySelectorAll('.cast-film,.preview-film').forEach(video => {
    if (visibleClips.has(video) && !reducedMotion.matches && !document.hidden) {
      video.play().catch(() => {});
    } else video.pause();
  });
}
const clipObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) visibleClips.add(entry.target);
    else visibleClips.delete(entry.target);
  });
  syncClips();
}, {threshold:0.24});
document.querySelectorAll('.lead, .cast-card summary').forEach((panel,index) => {
  const film = document.createElement('video');
  film.className = 'cast-film';
  film.muted = true;
  film.loop = true;
  film.playsInline = true;
  film.preload = 'none';
  film.setAttribute('aria-hidden','true');
  film.src = 'media/' + clipNames[index] + '.mp4';
  film.addEventListener('playing', () => film.classList.add('ready'), {once:true});
  panel.prepend(film);
  clipObserver.observe(film);
});
document.addEventListener('visibilitychange', syncClips);
reducedMotion.addEventListener('change', syncClips);

document.querySelectorAll('.preview-film').forEach(film => clipObserver.observe(film));

const album = document.querySelector('#album');
const albumImage = album.querySelector('img');
let albumFiles = [];
let selected = 0;
function showPhoto(step) {
  selected = (selected + step + albumFiles.length) % albumFiles.length;
  albumImage.src = albumFiles[selected];
  albumImage.alt = album.querySelector('h2').textContent + ', image ' + (selected + 1);
  album.querySelector('output').textContent = (selected+1) + ' / ' + albumFiles.length;
}
const placesText = [
  'Past the beachfront hotels, Vice City spreads into neighborhoods with distinct sounds, street life and architecture. Look from the waterfront toward the skyline to see how close those worlds sit.',
  'In the island chain south of the city, a boat or seaplane can take you farther than a car. Life plays out between roadside stops, coral reefs and working docks.',
  'A few miles from the skyline, the land gives way to flooded grass and mangroves. Airboats cut narrow routes through water shared with alligators.',
  'The old vacation town carries traces of its busier summers. Motel signs still glow above the road after dark, while deals change hands beyond the waterfront.',
  'Factory lights mark the horizon of this inland town. Shift work, freight and motorcycle traffic give its roads a rhythm far removed from the coast.',
  'At the northern border, forested ridges hide winding roads and rough trails. Dirt bikes, hikers and wildlife share the backcountry.'
];
document.querySelectorAll('.lead,.cast-card,.postcard').forEach((panel,index) => {
  const title = panel.querySelector('h2,h3,strong').innerText.replace(/\s+/g,' ');
  const bio = index < 8 ? panel.querySelector('p').textContent : placesText[index-8];
  if (index >= 8) panel.querySelector('p').textContent = bio;
  const files = scenes[index];
  if (!files?.length) return;
  const button = make('button','View gallery ↗');
  button.className='gallery-trigger';
  (panel.querySelector('.lead-copy') || (panel.matches('.postcard') && panel.querySelector('div')) || panel).append(button);
  button.addEventListener('click', () => {
    albumFiles = files; selected = 0;
    album.querySelector('h2').textContent = title;
    album.querySelector('.album-bio').textContent = bio;
    showPhoto(0); album.showModal();
  });
});
album.querySelector('.close').onclick = () => album.close();
const albumButtons = album.querySelectorAll('.album-controls button');
albumButtons[0].onclick = () => showPhoto(-1);
albumButtons[1].onclick = () => showPhoto(1);
album.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault(); showPhoto(event.key === 'ArrowRight' ? 1 : -1);
  }
});
const tileFilms=['an_extended_look','trailer_2','launch_trailer','trailer_1','out_now'];
document.querySelectorAll('#explore .tile').forEach((card,index)=>{
  const film = document.createElement('video');
  film.className='preview-film'; film.muted=true; film.loop=true; film.playsInline=true; film.preload='none';
  film.src='media/'+tileFilms[index]+'.mp4';
  card.prepend(film); clipObserver.observe(film);
});

const postcards = [...document.querySelectorAll('.postcard')];
postcards.forEach((card,index) => {
  const heading = card.querySelector('h3');
  const toggle = make('button',heading.textContent);
  const details = make('div');
  details.className = 'location-details';
  details.id = 'location-details-' + index;
  const inner = make('div');
  inner.append(card.querySelector('p'),card.querySelector('.gallery-trigger'));
  details.append(inner);
  heading.replaceChildren(toggle);
  heading.after(details);
  toggle.className = 'location-name';
  toggle.setAttribute('aria-controls',details.id);
  function reveal(open) {
    card.classList.toggle('inspecting',open);
    toggle.setAttribute('aria-expanded',String(open));
    details.inert = !open;
  }
  reveal(false);
  card.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse') reveal(true); });
  card.addEventListener('pointerleave', () => { if(!card.matches(':focus-within') || !card.matches(':has(:focus-visible)')) reveal(false); });
  toggle.addEventListener('focus', () => { if(toggle.matches(':focus-visible')) reveal(true); });
  toggle.addEventListener('click', e => reveal(e.detail && matchMedia('(hover:hover)').matches ? true : !card.classList.contains('inspecting')));
  card.addEventListener('click', e => { if(!e.target.closest('button') && !matchMedia('(hover:hover)').matches) toggle.click(); });
  card.addEventListener('focusout', e => { if(!card.contains(e.relatedTarget)) reveal(false); });
  document.addEventListener('pointerdown', e => { if(!card.contains(e.target)) reveal(false); });
});
