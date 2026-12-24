/* Direction A: Globe trail. The path screen leads to one screen per stop. */
const startButton = () => {
  const n = nextStop(), i = leg >= 0 ? leg : n;
  return i < 0 ? button("done", "See today's streak") : `<button class="blue" data-act="open" data-i="${i}">${leg >= 0 ? `Open stop ${i + 1}, ${SHORT[i]}` : state.read.length ? `Continue to stop ${i + 1}, ${SHORT[i]}` : "Start the path"}</button>`;
};
screens.home = () => {
  const n = nextStop();
  leg = -1;
  show("home", `
    <section class="globe start">
      <div class="top"><h1 class="poster" data-focus tabindex="-1">${n < 0 ? "You made it home" : `${num(distance(lead(0)))} km to home`}</h1><p>${n < 0 ? "Tap any stop to read more" : `From ${lead(0).place} to your door in five stops`}</p><span class="streak">${streak().n}-day streak</span></div>
      <p class="legname" aria-live="polite">${legText()}</p>${trail()}
      <div class="foot"><div id="go">${startButton()}</div>${CREDIT}</div>
    </section>`);
  drawPath();
};
actions.leg = b => { showLeg(+b.dataset.i); document.getElementById("go").innerHTML = startButton(); };

screens.stop = () => {
  const list = storiesAt(state.stop), i = state.stop;
  if (!list.includes(state.pick)) state.pick = list[0];
  show("stop", `
    <section class="globe">
      <div class="top"><div class="head"><button class="round" data-act="home" aria-label="Back to the globe">${BACK}</button><div><h1 class="poster" data-focus tabindex="-1">${i + 1}. ${SHORT[i]}</h1><p>${list.length} stories here. Reading one is enough.</p></div></div></div>
      <div class="foot"><div class="cards" id="cards">${list.map(s => `<article data-card="${s.id}">${meta(s)}<h2>${s.title}</h2>${forYou(s)}<div class="end"><span>${s.place}, ${distText(s).toLowerCase()}</span>${isRead(s) ? '<em>Read</em>' : ""}<button class="blue" data-act="read" data-id="${s.id}">${isRead(s) ? "Open" : "Read"}</button></div></article>`).join("")}</div>${CREDIT}</div>
    </section>`);
  const cards = document.getElementById("cards");
  const draw = () => M.stop(list, state.pick, i, HOME, { top: ui.querySelector(".top").offsetHeight, bottom: ui.querySelector(".foot").offsetHeight }, s => cards.querySelector(`[data-card="${s.id}"]`).scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }));
  cards.children[list.indexOf(state.pick)].scrollIntoView({ inline: "center", block: "nearest" });
  let t;
  cards.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => {
    if (!cards.isConnected) return;
    const mid = cards.scrollLeft + cards.clientWidth / 2, off = c => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
    const k = [...cards.children].reduce((b, c, j, all) => off(c) < off(all[b]) ? j : b, 0);
    if (list[k] !== state.pick) { state.pick = list[k]; M.select(state.pick); }
  }, 90); });
  draw();
};
Object.assign(actions, {
  open(b) { state.stop = +b.dataset.i; state.pick = null; go("stop"); },
  stop() { go("stop"); },
  read(b) { openStory(byId(b.dataset.id), "stop"); },
  onward() { if (state.stop < STOPS.length - 1) { state.stop++; state.pick = null; go("stop"); } else go(pathDone() ? "done" : "home"); }
});
start();
