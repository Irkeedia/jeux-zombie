function initUI() {
  const mapsEl = document.getElementById('maps');
  MAPS.forEach((m, i) => {
    const d = document.createElement('div');
    d.className = 'mapcard';
    d.innerHTML =
      '<div class="nm">' +
      m.name +
      '</div><div class="ds">' +
      m.desc +
      '</div><div class="tag">' +
      m.tag +
      '</div>';
    d.onclick = () => {
      aInit();
      selectedMap = i;
      document.getElementById('start').classList.add('hidden');
      newGame();
    };
    mapsEl.appendChild(d);
  });

  document.getElementById('retryBtn').onclick = () => {
    document.getElementById('over').classList.add('hidden');
    document.getElementById('start').classList.remove('hidden');
    state = 'start';
  };

  document.getElementById('winBtn').onclick = () => {
    document.getElementById('win').classList.add('hidden');
    document.getElementById('start').classList.remove('hidden');
    state = 'start';
  };

  const mE = document.getElementById('mEndless'),
    mX = document.getElementById('mExtract');
  mE.onclick = () => {
    gameMode = 'endless';
    mE.classList.add('on');
    mX.classList.remove('on');
  };
  mX.onclick = () => {
    gameMode = 'extraction';
    mX.classList.add('on');
    mE.classList.remove('on');
  };

  document.getElementById('brite').oninput = (e) => {
    BRIGHT = e.target.value / 100;
  };

  const sb = document.getElementById('sndBtn');
  sb.onclick = () => {
    SND = !SND;
    sb.textContent = 'SON : ' + (SND ? 'ON' : 'OFF');
    if (SND) aInit();
  };
}

let last = 0;
function loop(ts) {
  const dt = Math.min((ts - last) / 1000 || 0, 0.05);
  last = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initInput();
initUI();
resize();
requestAnimationFrame(loop);
