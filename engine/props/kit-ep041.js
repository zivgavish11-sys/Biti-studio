// Media pro 2026-12-10 — kit for ep041-fallradar ("ככה תדעו שהיא נפלה, גם כשאתם לא בבית. ובלי מצלמה."). Fresh world: a RENOVATED walk-in shower bathroom at night
// (not the ep033 old blue-tiled bath) + a slice of the hallway with a plug-in night light and the bedroom door — dark, a little steam, one warm vanity light.
//  buildings/nightBath41 · robots/radarBox41 (ORIGINAL small wall/ceiling radar sensor — white rounded square, no logo; x-ray: antenna patch array + chip).
// Pairs with people/mannequin-elder (+ fx-ep033 elderPose) and pro/smartphone. FX: fx-ep041.js (+ fx-radar.js waveFan). Our own work → CC0. Export: PORT=8797 python3 tools/make_props.py 41
import {THREE, R, tex, tiles, planks, mesh, at, grp, RB, B, cyl, sph, spot, sc, tube, plane, lathe, lampShade} from './kitlib.js';

const bigTile = (a, b, rep) => tex((c, w, h) => { c.fillStyle = '#5b5e62'; c.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * w / 2 + 1, y * h / 2 + 1, w / 2 - 2, h / 2 - 2);
  for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${.03 + (i % 5) / 100})`; c.fillRect(x * w / 2 + (i * 37) % (w / 2), y * h / 2 + (i * 53) % (h / 2), 3, 1); } } }, 256, 256, rep);
const nightWin = () => tex((c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1226'); g.addColorStop(1, '#1d2744'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) { c.fillStyle = '#0e1528'; c.fillRect(i * 52, h * .45 + (i % 2) * 20, 46, h); } for (let i = 0; i < 18; i++) { c.fillStyle = i % 3 ? '#c9a466' : '#8ea6c8'; c.fillRect(8 + (i * 47) % 240, h * .55 + (i * 23) % 90, 5, 6); } }, 256, 256);
const K = { floor: R(0xffffff, .6, 0, {map: bigTile('#8b8a86', '#858480', [3, 3])}), wallT: R(0xffffff, .35, 0, {map: bigTile('#d9d6d0', '#d2cfc8', [3, 2])}), wall: R(0xe6e1d8, .9), ceil: R(0xdedad2, .95),
  showerFloor: R(0xffffff, .7, 0, {map: bigTile('#6f6e6b', '#6a6966', [4, 4])}), glass: R(0xc9dbe6, .05, .1, {transparent: true, opacity: .14, depthWrite: false}), chrome: R(0xd5d9dd, .15, .95), black: R(0x1b1c1f, .4, .3),
  oak: R(0x9b7048, .55), sink: R(0xf4f2ee, .25), mirror: R(0x9aa6b0, .05, .9), towel: R(0xe9e1d2, .98), towel2: R(0x4f6fe0, .98), mat: R(0x8a8f96, .98), seat: R(0xf0eee9, .4),
  door: R(0xf1ede6, .55), doorFrame: R(0xe9e4dc, .5), bed: R(0xd8d3c8, .95), bedB: R(0x6c7a8c, .95), night: R(0xfff0d0, .4), sky: R(0xffffff, 1, 0, {map: nightWin()}),
  // radar box
  shell: R(0xf3f2ef, .35), shellG: R(0xf3f2ef, .3, 0, {transparent: true, opacity: 1}), back: R(0xdedbd5, .5), pcb: R(0x2f5d3a, .6), gold: R(0xc9a64a, .3, .8), chip: R(0x1b1d20, .3, .4), led: R(0x8ea6ff, .45), mount: R(0xcfcac2, .5) };

/** **buildings/nightBath41** — renovated bathroom at night, 3.4 × 2.6 m, 2.6 m high (cutaway: front + right open; back wall + left wall + ceiling slab at the back).
 * Left: **walk-in shower** (1.2 × 1.1 m) with a frameless glass 'showerGlass', rain head 'showerHead' + hand shower, chrome **'grabBar'**, fold-down 'showerSeat', low 'showerFloor' + linear drain.
 * Back: oak floating 'vanity' + 'sink' + 'mirror' with a warm strip light (spot **vanityLight**: add a dim warm PointLight), small night 'window'. Right back: 'towelRail' with towels. Floor: large matte tiles, 'bathMat'.
 * Front-right: the 'hallway' slice (door frame open, plug-in **'nightLight'** at 0.3 m, spot nightLightSpot) and the ajar 'bedroomDoor' with a 'bed' glimpse.
 * Radar mounts: spot **wallMount** (back wall, 2.0 m, between shower and vanity; facing +z) and **ceilingMount** (centre ceiling, facing down) — place robots/radarBox41 with the same position + quaternion.
 * Spots: **fallSpot** (floor between shower and vanity, where she ends up), **showerSpot** (standing in the shower), **doorSpot** (hall entry), eyeSpot (1.5 m, front), highSpot (high corner view), wideSpot. */
export function nightBath41() {
  const g = grp('nightBath41'), W = 3.4, D = 2.6, H = 2.6, z0 = -D / 2, x0 = -W / 2;
  g.add(B(W, .04, D, K.floor, 0, -.02, 0, 'floor'));
  g.add(B(W, .12, D, K.wall, 0, H + .06, 0, 'ceiling')); g.getObjectByName('ceiling').visible = true;
  const wb = grp('wallBack'); g.add(wb); wb.add(B(W, H, .1, K.wall, 0, H / 2, z0 - .05), B(W, H - .02, .01, K.wallT, 0, H / 2, z0 + .005, 'tilesBack'));
  g.add(B(.1, H, D, K.wall, x0 - .05, H / 2, 0, 'wallLeft'), at(B(.01, H - .02, D, K.wallT, 0, 0, 0, 'tilesLeft'), x0 + .005, H / 2, 0));
  // walk-in shower (left back)
  const sh = grp('shower'); at(sh, x0 + .62, 0, z0 + .58); g.add(sh);
  sh.add(B(1.2, .02, 1.12, K.showerFloor, 0, .005, 0, 'showerFloor'), B(.8, .006, .04, K.black, 0, .016, .5, 'drain'));
  const gl = at(plane(1.1, 2.0, K.glass, 'showerGlass'), .62, 1.02, .05, 0, Math.PI / 2, 0); sh.add(gl); sh.add(B(.02, 2.0, .02, K.chrome, .62, 1.02, .6), B(.02, .02, .9, K.chrome, .62, 2.02, .15));
  sh.add(at(cyl(.12, .12, .015, K.chrome, 'showerHead', 32), 0, 2.15, -.1), B(.02, .02, .45, K.chrome, 0, 2.2, -.33), B(.02, 1.0, .02, K.chrome, -.4, 1.1, -.55, 'riser'), at(cyl(.025, .03, .22, K.chrome, 'handShower', 16), -.4, 1.3, -.5, .3, 0, 0));
  sh.add(B(.04, .04, .6, K.chrome, -.58, .95, 0, 'grabBar'), B(.04, .06, .04, K.chrome, -.58, .95, -.3), B(.04, .06, .04, K.chrome, -.58, .95, .3));
  sh.add(B(.36, .03, .4, K.seat, -.4, .46, .1, 'showerSeat'), B(.03, .2, .03, K.chrome, -.56, .36, .1));
  sh.add(spot('showerSpot', .05, 0, .05));
  // vanity + mirror + window (back right)
  const va = grp('vanity'); at(va, .55, 0, z0 + .26); g.add(va); va.add(B(1.0, .42, .48, K.oak, 0, .62, 0, 'cabinet'), RB(.98, .1, .46, .03, K.sink, 0, .87, .01, 'sink'), B(.03, .14, .03, K.chrome, 0, .98, -.15, 'tap'));
  va.add(B(.8, .9, .02, K.mirror, 0, 1.55, -.22, 'mirror'), B(.8, .025, .03, K.night, 0, 2.02, -.2, 'vanityStrip')); va.add(spot('vanityLight', 0, 1.95, .1));
  const wi = grp('window'); at(wi, 1.35, 1.75, z0 - .02); g.add(wi); wi.add(at(plane(.5, .6, K.sky, 'windowView'), 0, 0, -.03), B(.56, .03, .06, K.chrome, 0, .31, 0), B(.56, .03, .06, K.chrome, 0, -.31, 0), B(.03, .6, .06, K.chrome, -.27, 0, 0), B(.03, .6, .06, K.chrome, .27, 0, 0));
  const tr = grp('towelRail'); at(tr, W / 2 - .25, 0, z0 + .05); g.add(tr); for (let i = 0; i < 5; i++) tr.add(B(.5, .02, .02, K.chrome, 0, .8 + i * .18, 0)); tr.add(B(.42, .6, .04, K.towel, 0, 1.25, .04, 'towel'), B(.3, .4, .045, K.towel2, .05, 1.15, .07, 'towel2'));
  g.add(RB(.7, .012, .45, .01, K.mat, .1, .006, .1, 'bathMat'));
  // hallway slice (front right) with night light + bedroom door
  const hw = grp('hallway'); at(hw, W / 2 + .5, 0, .6); g.add(hw);
  hw.add(B(1.0, .04, 2.4, R(0xffffff, .55, 0, {map: planks('#8f6b4a', '#5a3a22', [2, 3])}), 0, -.02, 0, 'hallFloor'), B(.08, H, .08, K.doorFrame, -.5, H / 2, -.5), B(.08, H, .08, K.doorFrame, -.5, H / 2, .5));
  hw.add(B(.1, H, 2.4, K.wall, .55, H / 2, 0, 'hallWall'));
  const nl = grp('nightLight'); at(nl, .49, .3, -.2); hw.add(nl); nl.add(RB(.04, .08, .06, .015, K.door), at(sph(.025, K.night, 'nightLightGlow', 16, 10), -.02, 0, 0)); hw.add(spot('nightLightSpot', .4, .32, -.2));
  const bd = grp('bedroomDoor'); at(bd, .5, 0, .9); hw.add(bd); bd.add(B(.04, 2.05, .82, K.door, 0, 1.025, .41)); bd.rotation.y = -.7;
  const bed = grp('bed'); at(bed, 1.6, 0, 1.7); hw.add(bed); bed.add(B(1.6, .45, 2.0, K.bed, 0, .225, 0), B(1.6, .15, 1.4, K.bedB, 0, .5, .3), B(1.6, .9, .08, K.oak, 0, .45, -1.0));
  g.add(spot('wallMount', -.25, 2.0, z0 + .02), spot('ceilingMount', 0, H - .005, -.1), spot('fallSpot', -.05, 0, .25), spot('doorSpot', W / 2 + .3, 0, .6),
    spot('eyeSpot', .3, 1.5, 2.6), spot('highSpot', 1.4, 2.3, 1.2), spot('wideSpot', 1.6, 2.0, 3.6));
  g.getObjectByName('ceilingMount').rotation.x = Math.PI / 2;   // +z of the spot points down
  return g;
}

/** **robots/radarBox41** — ORIGINAL small radar fall sensor: white rounded square 12 × 12 × 3.2 cm on a slim 'mount' plate, faces +z. Front 'faceplate' (matte, a soft groove ring),
 * light-blue status **'led'** dot, side 'cable'. X-ray: fade **'shell'** + 'faceplate' → 'board' (green PCB) with the antenna array **'patch0..15'** (gold, 4×4) + radar **'chip'** + 'cpu'. Spot **'radarSpot'** = wave origin (front centre). */
export function radarBox41() {
  const g = grp('radarBox41'); g.add(RB(.13, .13, .008, .004, K.mount, 0, 0, -.019, 'mount'));
  g.add(RB(.12, .12, .028, .018, K.shellG, 0, 0, 0, 'shell'), RB(.112, .112, .004, .014, K.shell, 0, 0, .0135, 'faceplate'));
  g.add(at(mesh(new THREE.TorusGeometry(.04, .0012, 6, 48), K.back, 'groove'), 0, 0, .0158), at(cyl(.003, .003, .002, K.led, 'led', 12), .04, -.045, .016, Math.PI / 2));
  g.add(tube([[.06, -.04, -.01], [.075, -.06, -.012], [.08, -.15, -.015]], .0025, K.mount, 'cable'));
  const bo = grp('board'); at(bo, 0, 0, .002); g.add(bo); bo.add(B(.1, .1, .0016, K.pcb));
  for (let i = 0; i < 16; i++) bo.add(B(.009, .009, .0006, K.gold, (i % 4 - 1.5) * .017 - .012, (Math.floor(i / 4) - 1.5) * .017 + .008, .0012, 'patch' + i));
  bo.add(B(.016, .016, .002, K.chip, .035, -.025, .0018, 'chip'), B(.012, .012, .002, K.chip, .035, .02, .0018, 'cpu'));
  g.add(spot('radarSpot', 0, 0, .02));
  return g;
}

export const KITX = {'buildings/nightBath41': nightBath41, 'robots/radarBox41': radarBox41};
