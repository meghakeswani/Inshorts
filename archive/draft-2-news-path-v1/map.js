// Everything that draws on the map. app.js decides what to show, this file shows it.
const C = { ocean: "#07112e", land: "#1b2f66", border: "#3a5496", road: "#2c447f", label: "#a9b9e6", cyan: "#1fd6e0", red: "#f0382b", visited: "#177f95" };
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

/* ---------- Style ---------- */
function mapStyle() {
  const tile = (id, layer, type, extra) => ({ id, type, source: "osm", "source-layer": layer, ...extra });
  const name = ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name"]];
  const label = (id, filter, size, extra = {}) => tile(id, "place", "symbol", {
    filter, layout: { "text-field": name, "text-font": ["Noto Sans Regular"], "text-size": size, "text-max-width": 7 },
    paint: { "text-color": C.label, "text-halo-color": C.ocean, "text-halo-width": 1.2 }, ...extra
  });
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    projection: { type: "globe" },
    sky: { "sky-color": "#0a1d57", "horizon-color": "#1c49a8", "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.9, 5, 0.5, 7, 0] },
    sources: {
      world: { type: "geojson", data: WORLD },
      osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
      trail: { type: "geojson", data: EMPTY }, arc: { type: "geojson", data: EMPTY }, shape: { type: "geojson", data: EMPTY }, visits: { type: "geojson", data: EMPTY }
    },
    layers: [
      { id: "ocean", type: "background", paint: { "background-color": C.ocean } },
      { id: "land", type: "fill", source: "world", paint: { "fill-color": C.land } },
      tile("parks", "landcover", "fill", { minzoom: 7, filter: ["in", ["get", "class"], ["literal", ["wood", "grass"]]], paint: { "fill-color": "#1d3f6b", "fill-opacity": 0.6 } }),
      tile("water", "water", "fill", { minzoom: 5, paint: { "fill-color": C.ocean } }),
      // Borders come only from the India point-of-view file, never from the tiles.
      { id: "borders", type: "line", source: "world", paint: { "line-color": C.border, "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.5, 6, 1.4], "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 1, 9, 0] } },
      tile("roads-small", "transportation", "line", { minzoom: 11, filter: ["in", ["get", "class"], ["literal", ["secondary", "tertiary", "minor"]]], paint: { "line-color": C.road, "line-width": ["interpolate", ["linear"], ["zoom"], 11, 0.4, 15, 3] } }),
      tile("roads-main", "transportation", "line", { minzoom: 6, filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]], paint: { "line-color": "#42609f", "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.5, 14, 4] } }),
      { id: "area", type: "fill", source: "shape", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": C.red, "fill-opacity": 0.28 } },
      { id: "area-edge", type: "line", source: "shape", filter: ["==", ["geometry-type"], "Polygon"], paint: { "line-color": C.red, "line-width": 1.5 } },
      { id: "route", type: "line", source: "shape", filter: ["==", ["geometry-type"], "LineString"], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": C.red, "line-width": 6 } },
      { id: "trail", type: "line", source: "trail", layout: { "line-cap": "round" }, paint: { "line-color": "#ffffff", "line-width": 1.6, "line-opacity": 0.55, "line-dasharray": [1, 2.5] } },
      { id: "arc-glow", type: "line", source: "arc", layout: { "line-cap": "round" }, paint: { "line-color": C.cyan, "line-width": 9, "line-blur": 8, "line-opacity": 0.55 } },
      { id: "arc", type: "line", source: "arc", layout: { "line-cap": "round" }, paint: { "line-color": C.cyan, "line-width": 2.6 } },
      { id: "visits", type: "circle", source: "visits", paint: { "circle-radius": ["get", "r"], "circle-color": C.red, "circle-opacity": 0.85, "circle-stroke-color": "#fff", "circle-stroke-width": 1.5 } },
      label("l-country", ["==", ["get", "class"], "country"], 11, { minzoom: 2.2, maxzoom: 6 }),
      label("l-city", ["==", ["get", "class"], "city"], 12, { minzoom: 5, maxzoom: 11 }),
      label("l-local", ["in", ["get", "class"], ["literal", ["suburb", "neighbourhood"]]], 11, { minzoom: 11.5 })
    ]
  };
}

/* ---------- Map ---------- */
const M = {
  map: null, ready: false, queue: [], markers: [], anim: 0,

  start() {
    try {
      this.map = new maplibregl.Map({ container: "map", style: mapStyle(), center: [77, 18], zoom: 0.9, minZoom: -2, maxZoom: 15, attributionControl: false, renderWorldCopies: false, dragRotate: false, pitchWithRotate: false });
    } catch (e) { console.error(e); document.body.classList.add("no-map"); return; }
    this.map.touchZoomRotate.disableRotation();
    this.map.once("style.load", () => { this.ready = true; this.queue.forEach(f => f()); this.queue = []; });
    addEventListener("resize", () => this.last && this.last());
  },

  run(f) { if (!this.map) return; this.ready ? f() : this.queue.push(f); },

  clear() {
    cancelAnimationFrame(this.anim);
    this.map.resize();
    ["trail", "arc", "shape", "visits"].forEach(s => this.map.getSource(s).setData(EMPTY));
    this.markers.forEach(m => m.remove()); this.markers = [];
    this.map.setPaintProperty("land", "fill-color", C.land);
  },

  projection(type) { if (this.type !== type) { this.type = type; this.map.setProjection({ type }); } },

  pin(at, cls, html, click, label) {
    const el = document.createElement(click ? "button" : "div");
    el.className = `pin ${cls}`; el.innerHTML = html;
    if (click) el.addEventListener("click", e => { e.stopPropagation(); click(); });
    this.markers.push(new maplibregl.Marker({ element: el }).setLngLat(at).addTo(this.map));
    if (label) el.setAttribute("aria-label", label);
  },

  move(center, zoom, padding, ms = 1500) {
    const o = { center, zoom, padding: { left: 0, right: 0, ...padding } };
    this.last = () => { this.map.resize(); this.map.jumpTo(o); };
    REDUCED || !ms ? this.map.jumpTo(o) : this.map.easeTo({ ...o, duration: ms, essential: true });
  },

  // Zoom that makes a distance in km fill about `px` pixels.
  zoomFor(dist, px, lat) { return Math.max(0.4, Math.min(13.2, Math.log2(px * 40075 * Math.cos(lat * RAD) / (512 * dist)))); },

  // Zoom that makes the whole globe `px` pixels wide when centred on `lat`.
  globeZoom(px, lat) { return Math.log2(px * Math.PI * Math.cos(lat * RAD) / 512); },

  drawArc(points) {
    const src = this.map.getSource("arc"), t0 = performance.now();
    cancelAnimationFrame(this.anim);
    if (REDUCED) return src.setData(line(points));
    const step = now => {
      const f = Math.min(1, (now - t0) / 1300), n = Math.max(2, Math.ceil(points.length * (1 - (1 - f) ** 3)));
      src.setData(line(points.slice(0, n)));
      if (f < 1) this.anim = requestAnimationFrame(step);
    };
    this.anim = requestAnimationFrame(step);
  },

  // One story and its line home. `others` are the remaining stories at this stop.
  story(s, home, { others = [], trail = [], padding, space, onPick, icon }) {
    this.run(() => {
      this.clear(); this.projection("globe");
      const at = placeOf(s), d = km(at, home), pts = greatCircle(at, home);
      if (trail.length > 1) this.map.getSource("trail").setData({ type: "FeatureCollection", features: trail.slice(1).map((p, i) => line(greatCircle(trail[i], p))) });
      const shapes = [];
      if (s.shape === "Area") shapes.push({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [circle(at, s.radius_km)] } });
      if (s.shape === "Route" && DATA.routes[s.place]) shapes.push(line(DATA.routes[s.place]));
      this.map.getSource("shape").setData({ type: "FeatureCollection", features: shapes });
      this.pin(home, "home", '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>');
      others.forEach(o => this.pin(placeOf(o), "small", "", () => onPick(o), o.title));
      if (d > 0.3) { this.pin(at, "story", icon); this.drawArc(pts); }
      const mid = pts[Math.floor(pts.length / 2)], span = Math.max(d, s.radius_km * 2.4, 1.6);
      const far = d > 6000;
      this.move(mid, far ? this.globeZoom(space * 0.96, mid[1]) : this.zoomFor(span, space * 0.62, mid[1]), padding);
    });
  },

  path(points, home, padding) {
    this.run(() => {
      this.clear(); this.projection("globe");
      const all = [...points, home];
      const coords = all.slice(1).flatMap((p, i) => { const g = greatCircle(all[i], p, 40); return i ? g.slice(1) : g; });
      for (let i = 1; i < coords.length; i++) { while (coords[i][0] - coords[i - 1][0] > 180) coords[i][0] -= 360; while (coords[i][0] - coords[i - 1][0] < -180) coords[i][0] += 360; }
      points.forEach((p, i) => { if (km(p, home) > 1500) this.pin(p, "num", i + 1); });
      this.pin(home, "home", '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>');
      this.drawArc(coords);
      const w = document.getElementById("map").clientWidth;
      this.move([150, 38], this.globeZoom(w * 0.9, 38), padding, 1800);
    });
  },

  travel(visits, view, home, padding) {
    this.run(() => {
      this.clear(); this.projection("mercator");
      const alias = { "United States": "United States of America" };
      const names = [...new Set(visits.map(v => alias[v.country] || v.country))];
      this.map.setPaintProperty("land", "fill-color", ["case", ["in", ["get", "ADMIN"], ["literal", names]], C.visited, C.land]);
      this.map.getSource("visits").setData({ type: "FeatureCollection", features: visits.map(v => ({ type: "Feature", properties: { r: 3 + 3.2 * Math.sqrt(v.count) }, geometry: { type: "Point", coordinates: v.at } })) });
      const [c, z] = { World: [[12, 0], Math.log2(document.getElementById("map").clientHeight / 512)], India: [[80, 21], 2.85], Bengaluru: [[77.62, 12.98], 9.9] }[view];
      this.move(c, z, view === "World" ? { top: 0, bottom: 0 } : padding, 1000);
      if (view === "Bengaluru") this.pin(home, "home", '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>');
    });
  },

  nearby(stories, home, padding, onPick, icon) {
    this.run(() => {
      this.clear(); this.projection("mercator");
      this.pin(home, "home", '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>');
      stories.forEach(s => { if (km(placeOf(s), home) > 0.3) this.pin(placeOf(s), "story mini", icon(s), () => onPick(s), s.title); });
      this.move([77.61, 12.99], 10, padding, 1000);
    });
  }
};
const placeOf = s => DATA.places[s.place].at;
