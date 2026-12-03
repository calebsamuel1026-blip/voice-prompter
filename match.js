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

const COMMON = new Set("the a an and or of to in on for is are was it that this you your i we they he she so but with as at be have has had not".split(" "));

// Look through the WHOLE rest of the script for the phrase just spoken, so the highlight can catch up
// when it has fallen far behind. Needs several words in order, so one stray match cannot cause a jump.
// Returns the new pos, or pos if nothing is convincing.
function catchUp(words, pos, heard) {
  const tail = heard.filter(Boolean).slice(-7);
  if (tail.length < 3) return pos;
  let best = pos, bestScore = 0;
  // the newest guess is often wrong, so also try ending the phrase one or two words earlier
  for (let drop = 0; drop <= 2 && tail.length - drop >= 3; drop++) {
    const said = tail.slice(0, tail.length - drop);
    for (let end = pos; end < words.length; end++) {
      if (!same(words[end], said[said.length - 1])) continue;
      // longest in-order match ending here (small gaps allowed on both sides)
      let w = end - 1, h = said.length - 2, matched = 1, solid = COMMON.has(words[end]) ? 0 : 1, misses = 0;
      while (h >= 0 && w >= 0 && misses < 3) {
        if (same(words[w], said[h])) { matched++; if (!COMMON.has(words[w])) solid++; w--; h--; continue; }
        misses++;
        if (w > 0 && same(words[w - 1], said[h])) w--;
        else if (h > 0 && same(words[w], said[h - 1])) h--;
        else { w--; h--; }
      }
      // 4 words in order, or 3 with at least 2 uncommon ones
      if (!(solid >= 1 && matched >= 4) && !(matched >= 3 && solid >= 2)) continue;
      const score = matched * 100 + solid * 10 - drop * 5;
      if (score > bestScore) { bestScore = score; best = end + 1; }   // ties keep the nearest place
    }
    if (bestScore) break;
  }
  return best;
}

if (typeof module !== "undefined") module.exports = { norm, same, advance, catchUp };
