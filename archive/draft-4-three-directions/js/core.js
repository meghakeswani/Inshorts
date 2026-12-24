/* Shared by all three directions: state, scoring, questions and the screens around the path.
   Each direction (a.js, b.js, c.js) adds its own "home" screen. */

/* ---------- State ---------- */
const { settings: SET, user: USER, questions: QS } = DATA;
const HOME = USER.home.at;
const STOPS = [...SET.rings].reverse();               // farthest first
const SHORT = ["World", "Nearby", "Country", "Region", "Near me"];
const DAYS = [...new Set(DATA.stories.map(s => s.date))].sort();
const DIR = document.body.dataset.dir;
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const state = { answers: load("news-path-v3first-answers") || {}, read: load("news-path-v3first-read-" + DIR) || [], marks: load("news-path-v3first-marks") || [], q: 0, stop: 0, pick: null, back: "home", view: "World", area: "All" };
const save = () => { store("news-path-v3first-answers", state.answers); store("news-path-v3first-read-" + DIR, state.read); store("news-path-v3first-marks", state.marks); };

const ui = document.getElementById("ui"), app = document.getElementById("app");
const byId = id => DATA.stories.find(s => s.id === id);
const num = n => Math.round(n).toLocaleString("en-IN");
const line_ = d => `<svg class="line" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const BACK = line_("M15 5l-7 7 7 7"), MARK = line_("M7 4h10v16l-5-4-5 4z"), CHECK = line_("M5 12l5 5 9-10");
const LIFE = { Commute: "Travel", Money: "Money", Safety: "Safety", Health: "Health", Work: "Work and study", Home: "Home supplies", Leisure: "Free time" };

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

/* ---------- Pieces used in every direction ---------- */
const lead = i => storiesAt(i)[0];
const markRead = s => { if (!isRead(s)) { state.read.push(s.id); save(); } };
// Red line of small text, like the times in Timelines.
const meta = s => `<p class="meta"><b>${level(s)} impact</b> ${s.interest}${s.place === USER.hometown.name ? ", your hometown" : ""}</p>`;
// One short line under the headline. Low-impact stories do not get one.
const forYou = s => level(s) === "Low" ? "" : `<p class="foryou"><b>For you:</b> ${s.reach.at(-1)}</p>`;
const shapeKey = s => s.shape === "Area" ? `<span class="key"><i class="area"></i>Area affected, about ${s.radius_km < 5 ? (s.radius_km * 2).toFixed(1).replace(".0", "") : num(s.radius_km * 2)} km wide</span>`
  : s.shape === "Route" && DATA.routes[s.place] ? '<span class="key"><i class="road"></i>Part of the road affected</span>' : "";
const placeChip = s => `<p class="place"><b>${s.place}</b> ${distText(s)}${shapeKey(s)}</p>`;
const ears = s => `<div class="ears"><span><i class="logo"></i>inshorts</span><button data-act="mark" data-id="${s.id}" aria-pressed="${state.marks.includes(s.id)}" aria-label="Save story">${MARK}</button></div>`;
const button = (act, text, cls = "blue") => `<button class="${cls}" data-act="${act}">${text}</button>`;
const CREDIT = '<p class="credit">Map: OpenFreeMap, © OpenMapTiles, © OpenStreetMap. Icons: Maki</p>';
const NOTE = '<p class="note">Student concept with made-up stories. Not made by Inshorts.</p>';
const pageHead = (title, sub) => `<div class="head"><button class="round" data-act="home" aria-label="Back to the path">${BACK}</button><div><h1 data-focus tabindex="-1">${title}</h1><p>${sub}</p></div></div>`;

function show(name, html) {
  app.dataset.screen = name;
  ui.innerHTML = html;
  document.querySelectorAll("#bar button").forEach(b => b.dataset.act === name ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  ui.querySelector("[data-focus]")?.focus({ preventScroll: true });
}

/* ---------- Screens ---------- */
const screens = {
  intro() {
    const step = (n, t, d, i) => `<li>${maki(i)}<div><small>Step-${n}</small><strong>${t}</strong><span>${d}</span></div></li>`;
    show("intro", `
      <section class="ritual sky">
        <div class="hero"><p>Introducing <i class="logo"></i><b>inshorts</b></p><h1 data-focus tabindex="-1">Daily Ritual</h1><p>Follow the news from the world to your door</p></div>
        <h2>How does it work?</h2>
        <ol class="steps">${step(1, "Answer 5 quick questions", "We find the news that matters in your daily life", "school")}${step(2, "Read your way home", "Five stops, from the farthest to the closest", "globe")}</ol>
        <div class="foot">${button("quiz", "Tap Here To Start", "red")}${button("sample", "Skip with a sample student", "plain")}${NOTE}</div>
      </section>`);
  },

  quiz() {
    const q = QS[state.q], a = state.answers[q.id], many = q.type === "rank" || q.type === "topics", list = many ? a || [] : [];
    const body = q.type === "places"
      ? `<div class="options">${[["Home", USER.home.name, "home"], ["Work or study", USER.study, "suitcase"], ["Hometown", USER.hometown.name, "marker"]].map(([l, v, i]) => `<div class="fixed">${maki(i)}<span><small>${l}</small>${v}</span></div>`).join("")}</div><p class="hint">These are fixed in this prototype.</p>`
      : `<div class="options ${q.type}" role="group" aria-label="${q.q}">${q.options.map(o => {
          const n = list.indexOf(o.label), on = many ? n >= 0 : a === o.label;
          return `<button data-opt="${o.label}" aria-pressed="${on}">${o.label}${on ? `<b>${q.type === "rank" ? n + 1 : CHECK}</b>` : ""}</button>`;
        }).join("")}</div>`;
    show("quiz", `
      <section class="quiz white">
        <header><button class="round" data-act="qback" aria-label="Back">${BACK}</button><div class="bars" role="img" aria-label="Question ${state.q + 1} of ${QS.length}">${QS.map((_, i) => `<i class="${i <= state.q ? "on" : ""}"></i>`).join("")}</div></header>
        <h1 data-focus tabindex="-1">${q.q}</h1><p class="hint">${q.help}</p>${body}
        <p class="error" id="error" role="alert"></p>
        <div class="foot">${button("qnext", state.q === QS.length - 1 ? "Build my path" : "Continue")}</div>
      </section>`);
  },

  // The Inshorts story card, with the map where the photo goes.
  story() {
    const s = state.pick, path = state.back !== "nearby";
    if (path) markRead(s);
    const list = path ? storiesAt(state.stop) : [], more = list.find(o => !isRead(o)), last = state.stop === STOPS.length - 1;
    show("story", `
      <section class="story">
        <button class="round over" data-act="${state.back}" aria-label="Back">${BACK}</button>${placeChip(s)}
        <article class="card">${ears(s)}
          <div class="scroll" tabindex="0" aria-label="Story"><h1 data-focus tabindex="-1">${s.title}</h1>${forYou(s)}<p class="text">${s.summary}</p>${meta(s)}</div>
          <div class="strip">${path ? `${more ? `<button data-act="more"><b>More from ${SHORT[state.stop]}</b><span>${more.title}</span></button>` : `<p><b>${SHORT[state.stop]} is done</b><span>All ${list.length} stories read</span></p>`}${button("onward", last ? "Finish" : "Next stop")}` : `<p><b>Near home</b><span>${distText(s)}</span></p>${button("nearby", "Back to list")}`}</div>
        </article>
      </section>`);
    M.place(s, HOME, { top: 44, bottom: ui.querySelector(".card").offsetHeight + 24 });
  },

  done() {
    const st = streak(), firsts = STOPS.map((_, i) => storiesAt(i).filter(isRead).find(s => level(s) !== "Low")).filter(Boolean);
    show("done", `
      <section class="ritual cream">
        <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/></svg><div><b>${st.n}</b><span>Paths <em>completed</em><br>in a row</span></div><i>${CHECK}</i></div>
        <h1 data-focus tabindex="-1">You made it home</h1>
        <h2>Your week</h2>
        <div class="week">${st.days.map(x => `<span class="${x.done ? "on" : ""}"><small>${new Date(x.d + "T00:00").toLocaleDateString("en-IN", { weekday: "short" })}</small><i>${x.done ? CHECK : ""}</i></span>`).join("")}</div>
        <p class="hint">Weekends are free, and your streak stays safe.</p>
        ${firsts.length ? `<h2>Worth remembering today</h2><ul class="means">${firsts.map(s => `<li>${icon(s)}<span><small>${s.place}</small>${s.reach.at(-1)}</span></li>`).join("")}</ul>` : ""}
        <div class="foot">${button("travel", "See Your Travel Map", "red")}</div>
      </section>`);
  },

  travel() {
    const v = visits(), max = v[0].count;
    show("travel", `
      <section class="sheetpage">${pageHead("Your travel map", "Bigger dots mean more stories read")}
        <div class="sheet">
          <div class="chips" role="group" aria-label="Map area">${["World", "India", "Bengaluru"].map(x => `<button data-view="${x}" aria-pressed="${x === state.view}">${x}</button>`).join("")}</div>
          <div class="stats"><div><b>${v.reduce((n, x) => n + x.count, 0)}</b>stories</div><div><b>${v.length}</b>places</div><div><b>${new Set(v.map(x => x.country)).size}</b>countries</div><div><b>${streak().n}</b>day streak</div></div>
          <h2>Most visited</h2>
          <ul class="most">${v.slice(0, 6).map(x => `<li><span>${x.place}</span><i style="width:${x.count / max * 100}%"></i><b>${x.count}</b></li>`).join("")}</ul>
          ${button("restart", "Start over", "plain")}${CREDIT}
        </div>
      </section>`);
    drawTravel();
  },

  nearby() {
    const all = DATA.stories.filter(s => ["Near me", "My region"].includes(ringOf(s))).sort((a, b) => b.date.localeCompare(a.date) || distance(a) - distance(b));
    const areas = ["All", ...SET.life_areas.filter(l => all.some(s => s.life === l))], list = all.filter(s => state.area === "All" || s.life === state.area);
    show("nearby", `
      <section class="sheetpage">${pageHead("Near home", `${list.length} stories near ${USER.home.name.split(",")[0]} this week`)}
        <div class="sheet">
          <div class="chips" role="group" aria-label="Area of life">${areas.map(l => `<button data-area="${l}" aria-pressed="${l === state.area}">${l === "All" ? "All" : LIFE[l]}</button>`).join("")}</div>
          <ul class="rows">${list.map((s, i) => `${i === 0 || s.date !== list[i - 1].date ? `<li class="day">${s.date === DATA.today ? "Today" : new Date(s.date + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</li>` : ""}<li>${row(s, "near")}</li>`).join("")}</ul>${CREDIT}
        </div>
      </section>`);
    M.nearby(list, HOME, { top: 64, bottom: ui.querySelector(".sheet").offsetHeight }, openNear);
  }
};
// A story in a list, like the cards in Timelines.
const row = (s, key) => `<button class="row" data-${key}="${s.id}"><span>${key === "near" ? `<p class="meta"><b>${s.place}</b> ${distText(s)}</p>` : meta(s)}<strong>${s.title}</strong>${key === "near" ? "" : forYou(s)}</span><i class="thumb">${icon(s)}</i></button>`;
const openNear = s => { state.pick = s; state.back = "nearby"; go("story"); };
const openStory = (s, back = "home") => { state.pick = s; state.stop = STOPS.findIndex(r => r.name === ringOf(s)); state.back = back; go("story"); };
const drawTravel = () => M.travel(visits(), state.view, HOME, { top: 64, bottom: ui.querySelector(".sheet").offsetHeight });
const go = name => screens[name]();

/* ---------- Actions ---------- */
const actions = {
  quiz() { state.q = 0; go("quiz"); },
  sample() { state.answers = structuredClone(USER.sample_answers); save(); go("home"); },
  qback() { if (state.q) { state.q--; go("quiz"); } else go("intro"); },
  qnext() {
    const q = QS[state.q], a = state.answers[q.id];
    const need = q.type === "one" ? !a : q.type === "rank" ? (a || []).length < 3 : q.type === "topics" ? !(a || []).length : false;
    if (need) { document.getElementById("error").textContent = q.type === "rank" ? "Pick three to continue." : "Pick at least one to continue."; return; }
    save();
    if (state.q < QS.length - 1) { state.q++; go("quiz"); } else go("home");
  },
  home() { go("home"); }, travel() { go("travel"); }, nearby() { go("nearby"); }, done() { go("done"); },
  more() { openStory(storiesAt(state.stop).find(o => !isRead(o)), state.back); },
  onward() { if (state.stop < STOPS.length - 1) openStory(lead(state.stop + 1)); else go(pathDone() ? "done" : "home"); },
  mark(b) {
    const id = b.dataset.id, on = !state.marks.includes(id);
    state.marks = on ? [...state.marks, id] : state.marks.filter(x => x !== id);
    save(); b.setAttribute("aria-pressed", on);
  },
  restart() { Object.assign(state, { answers: {}, read: [], marks: [], q: 0, stop: 0, pick: null, view: "World", area: "All" }); save(); go("intro"); }
};

app.addEventListener("click", e => {
  const b = e.target.closest("button"), d = b?.dataset;
  if (!b || b.classList.contains("pin")) return;
  if (d.act) return actions[d.act](b);
  if (d.read) return openStory(byId(d.read));
  if (d.near) return openNear(byId(d.near));
  if (d.view) { state.view = d.view; ui.querySelectorAll("[data-view]").forEach(x => x.setAttribute("aria-pressed", x === b)); return drawTravel(); }
  if (d.area) { state.area = d.area; const x = b.parentElement.scrollLeft; go("nearby"); const f = ui.querySelector(".chips"); f.scrollLeft = x; f.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); return; }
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

document.getElementById("b1").innerHTML = maki("marker") + "Near home";
document.getElementById("b2").innerHTML = maki("home") + "Path";
document.getElementById("b3").innerHTML = maki("globe") + "Travel map";

const start = () => { M.start(DIR === "b" ? "light" : "dark"); go(state.answers.Q5 ? "home" : "intro"); };
