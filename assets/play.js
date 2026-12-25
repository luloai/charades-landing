// A 30 second taste of the game: arrow down or "correct", arrow up or "pass".
const words = ["Penguin", "Pizza", "Titanic", "Brushing teeth", "Kangaroo", "Spaghetti", "Shrek", "Walking on the moon", "Octopus", "Pancakes", "Star Wars", "Milking a cow", "Flamingo", "Jaws", "Taking a selfie", "Sloth"];
const $ = id => document.getElementById(id);
const word = $("word"), start = $("start"), right = $("right"), pass = $("pass");
let deck = [], score = 0, ends = 0, playing = false, busy = false;

function show(text, kind = "") {
  word.className = "word " + kind;
  word.textContent = text;
  void word.offsetWidth;
  word.classList.add("in");
}
function next() {
  if (!deck.length) deck = [...words].sort(() => Math.random() - .5);
  show(deck.pop());
}
function begin() {
  score = 0; deck = []; playing = true; busy = false; ends = performance.now() + 30000;
  $("score").textContent = "0";
  start.hidden = true; right.hidden = pass.hidden = false;
  next(); tick(); right.focus({ preventScroll: true });
}
function tick() {
  if (!playing) return;
  const left = Math.max(0, ends - performance.now());
  $("fill").style.transform = `scaleX(${left / 30000})`;
  $("left").textContent = Math.ceil(left / 1000);
  if (left) return requestAnimationFrame(tick);
  playing = false;
  right.hidden = pass.hidden = true; start.hidden = false; start.textContent = "play again";
  show(`${score} correct!`);
}
function answer(correct) {
  if (!playing || busy) return;
  busy = true;
  if (correct) $("score").textContent = ++score;
  show(correct ? "correct!" : "pass", correct ? "right" : "pass");
  setTimeout(() => { busy = false; if (playing) next(); }, 450);
}
start.onclick = begin;
right.onclick = () => answer(true);
pass.onclick = () => answer(false);
addEventListener("keydown", e => {
  if (!playing || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
  e.preventDefault(); answer(e.key === "ArrowDown");
});
