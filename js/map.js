// Everything that draws on the map. The other files decide what to show, this file shows it.
const THEMES = {
  dark: { ocean: "#081230", land: "#1c3069", border: "#4a64a8", road: "#2f4884", main: "#48659f", green: "#1d3f6b", label: "#c9d5f5", halo: "#0b1738", sea: "#6f87c4", path: "#ffffff", visited: "#2a78c8" },
  light: { ocean: "#d3e4f3", land: "#f6f5f1", border: "#b9bfc8", road: "#e3e1da", main: "#cfcbc0", green: "#dfeadb", label: "#4a4f57", halo: "#ffffff", sea: "#7d9bb8", path: "#e8291c", visited: "#a9cdf2" }
};
let C = THEMES.dark;
const RED = "#e8291c";
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const RAD = Math.PI / 180;

/* ---------- Geometry ---------- */
function km(a, b) {
  const h = Math.sin((b[1] - a[1]) * RAD / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin((b[0] - a[0]) * RAD / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// The shortest line over the globe, as a list of points.
function greatCircle(a, b, steps = 90) {
  const d = km(a, b) / 6371;
  if (d < 0.002) return Array.from({ length: 21 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 20, a[1] + (b[1] - a[1]) * i / 20]);
  const xyz = p => [Math.cos(p[1] * RAD) * Math.cos(p[0] * RAD), Math.cos(p[1] * RAD) * Math.sin(p[0] * RAD), Math.sin(p[1] * RAD)];
  const A = xyz(a), B = xyz(b), out = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps, s = Math.sin((1 - f) * d) / Math.sin(d), t = Math.sin(f * d) / Math.sin(d);
    const [x, y, z] = [0, 1, 2].map(k => s * A[k] + t * B[k]);
    let lng = Math.atan2(y, x) / RAD;
    if (out.length) { const prev = out.at(-1)[0]; while (lng - prev > 180) lng -= 360; while (lng - prev < -180) lng += 360; }
    out.push([lng, Math.atan2(z, Math.hypot(x, y)) / RAD]);
  }
  return out;
}

function circle([lng, lat], radius) {
  const ring = [];
  for (let i = 0; i <= 48; i++) {
    const a = i / 48 * 2 * Math.PI, d = radius / 111.2;
    ring.push([lng + d * Math.cos(a) / Math.cos(lat * RAD), lat + d * Math.sin(a)]);
  }
  return ring;
}

const line = coords => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } });
const EMPTY = { type: "FeatureCollection", features: [] };


/* ---------- Names shown on the whole globe ---------- */
// Closer in, the detailed tiles bring their own names for countries, states, cities and areas.
const NAMES = [["India",79,22,1],["China",103,35,1],["Russia",97,62,1],["United States",-100,40,1],["Canada",-105,58,1],["Australia",134,-25,1],["Brazil",-53,-10,1],["Japan",138,37,2],["Indonesia",114,-1,2],["Saudi Arabia",45,24,2],["Iran",54,32.5,2],["Kazakhstan",67,48,2],["Mongolia",104,47,2],["France",2.5,46.5,2],["United Kingdom",-2,54,2],["Egypt",30,26.5,2],["Nigeria",8,9.5,2],["Kenya",38,0.5,2],["South Africa",24,-29,2],["Mexico",-102,24,2],["Argentina",-65,-35,2],["Greenland",-41,73,2],["Norway",9,61.5,3],["Germany",10.3,51,3],["Spain",-3.7,40,3],["Türkiye",35,39,3],["Thailand",101,15.5,3],["Philippines",122,12.5,3],["South Korea",128,36.3,3],["Myanmar",96,21,3],["Pakistan",69,30,3],["Sri Lanka",80.7,7.8,3],["Ethiopia",39.5,8.5,3],["Algeria",3,28,3],["DR Congo",23.5,-3,3],["Peru",-75,-9.5,3],["Colombia",-73,4,3],["New Zealand",172,-42,3],["Ukraine",31.5,49,3]]
  .map(([n, x, y, r]) => ({ type: "Feature", properties: { n, r, k: "land" }, geometry: { type: "Point", coordinates: [x, y] } }))
  .concat([["Indian Ocean",78,-18],["Pacific Ocean",175,12],["Atlantic Ocean",-38,28],["Arctic Ocean",150,80],["Southern Ocean",80,-60]].map(([n, x, y]) => ({ type: "Feature", properties: { n, r: 1, k: "sea" }, geometry: { type: "Point", coordinates: [x, y] } })));

/* ---------- Style ---------- */
function mapStyle() {
  const tile = (id, layer, type, extra) => ({ id, type, source: "osm", "source-layer": layer, ...extra });
  const name = ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name"]];
  const ink = (color = C.label) => ({ "text-color": color, "text-halo-color": C.halo, "text-halo-width": 1.3 });
  const label = (id, classes, size, zooms, font = "Regular") => tile(id, "place", "symbol", {
    ...zooms, filter: ["in", ["get", "class"], ["literal", classes]],
    layout: { "text-field": name, "text-font": ["Noto Sans " + font], "text-size": size, "text-max-width": 7, "text-padding": 6, "symbol-sort-key": ["coalesce", ["get", "rank"], 99] }, paint: ink()
  });
  const globe = (id, k, font, size, color) => ({ id, type: "symbol", source: "names", maxzoom: 3, filter: ["==", ["get", "k"], k],
    layout: { "text-field": ["get", "n"], "text-font": ["Noto Sans " + font], "text-size": size, "text-max-width": 6, "text-padding": 3, "symbol-sort-key": ["get", "r"] }, paint: ink(color) });
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    projection: { type: "globe" },
    sky: { "sky-color": "#0a1d57", "horizon-color": "#1c49a8", "atmosphere-blend": C === THEMES.dark ? ["interpolate", ["linear"], ["zoom"], 0, 0.8, 5, 0.4, 7, 0] : 0 },
    sources: {
      world: { type: "geojson", data: WORLD }, osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" }, names: { type: "geojson", data: { type: "FeatureCollection", features: NAMES } },
      arc: { type: "geojson", data: EMPTY }, shape: { type: "geojson", data: EMPTY }, visits: { type: "geojson", data: EMPTY }
    },
    layers: [
      // Up close the detailed tiles draw the sea, so the base turns to land.
      { id: "ocean", type: "background", paint: { "background-color": ["step", ["zoom"], C.ocean, 6, C.land] } },
      { id: "land", type: "fill", source: "world", paint: { "fill-color": C.land } },
      tile("parks", "landcover", "fill", { minzoom: 7, filter: ["in", ["get", "class"], ["literal", ["wood", "grass"]]], paint: { "fill-color": C.green, "fill-opacity": 0.6 } }),
      tile("water", "water", "fill", { minzoom: 5, paint: { "fill-color": C.ocean } }),
      // Borders come only from the India point-of-view file, never from the tiles.
      { id: "borders", type: "line", source: "world", paint: { "line-color": C.border, "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.5, 6, 1.2], "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 1, 9, 0] } },
      tile("roads-small", "transportation", "line", { minzoom: 11, filter: ["in", ["get", "class"], ["literal", ["secondary", "tertiary", "minor"]]], paint: { "line-color": C.road, "line-width": ["interpolate", ["linear"], ["zoom"], 11, 0.4, 15, 3] } }),
      tile("roads-main", "transportation", "line", { minzoom: 6, filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]], paint: { "line-color": C.main, "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.4, 14, 3.5] } }),
      { id: "area", type: "fill", source: "shape", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": RED, "fill-opacity": 0.18 } },
      { id: "area-edge", type: "line", source: "shape", filter: ["==", ["geometry-type"], "Polygon"], paint: { "line-color": RED, "line-width": 1 } },
      { id: "route", type: "line", source: "shape", filter: ["==", ["geometry-type"], "LineString"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": RED, "line-width": 3 } },
      { id: "arc", type: "line", source: "arc", paint: { "line-color": C.path, "line-width": 1.5, "line-dasharray": [3, 2.5] } },
      { id: "visits", type: "circle", source: "visits", paint: { "circle-radius": ["get", "r"], "circle-color": RED, "circle-opacity": 0.85, "circle-stroke-color": "#fff", "circle-stroke-width": 1 } },
      globe("n-sea", "sea", "Italic", 10, C.sea), globe("n-land", "land", "Regular", 11),
      label("l-country", ["country"], 12, { minzoom: 3, maxzoom: 6 }, "Bold"),
      label("l-state", ["state", "province"], 11, { minzoom: 4, maxzoom: 8 }, "Italic"),
      label("l-city", ["city"], 12, { minzoom: 4.5, maxzoom: 12 }),
      label("l-town", ["town"], 11, { minzoom: 8.5, maxzoom: 13 }),
      label("l-local", ["suburb", "neighbourhood"], 11, { minzoom: 11.5 })
    ]
  };
}

/* ---------- Map ---------- */
const placeOf = s => DATA.places[s.place].at;
const xyz = p => [Math.cos(p[1] * RAD) * Math.cos(p[0] * RAD), Math.cos(p[1] * RAD) * Math.sin(p[0] * RAD), Math.sin(p[1] * RAD)];
const M = {
  map: null, ready: false, queue: [], markers: [], anim: 0,

  start(theme) {
    C = THEMES[theme];
    try {
      this.map = new maplibregl.Map({ container: "map", style: mapStyle(), center: [77, 18], zoom: 0.9, minZoom: -2, maxZoom: 15, attributionControl: false, renderWorldCopies: false, dragRotate: false, pitchWithRotate: false });
    } catch (e) { console.error(e); document.body.classList.add("no-map"); return; }
    this.map.touchZoomRotate.disableRotation();
    this.map.once("style.load", () => { this.ready = true; this.queue.forEach(f => f()); this.queue = []; });
    this.map.on("moveend", () => this.spread());
    this.map.on("move", () => this.group());
    addEventListener("resize", () => this.last && this.last());
  },

  run(f) { if (!this.map) return; this.ready ? f() : (this.queue = [f]); },

  clear() {
    cancelAnimationFrame(this.anim);
    this.pathPins = null;
    this.map.resize();
    ["arc", "shape", "visits"].forEach(s => this.map.getSource(s).setData(EMPTY));
    this.markers.forEach(m => m.remove()); this.markers = [];
    this.map.setPaintProperty("land", "fill-color", C.land);
  },

  projection(type) { if (this.type !== type) { this.type = type; this.map.setProjection({ type }); } },

  pin(at, cls, html, click, label) {
    const el = document.createElement(click ? "button" : "div");
    el.className = `pin ${cls}`; el.innerHTML = html;
    if (click) el.addEventListener("click", e => { e.stopPropagation(); click(); });
    this.markers.push(new maplibregl.Marker({ element: el, opacityWhenCovered: "0.2" }).setLngLat(at).addTo(this.map));
    if (label) el.setAttribute("aria-label", label);
    return el;
  },
  storyPin(s, on, click) { const el = this.pin(placeOf(s), "story" + (on ? " on" : ""), `<i>${icon(s)}</i><span>${s.place}${km(placeOf(s), HOME) < 0.3 ? " (home)" : ""}</span>`, click, s.title); el.dataset.story = s.id; return el; },
  select(s) { this.markers.forEach(m => { const e = m.getElement(); e.classList.toggle("on", e.dataset.story === s.id); }); },

  // Names near the edge of the globe squash together, so only the facing side is named.
  names(center) {
    const small = this.map.getContainer().clientHeight < 260;   // the banner map has room for fewer names
    const near = NAMES.filter(f => (!small || f.properties.r === 1) && km(f.geometry.coordinates, center) < 7000);
    this.map.getSource("names").setData({ type: "FeatureCollection", features: near });
  },

  // Push story pins apart when two places are almost on top of each other.
  spread() {
    const pins = this.markers.filter(m => m.getElement().dataset.story), at = pins.map(m => this.map.project(m.getLngLat()));
    pins.forEach(m => { m.setOffset([0, 0]); m.getElement().classList.remove("up"); });
    pins.forEach((m, i) => pins.slice(i + 1).forEach((n, k) => {
      const a = at[i], b = at[i + 1 + k], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 48) return;
      const [hi, lo] = a.y <= b.y ? [m, n] : [n, m], push = Math.max(0, 34 - d) / 2;
      const nudge = (p, y) => p.setOffset([0, p.getOffset().y + y]);
      nudge(hi, -push); nudge(lo, push); hi.getElement().classList.add("up");
    }));
    // If two names still overlap, the more important story keeps its name.
    const kept = [];
    pins.forEach(m => {
      const t = m.getElement().querySelector("span"); t.hidden = false;
      const r = t.getBoundingClientRect();
      if (kept.some(k => r.left < k.right && r.right > k.left && r.top < k.bottom && r.bottom > k.top)) t.hidden = true; else kept.push(r);
    });
  },

  move(center, zoom, padding, ms = 2000) {
    this.names(center);
    const o = { center, zoom, padding: { left: 0, right: 0, ...padding } };
    this.last = () => { this.map.resize(); this.map.jumpTo(o); };
    REDUCED || !ms ? this.map.jumpTo(o) : this.map.flyTo({ ...o, duration: ms, essential: true });
  },
  // Pixels left over once the padding is taken away.
  room(p) { const c = this.map.getContainer(); return Math.max(80, Math.min(c.clientWidth, c.clientHeight - p.top - p.bottom)); },
  // Zoom that makes a distance in km fill about `px` pixels.
  zoomFor(dist, px, lat) { return Math.max(0.4, Math.min(13.2, Math.log2(px * 40075 * Math.cos(lat * RAD) / (512 * dist)))); },
  // Zoom that makes the whole globe `px` pixels wide when centred on `lat`.
  globeZoom(px, lat) { return Math.log2(px * Math.PI * Math.cos(lat * RAD) / 512); },

  // Frame a set of points, each with a radius in km.
  fit(items, padding, fill = this.map.getContainer().clientHeight < 260 ? 0.95 : 0.72) {
    const v = items.map(i => xyz(i.at)).reduce((a, b) => a.map((x, k) => x + b[k]), [0, 0, 0]);
    let c = [Math.atan2(v[1], v[0]) / RAD, Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD];
    if (items.length === 2) { const g = greatCircle(items[0].at, items[1].at, 20); c = g[g.length >> 1]; }
    const span = 2 * Math.max(...items.map(i => km(i.at, c) + (i.r || 0)), 1.2), px = this.room(padding);
    this.move(c, span > 8000 ? this.globeZoom(px * (px < 200 ? 1.3 : 0.96), c[1]) : this.zoomFor(span, px * fill, c[1]), padding);
  },

  shapes(list) {
    // The pin already names the place, so leave it out of the map's own names.
    const skip = list.map(s => s.place), n = ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name"]];
    [["l-city", ["city"]], ["l-town", ["town"]], ["l-local", ["suburb", "neighbourhood"]]].forEach(([id, c]) => this.map.setFilter(id, ["all", ["in", ["get", "class"], ["literal", c]], ["!", ["in", ["coalesce", n, ""], ["literal", skip]]]]));
    const f = [];
    list.forEach(s => {
      if (s.shape === "Area") f.push({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [circle(placeOf(s), s.radius_km)] } });
      if (s.shape === "Route" && DATA.routes[s.place]) f.push(line(DATA.routes[s.place]));
    });
    this.map.getSource("shape").setData({ type: "FeatureCollection", features: f });
  },

  drawArc(points) {
    const src = this.map.getSource("arc"), t0 = performance.now();
    cancelAnimationFrame(this.anim);
    if (REDUCED) return src.setData(line(points));
    const step = now => {
      const f = Math.min(1, (now - t0) / 1600), n = Math.max(2, Math.ceil(points.length * f));
      src.setData(line(points.slice(0, n)));
      if (f < 1) this.anim = requestAnimationFrame(step);
    };
    this.anim = requestAnimationFrame(step);
  },

  // The five-stop path. leg -1 is the whole route, 0 to 4 is the part from that stop to the next one.
  path(stops, home, leg, padding) {
    this.run(() => {
      const all = [...stops.map(s => s.at), home], key = JSON.stringify(stops), fresh = !this.pathPins || this.pathKey !== key;   // redraw when the stops or progress change
      this.projection("globe");
      if (fresh) {
        this.clear();
        this.pathKey = key;
        const coords = all.slice(1).flatMap((p, i) => { const g = greatCircle(all[i], p, 40); return i ? g.slice(1) : g; });
        for (let i = 1; i < coords.length; i++) { while (coords[i][0] - coords[i - 1][0] > 180) coords[i][0] -= 360; while (coords[i][0] - coords[i - 1][0] < -180) coords[i][0] += 360; }
        this.pin(home, "home", maki("home"));
        this.pathPins = stops.map((s, i) => { this.pin(s.at, "num" + (s.did ? " did" : s.now ? " now" : ""), i + 1); return this.markers.at(-1); });
        this.drawArc(coords);
      }
      this.group();
      if (leg >= 0) return this.fit([{ at: all[leg] }, { at: all[leg + 1] }], padding, 0.6);
      const g = greatCircle(all[0], home), c = g[Math.round((g.length - 1) * (km(all[0], home) > 10000 ? 0.6 : 0.5))];
      this.move(c, this.globeZoom(this.room(padding) * 0.95, c[1]), padding);
    });
  },
  // Stops too close to tell apart share one pin, such as "3–5". They separate as the map zooms in.
  group() {
    if (!this.pathPins) return;
    const h = this.map.project(HOME), sets = [];
    this.pathPins.forEach((p, i) => {
      const q = this.map.project(p.getLngLat()), s = sets.at(-1);
      if (s && Math.hypot(q.x - s.x, q.y - s.y) < 30) s.to = i; else sets.push({ x: q.x, y: q.y, from: i, to: i });
    });
    this.pathPins.forEach((p, i) => {
      const s = sets.find(s => s.from <= i && s.to >= i), el = p.getElement(), text = s.from === s.to ? i + 1 : `${s.from + 1}–${s.to + 1}`;
      el.hidden = i !== s.from;
      if (el.textContent !== String(text)) el.textContent = text;
      const near = Math.hypot(s.x - h.x, s.y - h.y) < 30;
      p.setOffset(near ? [s.x > h.x + 4 ? 32 : -32, 0] : [0, 0]);
    });
  },

  // Every story at one stop. No line, because these are choices and not steps.
  stop(list, selected, i, home, padding, onPick) {
    this.run(() => {
      this.clear(); this.projection("globe");
      this.shapes(list);
      if (i >= 2 && !list.some(s => km(placeOf(s), home) < 0.3)) this.pin(home, "home", maki("home"));
      list.forEach(s => this.storyPin(s, s === selected, () => onPick(s)));
      this.fit([...list.map(s => ({ at: placeOf(s), r: s.radius_km })), ...(i >= 2 ? [{ at: home }] : [])], padding);
    });
  },

  // One story, zoomed in on its place.
  place(s, home, padding) {
    this.run(() => {
      this.clear(); this.projection("globe");
      this.shapes([s]);
      const at = placeOf(s), d = km(at, home), road = s.shape === "Route" && DATA.routes[s.place];
      if (d < 200) this.pin(home, "home", maki("home"));
      if (d > 0.3) this.storyPin(s, true);
      if (road) {
        const x = road.map(p => p[0]), y = road.map(p => p[1]);
        return this.fit([{ at: [Math.min(...x), Math.min(...y)] }, { at: [Math.max(...x), Math.max(...y)] }], padding, 0.85);
      }
      if (s.radius_km) return this.fit([{ at, r: s.radius_km }], padding, 0.8);
      this.move(at, d < 30 ? 12.5 : 9.4, padding, 2400);
    });
  },

  travel(visits, view, home, padding) {
    this.run(() => {
      this.clear(); this.projection("mercator");
      const alias = { "United States": "United States of America" };
      const names = [...new Set(visits.map(v => alias[v.country] || v.country))];
      this.map.setPaintProperty("land", "fill-color", ["case", ["in", ["get", "ADMIN"], ["literal", names]], C.visited, C.land]);
      this.map.getSource("visits").setData({ type: "FeatureCollection", features: visits.map(v => ({ type: "Feature", properties: { r: 2.5 + 2.6 * Math.sqrt(v.count) }, geometry: { type: "Point", coordinates: v.at } })) });
      const box = this.map.getContainer();
      const [c, z] = { World: [[12, 0], Math.log2(box.clientHeight / 512)], India: [[80, 21], 2.85], Bengaluru: [[77.62, 12.98], 9.9] }[view];
      this.move(c, z, view === "World" ? { top: 0, bottom: 0 } : { top: 60, bottom: 10 }, 1000);
      if (view === "Bengaluru") this.pin(home, "home", maki("home"));
    });
  },

  nearby(stories, home, padding, onPick) {
    this.run(() => {
      this.clear(); this.projection("mercator");
      this.pin(home, "home", maki("home"));
      stories.forEach(s => { if (km(placeOf(s), home) > 0.3) this.pin(placeOf(s), "story", `<i>${icon(s)}</i>`, () => onPick(s), s.title); });
      this.move([77.61, 12.99], 10, padding, 1000);
    });
  }
};
