// Pure word-following logic (also used by test.js).
const NUM = {zero:"0",one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9",ten:"10",eleven:"11",twelve:"12",
  thirteen:"13",fourteen:"14",fifteen:"15",sixteen:"16",seventeen:"17",eighteen:"18",nineteen:"19",twenty:"20",thirty:"30",forty:"40",
  fifty:"50",sixty:"60",seventy:"70",eighty:"80",ninety:"90",first:"1st",second:"2nd",third:"3rd",fifth:"5th",sixth:"6th"};

function norm(w) {
  const s = String(w).toLowerCase().replace(/[’']/g, "").replace(/%/g, "percent").replace(/[^a-z0-9]/g, "");
  return NUM[s] || s;
}

function same(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length < 4 || b.length < 4) return false;
  // allow one small mishearing: shared start, or one letter different
  if (a.slice(0, 5) === b.slice(0, 5) && a.length >= 5 && b.length >= 5) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

// words: normalized script words. pos: index of the next word to be read. heard: normalized spoken words.
// Returns the new pos (never moves backward).
function advance(words, pos, heard, ahead = 14) {
  const tail = heard.filter(Boolean).slice(-7);
  if (!tail.length) return pos;
  let best = pos, bestScore = 0;
  const hi = Math.min(words.length - 1, pos + ahead);
  for (let end = pos; end <= hi; end++) {
    if (!same(words[end], tail[tail.length - 1])) continue;
    // walk backward matching earlier spoken words, allowing small gaps on either side
    let w = end - 1, h = tail.length - 2, matched = 1;
    while (h >= 0 && w >= 0) {
      if (same(words[w], tail[h])) { matched++; w--; h--; }
      else if (w > 0 && same(words[w - 1], tail[h])) { w--; }
      else if (h > 0 && same(words[w], tail[h - 1])) { h--; }
      else { w--; h--; }
      if (end - w > tail.length + 2) break;
    }
    const jump = end - pos;
    // one matching word only counts if it is the very next word
    const need = jump === 0 ? 1 : jump <= 6 ? 2 : 3;
    if (matched < need) continue;
    const score = matched * 10 - jump;
    if (score > bestScore) { bestScore = score; best = end + 1; }
  }
  return best;
}

if (typeof module !== "undefined") module.exports = { norm, same, advance };
