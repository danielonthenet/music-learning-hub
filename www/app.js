const $ = id => document.getElementById(id);
const SF = 'vendor/sf/';
const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
let controller = null;

// ---- catalog -------------------------------------------------------------
async function showCatalog() {
  controller && controller.pause && controller.pause();
  $('song').style.display = 'none'; $('catalog').style.display = 'grid';
  $('back').hidden = true; $('title').textContent = 'My Songs';
  try {
    const songs = await (await fetch('library/catalog.json', {cache: 'no-cache'})).json();
    $('catalog').innerHTML = '';
    if (!songs.length) throw new Error('empty');
    songs.forEach(s => {
      const b = document.createElement('button');
      b.className = 'card';
      b.innerHTML = `<b></b><span></span>`;
      b.firstChild.textContent = s.title; b.lastChild.textContent = s.note || '';
      b.onclick = () => openSong(s);
      $('catalog').append(b);
    });
  } catch (e) {
    $('catalog').innerHTML = '<div id=msg>No songs yet. Run <code>python3 sync_library.py &lt;folder&gt;</code>.</div>';
  }
}

// ---- keyboard ------------------------------------------------------------
const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);
function buildKeyboard(lo, hi) {            // lo/hi: MIDI numbers, rounded out to whole C..C
  const k = $('kbd'); k.innerHTML = '';
  const whites = []; for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
  whites.forEach(m => {
    const d = document.createElement('div'); d.className = 'w'; d.dataset.m = m;
    d.innerHTML = `<small>${NAMES[[0, 2, 4, 5, 7, 9, 11].indexOf(m % 12)]}${m % 12 === 0 ? Math.floor(m / 12) - 1 : ''}</small>`;
    k.append(d);
  });
  const w = 100 / whites.length;
  for (let m = lo; m <= hi; m++) if (isBlack(m)) {
    const d = document.createElement('div'); d.className = 'b'; d.dataset.m = m;
    d.style.left = (whites.indexOf(m - 1) + 1) * w + '%'; d.style.width = w * 0.6 + '%';
    k.append(d);
  }
}
function lightKeys(pitches) {
  document.querySelectorAll('#kbd .on-r,#kbd .on-l').forEach(e => e.classList.remove('on-r', 'on-l'));
  (pitches || []).forEach(p => {
    const e = document.querySelector(`#kbd [data-m="${p.pitch}"]`);
    if (e) e.classList.add(p.hand === 'L' ? 'on-l' : 'on-r');
  });
}

// ---- song ----------------------------------------------------------------
function handMap(tune) {                    // source position -> 'R' | 'L' (first voice = right hand)
  const map = new Map(); let lo = 127, hi = 0;
  tune.setUpAudio().tracks.forEach((t, i) => t.forEach(n => {
    if (n.cmd !== 'note' || n.startChar == null) return;   // no startChar = generated chord track
    map.set(n.startChar, i === 0 ? 'R' : 'L');
    lo = Math.min(lo, n.pitch); hi = Math.max(hi, n.pitch);
  }));
  return {map, lo: Math.floor(lo / 12) * 12, hi: Math.ceil(hi / 12) * 12};
}

async function openSong(s) {
  const abc = await (await fetch('library/' + s.file)).text();
  $('catalog').style.display = 'none'; $('song').style.display = 'flex';
  $('back').hidden = false; $('title').textContent = s.title;
  const tune = ABCJS.renderAbc('paper', abc, {responsive: 'resize', add_classes: true, paddingbottom: 20})[0];
  const {map, lo, hi} = handMap(tune);
  buildKeyboard(lo, hi);

  let last = '';
  const clear = () => {
    document.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
    document.querySelectorAll('.barhl').forEach(e => e.remove());
  };
  const cursor = {
    onStart() {},
    onFinished() { clear(); lightKeys([]); last = ''; },
    onEvent(ev) {
      clear(); if (!ev) return;
      lightKeys((ev.midiPitches || []).filter(p => map.has(p.startChar))
        .map(p => ({pitch: p.pitch, hand: map.get(p.startChar)})));
      ev.elements.forEach(g => g.forEach(e => e.classList.add('now')));
      const c = ev.elements[0] && ev.elements[0][0]; if (!c) return;
      const cl = [...c.classList], l = cl.find(x => /^abcjs-l\d+$/.test(x)), m = cl.find(x => /^abcjs-m\d+$/.test(x));
      if (!l || !m) return;
      const svg = c.ownerSVGElement;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      svg.querySelectorAll(`.${l}.${m}:not(.abcjs-lyric):not(.abcjs-chord)`).forEach(e => {
        const b = e.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
      });
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('class', 'barhl');
      r.setAttribute('x', x0 - 4); r.setAttribute('y', y0 - 4);
      r.setAttribute('width', x1 - x0 + 8); r.setAttribute('height', y1 - y0 + 8);
      svg.insertBefore(r, svg.firstChild);
      if (l + m !== last) { last = l + m; r.scrollIntoView({block: 'center', behavior: 'smooth'}); }
    },
  };
  controller = new ABCJS.synth.SynthController();
  controller.load('#audio', cursor, {displayPlay: true, displayProgress: true, displayRestart: true, displayWarp: true});
  controller.setTune(tune, false, {soundFontUrl: SF, chordsOff: true});
}

$('back').onclick = showCatalog;
showCatalog();
