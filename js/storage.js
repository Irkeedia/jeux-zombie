function mapKey() {
  return 'dg_best_' + selectedMap + '_' + gameMode;
}

function loadBest() {
  try {
    best = +(localStorage.getItem(mapKey()) || 0);
  } catch (e) {
    best = 0;
  }
}

function saveBest() {
  try {
    localStorage.setItem(mapKey(), String(best));
  } catch (e) {}
}
