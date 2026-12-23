/* ---------- State ---------- */
const { settings: SET, user: USER, questions: QS } = DATA;
const HOME = USER.home.at;
const STOPS = [...SET.rings].reverse();               // farthest first
const DAYS = [...new Set(DATA.stories.map(s => s.date))].sort();
const KEY = "news-path-v2";
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const state = { answers: saved.answers || {}, read: saved.read || [], marks: saved.marks || [], q: 0, stop: 0, pick: null, page: "story", from: "stop", view: "World", area: "All" };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ answers: state.answers, read: state.read, marks: state.marks })); } catch { /* private mode */ } };

const ui = document.getElementById("ui"), app = document.getElementById("app");
const byId = id => DATA.stories.find(s => s.id === id);
const num = n => Math.round(n).toLocaleString("en-IN");

const ICONS = {
  Commute: '<path d="M6 16V7a3 3 0 013-3h6a3 3 0 013 3v9a2 2 0 01-2 2H8a2 2 0 01-2-2zM6 12h12M8 21l2-3M16 21l-2-3"/>',
  Money: '<path d="M7 5h10M7 9h10M8 5c6 0 6 8 0 8h-1l7 7"/>', Safety: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  Health: '<path d="M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z"/>', Work: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
  Home: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>', Leisure: '<path d="M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 8v10"/>'
};
const svg = (d, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icon = s => svg(ICONS[s.life]);
const PLACE = '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>';
const BACK = svg('<path d="M15 5l-7 7 7 7"/>'), MARK = svg('<path d="M7 4h10v16l-5-4-5 4z"/>'), CHECK = svg('<path d="M5 12l5 5 9-10"/>');
const LIFE = { Commute: "Travel", Money: "Money", Safety: "Safety", Health: "Health", Work: "Studies and work", Home: "Home supplies", Leisure: "Free time" };

/* ---------- Impact ---------- */
function lifeWeights(a) {
  const w = Object.fromEntries(SET.life_areas.map(l => [l, SET.base]));
  QS.forEach(q => {
    const opt = l => q.options.find(o => o.label === l);
    if (q.type === "one" && a[q.id]) Object.entries(opt(a[q.id]).adds).forEach(([k, v]) => { w[k] += v; });
    if (q.type === "rank") (a[q.id] || []).forEach((l, i) => { w[Object.keys(opt(l).adds)[0]] += SET.rank[i]; });
  });
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, Math.min(5, v)]));
}
const distance = s => km(placeOf(s), HOME);
const ringOf = s => SET.rings.filter(r => distance(s) >= r.from_km).at(-1).name;
function score(s) {
  const w = lifeWeights(state.answers), W = SET.weights, topics = state.answers.Q5 || [];
  const base = 100 * (W.strength * s.strength / 5 + W.life * w[s.life] / 5 + W.interest * topics.includes(s.interest));
  return Math.min(100, base + (distance(s) <= SET.home_bonus_km ? SET.home_bonus : 0));
}
const level = s => { const x = score(s); return x >= SET.levels.High ? "High" : x >= SET.levels.Medium ? "Medium" : "Low"; };
const byScore = (a, b) => Math.round((score(b) - score(a)) * 1e6) || a.id.localeCompare(b.id);
const storiesAt = i => DATA.stories.filter(s => s.date === DATA.today && ringOf(s) === STOPS[i].name).sort(byScore).slice(0, 3);
const isRead = s => state.read.includes(s.id);
const stopDone = i => storiesAt(i).some(isRead);
const pathDone = () => STOPS.every((_, i) => stopDone(i));
const nextStop = () => STOPS.findIndex((_, i) => !stopDone(i));

function streak() {
  const done = d => d === DATA.today ? pathDone() : STOPS.every(r => DATA.log.some(l => l.date === d && ringOf(byId(l.story)) === r.name));
  const days = DAYS.map(d => ({ d, done: done(d) }));
  let n = 0;
  for (let i = days.length - 1; i >= 0; i--) { if (days[i].done) n++; else if (days[i].d !== DATA.today) break; }
  return { n, days };
}
function visits() {
  const m = new Map();
  [...DATA.log.map(l => l.story), ...state.read.filter(id => !DATA.log.some(l => l.story === id))].map(byId).forEach(s => {
    const v = m.get(s.place) || { place: s.place, ...DATA.places[s.place], count: 0, km: 0 };
    v.count++; v.km += distance(s); m.set(s.place, v);
  });
  return [...m.values()].sort((a, b) => b.count - a.count || a.place.localeCompare(b.place));
}
const distText = s => distance(s) < 0.6 ? "Right where you live" : `${distance(s) < 10 ? distance(s).toFixed(1) : num(distance(s))} km from home`;
const chips = s => `<span class="level ${level(s)}">${level(s)} impact</span><span class="tag">${s.interest}</span>${s.place === USER.hometown.name ? '<span class="tag town">Your hometown</span>' : ""}`;

// Says in plain words why a story got its impact level.
function why(s) {
  const w = lifeWeights(state.answers)[s.life], r = [];
  if (w >= 3) r.push(`it touches your ${LIFE[s.life].toLowerCase()}`);
  if ((state.answers.Q5 || []).includes(s.interest)) r.push(`you follow ${s.interest.toLowerCase()}`);
  if (distance(s) <= SET.home_bonus_km) r.push("it is close to home");
  if (s.strength >= 4) r.push("it is a big story");
  if (!r.length) return "it touches few of the things you picked";
  return r.length > 1 ? `${r.slice(0, -1).join(", ")} and ${r.at(-1)}` : r[0];
}
// Explains the red shape on the map, when there is one.
const shapeKey = s => s.shape === "Area" ? `<p class="key"><i class="area"></i>Area affected, about ${s.radius_km < 5 ? (s.radius_km * 2).toFixed(1).replace(".0", "") : num(s.radius_km * 2)} km wide</p>`
  : s.shape === "Route" && DATA.routes[s.place] ? '<p class="key"><i class="road"></i>Part of the road affected</p>' : "";
const SHORT = { "The world": "World", "Nearby countries": "Nearby", "My country": "Country", "My region": "Region", "Near me": "Near me" };

/* ---------- Screens ---------- */
function show(name, html, focus = "[data-focus]") {
  app.dataset.screen = name;
  ui.innerHTML = html;
  ui.scrollTop = 0;
  ui.querySelector(focus)?.focus({ preventScroll: true });
}
const say = t => { document.getElementById("say").textContent = t; };
const CREDIT = '<p class="credit">Map: OpenFreeMap, © OpenMapTiles, © OpenStreetMap</p>';
const NOTE = '<p class="note">Student concept with made-up stories. Not made by Inshorts.</p>';
const button = (act, text, cls = "main") => `<button class="${cls}" data-act="${act}">${text}</button>`;

const screens = {
  intro() {
    show("intro", `
      <section class="intro">
        <div class="hero"><p class="brand">inshorts</p><h1 data-focus tabindex="-1">Daily Ritual</h1><p>Your streak, now a trip through the news</p></div>
        <h2>Let's build your news travel plan</h2>
        <ol class="steps">
          <li>${svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.3M12 17v.2"/>')}<div><strong>Answer 5 quick questions</strong><span>We find the news that matters in your daily life.</span></div></li>
          <li>${svg('<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h7a3 3 0 000-6h-4a3 3 0 010-6h7"/>')}<div><strong>Travel through 5 stops</strong><span>Start across the world and end at your door.</span></div></li>
        </ol>
        <div class="foot">${button("quiz", "Tap here to start")}${button("sample", "Skip with a sample student", "plain")}${NOTE}</div>
      </section>`);
  },

  quiz() {
    const q = QS[state.q], a = state.answers[q.id], many = q.type === "rank" || q.type === "topics";
    const list = many ? a || [] : [];
    const body = q.type === "places"
      ? `<div class="places">${[["Home", USER.home.name, ICONS.Home], ["Work or study", USER.study, ICONS.Work], ["Hometown", USER.hometown.name, PLACE]].map(([l, v, d]) => `<div>${svg(d)}<span><small>${l}</small><strong>${v}</strong></span></div>`).join("")}</div><p class="hint">These are fixed in this prototype.</p>`
      : `<div class="options ${q.type}" role="group" aria-label="${q.q}">${q.options.map(o => {
          const n = list.indexOf(o.label), on = many ? n >= 0 : a === o.label;
          return `<button data-opt="${o.label}" aria-pressed="${on}">${o.label}${on ? `<b>${q.type === "rank" ? n + 1 : CHECK}</b>` : ""}</button>`;
        }).join("")}</div>`;
    show("quiz", `
      <section class="quiz">
        <header><button class="round" data-act="qback" aria-label="Back">${BACK}</button><div class="bars" role="img" aria-label="Question ${state.q + 1} of ${QS.length}">${QS.map((_, i) => `<i class="${i <= state.q ? "on" : ""}"></i>`).join("")}</div></header>
        <h1 data-focus tabindex="-1">${q.q}</h1><p class="hint">${q.help}</p>${body}
        <p class="error" id="error" role="alert"></p>
        <div class="foot">${button("qnext", state.q === QS.length - 1 ? "Build my path" : "Continue")}</div>
      </section>`);
  },

  hub() {
    const st = streak(), n = nextStop(), started = STOPS.some((_, i) => stopDone(i)), first = storiesAt(0)[0];
    show("hub", `
      <section class="hub">
        <div class="top"><p class="kicker"><span>Today's news path</span><span class="flame">${st.n}-day streak</span></p>
          <h1 class="poster" data-focus tabindex="-1">${n < 0 ? "You made it home" : started ? `Next: ${STOPS[n].name}` : `Start ${num(distance(first))} km away`}</h1>
          <p>${n < 0 ? "Today's path is complete. Tap a stop to read more." : started ? "Each stop brings you closer to home." : `From ${first.place} to your door in five stops.`}</p></div>
        <div class="foot">${CREDIT}
          <ol class="nodes"><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M10 4 C20 4 20 16 30 16 S40 4 50 4 S60 16 70 16 S80 4 90 4"/></svg>${STOPS.map((r, i) => `<li><button data-stop="${i}" class="${stopDone(i) ? "did" : i === n ? "now" : ""}" aria-label="Stop ${i + 1}, ${r.name}${stopDone(i) ? ", done" : ""}"><b>${stopDone(i) ? CHECK : i + 1}</b><span>${SHORT[r.name] || r.name}</span></button></li>`).join("")}</ol>
          ${n < 0 ? button("travel", "See your travel map") : button("go", started ? "Continue the path" : "Start the path")}
          <div class="pair">${button("nearby", "News near home", "ghost")}${n < 0 ? button("restart", "Start over", "ghost") : button("travel", "Travel map", "ghost")}</div>${NOTE}</div>
      </section>`);
    const top = 48 + ui.querySelector(".top").offsetHeight - 40, bottom = ui.querySelector(".foot").offsetHeight - 50;
    M.path(STOPS.map((_, i) => placeOf(storiesAt(i)[0])), HOME, { top, bottom }, app.clientHeight - top - bottom);
  },

  stop() {
    const list = storiesAt(state.stop), r = STOPS[state.stop];
    if (!list.includes(state.pick)) state.pick = list[0];
    show("stop", `
      <section class="stop">
        <div class="top">
          <div class="bars" role="img" aria-label="Stop ${state.stop + 1} of ${STOPS.length}">${STOPS.map((_, i) => `<i class="${i < state.stop || stopDone(i) ? "on" : i === state.stop ? "now" : ""}"></i>`).join("")}</div>
          <div class="row"><button class="round" data-act="hub" aria-label="Back to the globe">${BACK}</button><div><h1 class="poster" data-focus tabindex="-1">${r.name}</h1><p>Stop ${state.stop + 1} of ${STOPS.length}. ${r.label}</p></div></div>
        </div>
        <div class="foot">${CREDIT}
          <div class="cards" id="cards">${list.map(s => `
            <article data-id="${s.id}"><p class="chips">${chips(s)}</p><h2>${s.title}</h2><p class="where">${s.place}, ${distText(s).toLowerCase()}</p>${shapeKey(s)}
            <button class="main" data-read="${s.id}">${isRead(s) ? "Read again" : "Read"}</button></article>`).join("")}</div>
          <div class="dots" aria-hidden="true">${list.map(s => `<i class="${s === state.pick ? "on" : ""}"></i>`).join("")}</div>
          ${stopDone(state.stop) ? button("onward", state.stop === STOPS.length - 1 ? "Finish the path" : `Next stop: ${STOPS[state.stop + 1].name.toLowerCase()}`, "ghost") : '<p class="note">Read one story to move on</p>'}
        </div>
      </section>`);
    const cards = document.getElementById("cards");
    cards.children[list.indexOf(state.pick)].scrollIntoView({ inline: "center", block: "nearest" });
    let t;
    cards.addEventListener("scroll", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!cards.isConnected) return;               // already on another screen
        const mid = cards.scrollLeft + cards.clientWidth / 2;
        const i = [...cards.children].reduce((best, c, k, all) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(all[best].offsetLeft + all[best].offsetWidth / 2 - mid) ? k : best, 0);
        if (list[i] !== state.pick) { state.pick = list[i]; focusPick(); }
      }, 90);
    });
    focusPick();
  },

  story() {
    const s = state.pick, path = state.from === "stop", last = state.stop === STOPS.length - 1, marked = state.marks.includes(s.id), reach = state.page === "reach";
    if (path && !isRead(s)) { state.read.push(s.id); save(); }
    const other = path && storiesAt(state.stop).find(o => !isRead(o));
    show("story", `
      <section class="story">
        <button class="round over" data-act="${reach ? "summary" : path ? "stop" : "nearby"}" aria-label="Back">${BACK}</button>
        <div class="km"><p><strong>${s.place}</strong> ${distText(s)}</p>${shapeKey(s)}</div>
        <article class="card ${reach ? "still" : ""}">
          <div class="ears"><span class="brand">inshorts</span><button data-act="mark" aria-pressed="${marked}" aria-label="Save story">${MARK}</button></div>
          <div class="scroll" tabindex="0" aria-label="Story">${reach ? `
            <h1 data-focus tabindex="-1">How it reaches you</h1>
            <p class="from">${s.title}</p>
            <ol class="reach">${s.reach.map((t, i) => `<li><button data-step="${i}"><small>${[s.place, "On the way", "You"][i]}</small>${t}</button></li>`).join("")}</ol>
            <p class="why">${icon(s)}<span><strong>${level(s)} impact:</strong> ${why(s)}.</span></p>` : `
            <h1 data-focus tabindex="-1">${s.title}</h1>
            <p class="text">${s.summary}</p>
            <p class="chips">${chips(s)}</p>`}
          </div>
          <div class="foot">${!reach ? button("reach", "How does this reach me?") : path ? button("onward", last ? "Finish the path" : `Next stop: ${STOPS[state.stop + 1].name.toLowerCase()}`) + (other ? button("another", "Read another story here", "plain") : "") : button("nearby", "Back to news near home")}</div>
        </article>
      </section>`);
    if (!reach) return lookAt("place");
    // Play the journey once: the line home, then home itself. Tapping a step takes over.
    step(1);
    const list = ui.querySelector(".reach");
    clearTimeout(playing);
    if (!REDUCED) playing = setTimeout(() => { if (list.isConnected) step(2); }, 4200);
  },

  done() {
    const st = streak(), total = state.read.map(byId).reduce((n, s) => n + distance(s), 0);
    show("done", `
      <section class="done">
        <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="fill" cx="60" cy="60" r="52"/></svg><div><b>${st.n}</b><span>days in a row</span></div><i>${CHECK}</i></div>
        <h1 data-focus tabindex="-1">You made it home</h1>
        <p>Today you followed ${state.read.length} ${state.read.length === 1 ? "story" : "stories"} across ${num(total)} km.</p>
        <h2>What today's news means for you</h2>
        <ul class="means">${STOPS.map((_, i) => storiesAt(i).find(isRead)).filter(Boolean).map(s => `<li>${icon(s)}<span><small>${s.place}</small>${s.reach.at(-1)}</span></li>`).join("")}</ul>
        <h2>Your week</h2>
        <div class="week">${st.days.map(x => `<span class="${x.done ? "on" : ""}"><small>${new Date(x.d + "T00:00").toLocaleDateString("en-IN", { weekday: "short" })}</small>${x.done ? CHECK : ""}</span>`).join("")}<span class="rest"><small>Sat, Sun</small>Rest</span></div>
        <p class="hint">Weekends are free, and your streak stays safe.</p>
        <div class="foot">${button("travel", "See your travel map")}${button("nearby", "Explore news near home", "plain")}</div>
      </section>`);
  },

  travel() {
    const v = visits(), max = v[0].count, st = streak();
    show("travel", `
      <section class="travel">
        <div class="top"><div class="row"><button class="round" data-act="hub" aria-label="Back to the globe">${BACK}</button><div><h1 class="poster" data-focus tabindex="-1">Your travel map</h1><p>Bigger dots mean more stories read</p></div></div></div>
        <div class="views" role="group" aria-label="Map area">${["World", "India", "Bengaluru"].map(x => `<button data-view="${x}" aria-pressed="${x === state.view}">${x}</button>`).join("")}</div>
        <div class="sheet">
          <div class="stats"><div><b>${v.reduce((n, x) => n + x.count, 0)}</b>stories</div><div><b>${v.length}</b>places</div><div><b>${new Set(v.map(x => x.country)).size}</b>countries</div><div><b>${st.n}</b>day streak</div></div>
          <h2>Most visited</h2>
          <ul class="bar">${v.slice(0, 6).map(x => `<li><span>${x.place}${x.place === USER.hometown.name ? " <em>hometown</em>" : ""}</span><i style="width:${x.count / max * 100}%"></i><b>${x.count}</b></li>`).join("")}</ul>
          ${button("nearby", "Explore news near home")}${button("restart", "Start over", "plain")}${CREDIT}
        </div>
      </section>`);
    drawTravel();
  },

  nearby() {
    const all = DATA.stories.filter(s => ["Near me", "My region"].includes(ringOf(s))).sort((a, b) => b.date.localeCompare(a.date) || distance(a) - distance(b));
    const areas = ["All", ...SET.life_areas.filter(l => all.some(s => s.life === l))];
    const list = all.filter(s => state.area === "All" || s.life === state.area);
    show("nearby", `
      <section class="nearby">
        <div class="top"><div class="row"><button class="round" data-act="hub" aria-label="Back to the globe">${BACK}</button><div><h1 class="poster" data-focus tabindex="-1">Near home</h1><p>${list.length} stories near ${USER.home.name.split(",")[0]} this week</p></div></div></div>
        <div class="sheet">
          <div class="filters" role="group" aria-label="Area of life">${areas.map(l => `<button data-area="${l}" aria-pressed="${l === state.area}">${l === "All" ? "All" : LIFE[l]}</button>`).join("")}</div>
          <ul class="list">${list.map((s, i) => `${i === 0 || s.date !== list[i - 1].date ? `<li class="day">${s.date === DATA.today ? "Today" : new Date(s.date + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</li>` : ""}
            <li><button data-near="${s.id}"><span class="badge">${icon(s)}</span><span><strong>${s.title}</strong><small>${s.place}, ${distText(s).toLowerCase()}</small></span></button></li>`).join("")}</ul>${CREDIT}
        </div>
      </section>`);
    M.nearby(list, HOME, { top: 110, bottom: app.clientHeight * 0.55 }, openNear, icon);
  }
};

let playing;
function lookAt(mode) {
  const s = state.pick, h = app.clientHeight, card = ui.querySelector(".card").offsetTop + 48, top = 48 + 58;
  M.view(s, HOME, { mode, padding: { top, bottom: h - card + 34 }, space: card - 34 - top, icon: icon(s) });
}
function step(i) {
  ui.querySelectorAll("[data-step]").forEach((b, k) => k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
  lookAt(["place", "journey", "home"][i]);
}
const openNear = s => { state.pick = s; state.from = "nearby"; state.page = "story"; go("story"); };
const drawTravel = () => M.travel(visits(), state.view, HOME, { top: 90, bottom: 60 });

function focusPick() {
  const list = storiesAt(state.stop);
  ui.querySelectorAll(".dots i").forEach((d, i) => d.classList.toggle("on", list[i] === state.pick));
  const h = app.clientHeight, foot = ui.querySelector(".foot").offsetHeight, top = 150;
  M.view(state.pick, HOME, {
    mode: "journey",
    others: list.filter(s => s !== state.pick), icon: icon(state.pick), space: h - foot - top,
    padding: { top, bottom: foot }, onPick: s => document.querySelector(`[data-id="${s.id}"]`).scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })
  });
}

function go(name) { screens[name](); }

/* ---------- Actions ---------- */
const actions = {
  quiz() { state.q = 0; go("quiz"); },
  sample() { state.answers = structuredClone(USER.sample_answers); save(); go("hub"); },
  qback() { if (state.q) { state.q--; go("quiz"); } else go("intro"); },
  qnext() {
    const q = QS[state.q], a = state.answers[q.id];
    const need = q.type === "one" ? !a : q.type === "rank" ? (a || []).length < 3 : q.type === "topics" ? !(a || []).length : false;
    if (need) { document.getElementById("error").textContent = q.type === "rank" ? "Pick three to continue." : "Pick at least one to continue."; return; }
    save();
    if (state.q < QS.length - 1) { state.q++; go("quiz"); } else go("hub");
  },
  go() { state.stop = nextStop(); state.pick = null; state.from = "stop"; go("stop"); },
  reach() { state.page = "reach"; go("story"); }, summary() { state.page = "story"; go("story"); },
  hub() { go("hub"); }, stop() { go("stop"); }, travel() { go("travel"); }, nearby() { go("nearby"); },
  onward() { if (state.stop === STOPS.length - 1) go(pathDone() ? "done" : "hub"); else { state.stop++; state.pick = null; go("stop"); } },
  another() { state.pick = storiesAt(state.stop).find(o => !isRead(o)); go("stop"); },
  mark(b) {
    const id = state.pick.id, on = !state.marks.includes(id);
    state.marks = on ? [...state.marks, id] : state.marks.filter(x => x !== id);
    save(); b.setAttribute("aria-pressed", on); say(on ? "Story saved" : "Story removed from saved");
  },
  restart() { Object.assign(state, { answers: {}, read: [], marks: [], q: 0, stop: 0, pick: null, view: "World", area: "All" }); save(); go("intro"); }
};

ui.addEventListener("click", e => {
  const b = e.target.closest("button"), d = b?.dataset;
  if (!b) { const c = e.target.closest("[data-id]"); c?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); return; }
  if (d.act) return actions[d.act](b);
  if (d.read) { state.pick = byId(d.read); state.from = "stop"; state.page = "story"; return go("story"); }
  if (d.step) { clearTimeout(playing); return step(+d.step); }
  if (d.stop) { state.stop = +d.stop; state.pick = null; state.from = "stop"; return go("stop"); }
  if (d.near) return openNear(byId(d.near));
  if (d.view) { state.view = d.view; ui.querySelectorAll("[data-view]").forEach(x => x.setAttribute("aria-pressed", x === b)); return drawTravel(); }
  if (d.area) { state.area = d.area; const x = b.parentElement.scrollLeft; go("nearby"); const f = ui.querySelector(".filters"); f.scrollLeft = x; f.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); return; }
  if (d.opt) {
    const q = QS[state.q];
    if (q.type === "one") state.answers[q.id] = d.opt;
    else {
      const a = state.answers[q.id] || [];
      if (a.includes(d.opt)) state.answers[q.id] = a.filter(x => x !== d.opt);
      else if (a.length < 3) state.answers[q.id] = [...a, d.opt];
      else { document.getElementById("error").textContent = "You have picked three. Tap one to remove it."; return; }
    }
    go("quiz");
    ui.querySelector(`[data-opt="${CSS.escape(d.opt)}"]`).focus({ preventScroll: true });
  }
});

M.start();
go(state.answers.Q5 ? "hub" : "intro");
