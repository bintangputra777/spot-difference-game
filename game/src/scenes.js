// The 18 twin postcards: scene recipes plus the seeded builder that lays
// out props and plants the differences between the left and right panels.
import { mulberry32, range, intRange, pick, shuffled } from './rng.js';

export const PANEL_W = 600;
export const PANEL_H = 560;

const PROP_COLORS = [
  '#e74c3c', '#f39c12', '#27ae60', '#2980b9', '#8e44ad', '#e84393',
  '#16a085', '#d35400', '#2c3e50', '#f1c40f', '#e67e22', '#00a8a8',
];

export const SCENES = [
  { name: 'Harbor Dawn', place: 'Port Lumen', backdrop: 'sea', sun: 'sun',
    sky: ['#ffd9a0', '#ff9e7d'], hill: '#7fb3d5', ground: '#2e86ab', groundDark: '#1f618d',
    skyKinds: ['cloud', 'bird', 'balloon', 'cloud'], groundKinds: ['boat', 'lighthouse', 'house', 'lamp', 'cat', 'sign'],
    diffs: 5, time: 150, seed: 1101 },
  { name: 'Market Morning', place: 'Saffron Square', backdrop: 'city', sun: 'sun',
    sky: ['#aee7ff', '#e8fbff'], hill: '#f2c894', ground: '#e8b06a', groundDark: '#c98d45',
    skyKinds: ['cloud', 'bird', 'kite', 'cloud'], groundKinds: ['stall', 'house', 'tree', 'lamp', 'dog', 'sign', 'umbrella'],
    diffs: 6, time: 150, seed: 2202 },
  { name: 'Pine Camp', place: 'Emberwood', backdrop: 'forest', sun: 'sun',
    sky: ['#b8f1cc', '#eaffea'], hill: '#5da271', ground: '#3e7d4e', groundDark: '#2c5c39',
    skyKinds: ['cloud', 'bird', 'cloud', 'bird'], groundKinds: ['pine', 'tent', 'mushroom', 'cat', 'lamp', 'sign', 'tree'],
    diffs: 6, time: 145, seed: 3303 },
  { name: 'Desert Oasis', place: 'Mirage Wells', backdrop: 'dunes', sun: 'sun',
    sky: ['#ffe29a', '#ffb36b'], hill: '#edc07a', ground: '#e0a458', groundDark: '#bd8138',
    skyKinds: ['sunface', 'bird', 'cloud', 'balloon'], groundKinds: ['cactus', 'palm', 'tent', 'sign', 'cat', 'house'],
    diffs: 7, time: 145, seed: 4404 },
  { name: 'Snow Village', place: 'Frostmere', backdrop: 'mountains', sun: 'sun',
    sky: ['#cfe8ff', '#f4faff'], hill: '#dfeefc', ground: '#eef6fd', groundDark: '#c3d9ec',
    skyKinds: ['cloud', 'bird', 'cloud', 'kite'], groundKinds: ['house', 'pine', 'snowman', 'lamp', 'dog', 'sign'],
    diffs: 7, time: 140, seed: 5505 },
  { name: 'Coral Reef', place: 'Bubble Bay', backdrop: 'reef', sun: 'none',
    sky: ['#0b6e99', '#35b6c9'], hill: '#17809e', ground: '#f2d492', groundDark: '#d9b96e',
    skyKinds: ['fish', 'fish', 'turtle', 'fish'], groundKinds: ['coral', 'shell', 'starfish', 'coral', 'anchor', 'fish'],
    diffs: 7, time: 140, seed: 6606 },
  { name: 'Farm Fair', place: 'Cloverfield', backdrop: 'hills', sun: 'sun',
    sky: ['#a5ddff', '#eafcff'], hill: '#8fd07a', ground: '#69b455', groundDark: '#4c8f3c',
    skyKinds: ['cloud', 'balloon', 'bird', 'kite'], groundKinds: ['barn', 'windmill', 'tree', 'dog', 'sign', 'stall', 'cat'],
    diffs: 8, time: 140, seed: 7707 },
  { name: 'City Rooftops', place: 'Neon Heights', backdrop: 'city', sun: 'moon',
    sky: ['#2b2a6b', '#7b4b94'], hill: '#3a3578', ground: '#4a4570', groundDark: '#35315a',
    skyKinds: ['moonface', 'star', 'bird', 'star'], groundKinds: ['tower', 'house', 'lamp', 'cat', 'sign', 'antenna'],
    diffs: 8, time: 135, seed: 8808 },
  { name: 'Autumn Park', place: 'Amber Lane', backdrop: 'hills', sun: 'sun',
    sky: ['#ffd9a8', '#fff0d6'], hill: '#e0a35c', ground: '#c97e3f', groundDark: '#a3622c',
    skyKinds: ['cloud', 'kite', 'bird', 'cloud'], groundKinds: ['tree', 'bench', 'lamp', 'dog', 'mushroom', 'sign', 'cat'],
    diffs: 8, time: 135, seed: 9909 },
  { name: 'Night Fairground', place: 'Starwheel Pier', backdrop: 'fair', sun: 'moon',
    sky: ['#1d1b4b', '#5b2a86'], hill: '#2e2766', ground: '#3d2c6e', groundDark: '#2b1f52',
    skyKinds: ['star', 'moonface', 'balloon', 'star'], groundKinds: ['ferris', 'stall', 'lantern', 'lamp', 'sign', 'cat', 'umbrella'],
    diffs: 9, time: 135, seed: 10110 },
  { name: 'Jungle Ruins', place: 'Temple of Vines', backdrop: 'forest', sun: 'sun',
    sky: ['#9fe8c0', '#e6ffe9'], hill: '#3f8f5f', ground: '#2f7350', groundDark: '#20573c',
    skyKinds: ['bird', 'cloud', 'bird', 'kite'], groundKinds: ['ruin', 'palm', 'mushroom', 'cat', 'sign', 'tree', 'lantern'],
    diffs: 9, time: 130, seed: 11111 },
  { name: 'Bakery Street', place: 'Cinnamon Row', backdrop: 'city', sun: 'sun',
    sky: ['#ffe3c2', '#fff6e8'], hill: '#f0b98a', ground: '#d99a63', groundDark: '#b57a47',
    skyKinds: ['cloud', 'bird', 'balloon', 'cloud'], groundKinds: ['bakery', 'house', 'lamp', 'cat', 'sign', 'stall', 'tree'],
    diffs: 9, time: 130, seed: 12112 },
  { name: 'Mountain Lake', place: 'Mirror Peak', backdrop: 'mountains', sun: 'sun',
    sky: ['#bfe3ff', '#eef9ff'], hill: '#8fb8d8', ground: '#4a90b8', groundDark: '#35708f',
    skyKinds: ['cloud', 'bird', 'eagle', 'cloud'], groundKinds: ['pine', 'boat', 'tent', 'sign', 'dog', 'lamp'],
    diffs: 10, time: 130, seed: 13113 },
  { name: 'Space Port', place: 'Orbit Dock 9', backdrop: 'space', sun: 'none',
    sky: ['#0a0e2e', '#2a1a5e'], hill: '#1c2450', ground: '#3a3f6e', groundDark: '#2a2e52',
    skyKinds: ['planet', 'star', 'rocket', 'star'], groundKinds: ['rocket', 'dome', 'antenna', 'sign', 'cat', 'lamp', 'tower'],
    diffs: 10, time: 125, seed: 14114 },
  { name: 'Rainy Alley', place: 'Puddle Lane', backdrop: 'city', sun: 'none',
    sky: ['#5b7a99', '#9db8cc'], hill: '#6e8aa5', ground: '#54687e', groundDark: '#3f5064',
    skyKinds: ['cloud', 'cloud', 'bird', 'cloud'], groundKinds: ['house', 'lamp', 'umbrella', 'cat', 'sign', 'stall', 'dog'],
    diffs: 10, time: 125, seed: 15115 },
  { name: 'Cherry Garden', place: 'Petal Court', backdrop: 'hills', sun: 'sun',
    sky: ['#ffd6e8', '#fff0f6'], hill: '#f4a9c4', ground: '#8fce7e', groundDark: '#6cae5e',
    skyKinds: ['cloud', 'bird', 'kite', 'cloud'], groundKinds: ['cherry', 'bench', 'lantern', 'cat', 'sign', 'tree', 'mushroom'],
    diffs: 11, time: 120, seed: 16116 },
  { name: 'Pirate Cove', place: 'Skullwater Bay', backdrop: 'sea', sun: 'sun',
    sky: ['#ffb36b', '#ffe3b3'], hill: '#7fb3d5', ground: '#2e86ab', groundDark: '#1f618d',
    skyKinds: ['cloud', 'bird', 'balloon', 'eagle'], groundKinds: ['ship', 'palm', 'sign', 'cat', 'lamp', 'anchor', 'house'],
    diffs: 11, time: 120, seed: 17117 },
  { name: 'Clocktower Square', place: 'Ticktock Town', backdrop: 'city', sun: 'sun',
    sky: ['#a8d8ff', '#eaf6ff'], hill: '#d9b98a', ground: '#c9a06a', groundDark: '#a37f4c',
    skyKinds: ['cloud', 'bird', 'balloon', 'kite'], groundKinds: ['clocktower', 'house', 'lamp', 'stall', 'dog', 'sign', 'tree'],
    diffs: 12, time: 120, seed: 18118 },
];

const MUTATIONS = ['color', 'missing', 'detail', 'size', 'flip', 'shift', 'color', 'detail', 'extra', 'missing', 'flip', 'size'];

function makeProp(rng, kind, x, y, s) {
  return {
    kind, x, y, s,
    color: pick(rng, PROP_COLORS),
    color2: pick(rng, PROP_COLORS),
    flip: kind === 'sign' || kind === 'clocktower' ? false : rng() < 0.5,
    detail: intRange(rng, 0, 3),
    seed: intRange(rng, 1, 99999),
    hidden: false,
  };
}

function layoutProps(rng, scene) {
  const props = [];
  const skyX = shuffled(rng, [70, 175, 285, 400, 515]);
  scene.skyKinds.forEach((kind, i) => {
    props.push(makeProp(rng, kind, skyX[i] + range(rng, -14, 14), range(rng, 62, 150), range(rng, 0.75, 1.05)));
  });
  const rows = [
    { y: 356, s: 0.72, count: 5 },
    { y: 456, s: 0.98, count: 5 },
    { y: 544, s: 1.24, count: 4 },
  ];
  for (const row of rows) {
    const xs = shuffled(rng, [58, 152, 246, 344, 442, 538]).slice(0, row.count).sort((a, b) => a - b);
    for (const x of xs) {
      props.push(makeProp(rng, pick(rng, scene.groundKinds), x + range(rng, -10, 10), row.y + range(rng, -6, 6), row.s * range(rng, 0.9, 1.12)));
    }
  }
  // Ground sparkle: flowers, pebbles and tufts both panels share.
  const deco = [];
  for (let i = 0; i < 46; i++) {
    deco.push({
      x: range(rng, 16, PANEL_W - 16), y: range(rng, 330, PANEL_H - 12),
      r: range(rng, 2.5, 5.5), color: pick(rng, PROP_COLORS), seed: intRange(rng, 1, 9999),
    });
  }
  return { props, deco };
}

function cloneProps(props) {
  return props.map((p) => ({ ...p }));
}

function diffCenter(prop) {
  const skyKinds = ['cloud', 'bird', 'balloon', 'kite', 'star', 'planet', 'moonface', 'sunface', 'fish', 'turtle', 'eagle', 'rocket'];
  const lift = skyKinds.includes(prop.kind) ? 0 : 46 * prop.s;
  return { x: prop.x, y: prop.y - lift, r: Math.max(34, 52 * prop.s) };
}

export function buildLevel(index) {
  const scene = SCENES[index];
  const rng = mulberry32(scene.seed);
  const { props, deco } = layoutProps(rng, scene);
  const right = cloneProps(props);
  const order = shuffled(rng, props.map((_, i) => i));
  const types = shuffled(rng, MUTATIONS.slice());
  const diffs = [];
  for (let n = 0; n < scene.diffs; n++) {
    const type = types[n % types.length];
    if (type === 'extra') {
      const kind = pick(rng, ['cat', 'lantern', 'mushroom', 'bird', 'dog']);
      const added = makeProp(rng, kind, range(rng, 70, 530), pick(rng, [448, 540]), range(rng, 0.8, 1.05));
      right.push(added);
      diffs.push({ id: n, type, ...diffCenter(added), found: false });
      continue;
    }
    const target = right[order[n]];
    if (type === 'color') {
      let next = pick(rng, PROP_COLORS);
      if (next === target.color) next = PROP_COLORS[(PROP_COLORS.indexOf(next) + 5) % PROP_COLORS.length];
      target.color = next;
    } else if (type === 'missing') {
      target.hidden = true;
    } else if (type === 'detail') {
      target.detail = (target.detail + intRange(rng, 1, 3)) % 4;
    } else if (type === 'size') {
      target.s = target.s * (rng() < 0.5 ? 1.38 : 0.68);
    } else if (type === 'flip') {
      if (target.kind === 'sign' || target.kind === 'clocktower') {
        target.detail = (target.detail + 2) % 4;
      } else {
        target.flip = !target.flip;
      }
    } else if (type === 'shift') {
      target.x += target.x < PANEL_W / 2 ? 52 : -52;
    }
    diffs.push({ id: n, type, ...diffCenter(props[order[n]]), found: false });
    if (type === 'shift') diffs[n].x = (props[order[n]].x + target.x) / 2;
  }
  return { index, scene, left: props, right, deco, diffs };
}
