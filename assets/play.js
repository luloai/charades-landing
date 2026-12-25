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

// Your own deck: every word you add lands on the table. Nothing is saved or sent.
const table = $("table");
const spots = [[0, 3, -6], [34, 0, 3], [68, 4, 7], [15, 50, 5], [51, 51, -4]];
let dealt = 0;
function place(card) {
  const [x, y, turn] = spots[dealt++ % spots.length];
  card.style.left = x + "%"; card.style.top = y + "%"; card.style.setProperty("--r", turn + "deg");
}
[...table.children].forEach(place);
$("add").onsubmit = e => {
  e.preventDefault();
  const field = $("own"), text = field.value.trim() || (field.placeholder === "One more" ? "" : field.placeholder);
  if (!text) return;
  const card = document.createElement("li");
  card.textContent = text; card.className = "new";
  place(card); table.append(card);
  if (table.children.length > 10) table.firstElementChild.remove();
  field.value = ""; field.placeholder = "One more";
};

// Team scores
const teams = [...document.querySelectorAll("#bars button")];
const points = team => Number(team.firstElementChild.textContent);
function drawBars() {
  const most = Math.max(...teams.map(points));
  for (const team of teams) {
    team.style.height = 40 + 60 * points(team) / most + "%";
    team.classList.toggle("top", points(team) === most);
  }
}
teams.forEach(team => team.onclick = () => { team.firstElementChild.textContent = points(team) + 1; drawBars(); });
drawBars();
