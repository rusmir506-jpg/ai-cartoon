// Pre-projects country outlines + city points into SVG path data for the map scenes.
// Source: Natural Earth via the `world-atlas` package (public domain).
import fs from 'node:fs';
import {feature} from 'topojson-client';
import {geoConicConformal, geoMercator, geoNaturalEarth1, geoPath} from 'd3-geo';

const W = 1920, H = 1080;
const topo50 = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const topo110 = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json'));
const countries50 = feature(topo50, topo50.objects.countries).features;
const countries110 = feature(topo110, topo110.objects.countries).features;
const byName = (fs_, n) => fs_.find((f) => f.properties.name === n);

const cities = {
  saratov: [46.03, 51.53], ukhta: [53.69, 63.56], moscow: [37.62, 55.75], noyabrsk: [75.45, 63.2],
  omsk: [73.37, 54.98], anadyr: [177.5, 64.73], london: [-0.13, 51.5], kyiv: [30.52, 50.45],
  jersey: [-2.13, 49.21], luxembourg: [6.13, 49.61], strasbourg: [7.75, 48.57], antibes: [7.13, 43.58],
  stbarts: [-62.83, 17.9], munich: [11.58, 48.14], porto: [-8.61, 41.15], nizhnytagil: [59.97, 57.91],
};

function build(name, features, projection, fitFeature, highlight, pad = 60) {
  projection.fitExtent([[pad, pad], [W - pad, H - pad]], fitFeature);
  const path = geoPath(projection);
  const out = {name, countries: [], cities: {}};
  for (const f of features) {
    const d = path(f);
    if (!d) continue;
    out.countries.push({name: f.properties.name, d, hl: highlight.includes(f.properties.name)});
  }
  for (const [k, ll] of Object.entries(cities)) {
    const p = projection(ll);
    if (p && p[0] > -200 && p[0] < W + 200 && p[1] > -200 && p[1] < H + 200) out.cities[k] = [Math.round(p[0]), Math.round(p[1])];
  }
  return out;
}

const russia = byName(countries50, 'Russia');
const maps = {
  russia: build('russia', countries50, geoConicConformal().rotate([-95, 0]).parallels([50, 70]), russia, ['Russia'], 90),
  europe: build('europe', countries50, geoConicConformal().rotate([-10, 0]).parallels([40, 60]),
    {type: 'MultiPoint', coordinates: [[-11, 36], [42, 60], [42, 44], [-11, 58]]}, ['United Kingdom', 'Ukraine', 'Russia']),
  world: build('world', countries110, geoNaturalEarth1().rotate([-10, 0]), {type: 'Sphere'}, ['United Kingdom', 'France', 'Russia'], 30),
};
// keep only countries intersecting the viewport (smaller JSON)
for (const m of Object.values(maps)) {
  m.countries = m.countries.filter((c) => {
    const nums = c.d.match(/-?\d+(\.\d+)?/g).map(Number);
    for (let i = 0; i < nums.length; i += 2) if (nums[i] > -100 && nums[i] < W + 100 && nums[i + 1] > -100 && nums[i + 1] < H + 100) return true;
    return false;
  });
  // round coordinates to 1 decimal to shrink size
  m.countries.forEach((c) => (c.d = c.d.replace(/-?\d+\.\d+/g, (x) => (+x).toFixed(1))));
}
fs.writeFileSync('src/data/geo.json', JSON.stringify(maps));
console.log(Object.fromEntries(Object.entries(maps).map(([k, m]) => [k, {countries: m.countries.length, cities: Object.keys(m.cities)}])));
console.log('bytes', fs.statSync('src/data/geo.json').size);
