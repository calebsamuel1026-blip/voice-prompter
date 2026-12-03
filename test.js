// node test.js  — simulates reading a script aloud with mistakes.
const { norm, advance, catchUp } = require("./match.js");
const script = "Imagine you are five years old, and your parents are told you have cancer. Since 1962 survival has gone from about 20 percent to more than 80 percent. Together we can help more kids grow up. Thank you.";
const words = script.split(/\s+/).map(norm).filter(Boolean);
function read(said) {
  let pos = 0;
  for (const phrase of said) {
    const heard = phrase.split(/\s+/).map(norm); const base = pos; let p = base;
    for (let k = 1; k <= heard.length; k++) p = advance(words, p, heard.slice(0, k));
    pos = Math.max(pos, p);
  }
  return pos;
}
let fail = 0;
const check = (name, got, want) => { const ok = got === want; if (!ok) fail++; console.log(ok ? "ok  " : "FAIL", name, "got", got, "want", want); };
check("exact read", read([script]), words.length);
check("phrases with filler and a misheard word", read(["imagine you are um five years old", "and your parent are told you have cancer"]), 14);
check("number words and %", read([words.slice(0, 15).join(" "), "since 1962 survival has gone from about twenty percent"]), 23);
check("skipped a few words", read(["imagine you are five years", "parents are told you have cancer"]), 14);
check("off-script talk does not move", read(["what did you eat for lunch today"]), 0);
check("single far word does not jump", read(["thank"]), 0);
const long = ("My name is Caleb and I want to tell you about the hospital. " +
  "Imagine you are five years old and your parents are told you have cancer. " +
  "Her family stayed for about six months and they never received a bill. " +
  "One current project sends quality cancer medicines to children in fifty countries. " +
  "So here is my ask. Go to the website today and donate even ten dollars. Thank you.").split(/\s+/).map(norm).filter(Boolean);
const at = phrase => catchUp(long, 3, phrase.split(/\s+/).map(norm));
const idx = phrase => { const p = phrase.split(/\s+/).map(norm); for (let i = 0; i < long.length; i++) if (p.every((x, k) => long[i + k] === x)) return i + p.length; return -1; };
check("jumps far ahead", at("sends quality cancer medicines to children"), idx("sends quality cancer medicines to children"));
check("jumps with a misheard last word", at("they never received a bill uh banana"), idx("they never received a bill"));
check("jumps near the end", at("go to the website today and donate"), idx("go to the website today and donate"));
check("one far word does not jump", at("donate"), 3);
check("unrelated talk does not jump", at("what did you eat for lunch today"), 3);
check("only common words do not jump", at("and you are to the"), 3);
process.exit(fail ? 1 : 0);
