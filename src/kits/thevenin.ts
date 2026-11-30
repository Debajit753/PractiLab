import { fmtOhms, range, supplyArrows } from './common';
import type { KitDef, Pt, QueryContext, TraceDef } from './types';

/**
 * Thevenin's theorem trainer, laid out like the college kit (turned to landscape):
 * digital meters at the top, the LOAD RESISTOR box in the middle, and two
 * sections underneath: the given LINEAR CIRCUIT on the left and THEVENIN'S
 * EQUIVALENT CIRCUIT on the right.
 *
 *  Linear circuit:  INPUT + ── R1 ──N── R3 ── A ── + [mA] −       load RL goes between the
 *                                   R2          (V)  │            yellow sockets beside "−"
 *                   INPUT − ────────G────────── B ───┴── RL ──    and at the bottom (B side)
 *
 *  Equivalent:      VTH + ── RTH ── A' ── + [mA] −      same pair of RL sockets (B' side)
 *                   VTH − ──────────────────────────
 *
 * The milliammeter goes in the dashed gap of the (mA) symbol (the gap is open
 * until a meter or cord bridges it), and the load box goes across the RL sockets.
 */
/** R1, R2 and R3 as printed on the kit. They give Rth = R3 + R1||R2 = 215 Ω, as in the lab record. */
export const TH = { R1: 500, R2: 150, R3: 100, VMAX: 12, RL_MAX: 500, RTH_MAX: 1000 };

const powered = (q: QueryContext) => q.bridged('outP', 'inP') && q.bridged('outN', 'inN');
const loadOn = (q: QueryContext, a: string, b: string) =>
  (q.bridged(a, 'L1') && q.bridged(b, 'L2')) || (q.bridged(a, 'L2') && q.bridged(b, 'L1'));
/** Source replaced by a short and the supply applied at A-B instead (to measure Rth). */
const testing = (q: QueryContext) => q.sameNet('inP', 'inN') && !powered(q);
/** The given network and the equivalent circuit joined by cords (e.g. RL plugged into both). */
export const circuitsJoined = (q: QueryContext) =>
  q.bridged('A', 'Aeq') || q.bridged('B', 'Beq') || q.bridged('A', 'Beq') || q.bridged('B', 'Aeq');

const RT = 533; // top row of sockets
const RB = 757; // bottom row of sockets
const line = (...points: Pt[]): TraceDef => ({ points });
const dashed = (...points: Pt[]): TraceDef => ({ points, dashed: true });

export const theveninKit: KitDef = {
  id: 'thevenin',
  width: 1400,
  height: 860,
  face: '#fbfbf8',
  defaultDigital: true,
  title: ["VERIFICATION OF THEVENIN'S THEOREM TRAINER"],
  sockets: [
    { id: 'Vp', x: 265, y: 465, color: 'red', name: 'Voltmeter +' },
    { id: 'Vn', x: 425, y: 465, color: 'black', name: 'Voltmeter −' },
    { id: 'Ap', x: 1032, y: 465, color: 'red', name: 'Milliammeter +' },
    { id: 'An', x: 1192, y: 465, color: 'black', name: 'Milliammeter −' },

    { id: 'L1', x: 791, y: 172, color: 'yellow', name: 'LOAD RESISTOR top socket' },
    { id: 'L2', x: 791, y: 290, color: 'yellow', name: 'LOAD RESISTOR bottom socket' },

    { id: 'outP', x: 325, y: RT, color: 'red', name: 'DC OUTPUT +' },
    { id: 'outN', x: 325, y: RB, color: 'black', name: 'DC OUTPUT −' },
    { id: 'inP', x: 418, y: RT, color: 'red', name: 'INPUT +' },
    { id: 'inN', x: 418, y: RB, color: 'black', name: 'INPUT −' },
    { id: 'N', x: 556, y: RT, color: 'red', name: 'red node between R1, R2 and R3' },
    { id: 'G', x: 556, y: RB, color: 'black', name: 'black socket under R2' },
    { id: 'A', x: 688, y: RT, color: 'red', name: 'terminal A (top of the V symbol)' },
    { id: 'B', x: 688, y: RB, color: 'black', name: 'terminal B (bottom of the V symbol)' },
    { id: 'P1', x: 745, y: RT, color: 'red', name: 'red + socket of the mA symbol (linear circuit)' },
    { id: 'M1', x: 885, y: RT, color: 'black', name: 'black − socket of the mA symbol (linear circuit)' },
    { id: 'RLx', x: 885, y: 470, color: 'yellow', name: 'yellow RL socket next to the − socket (linear circuit)' },
    { id: 'RLy', x: 885, y: RB, color: 'yellow', name: 'yellow RL socket at the bottom (linear circuit, B side)' },

    { id: 'VTHp', x: 980, y: RT, color: 'red', name: 'VTH input + (0-12VDC)' },
    { id: 'VTHn', x: 980, y: RB, color: 'black', name: 'VTH input − (0-12VDC)' },
    { id: 'Aeq', x: 1134, y: RT, color: 'red', name: "equivalent terminal A' (red + socket)" },
    { id: 'M2', x: 1268, y: RT, color: 'black', name: 'black − socket of the mA symbol (equivalent circuit)' },
    { id: 'RLx2', x: 1268, y: 470, color: 'yellow', name: 'yellow RL socket next to the − socket (equivalent circuit)' },
    { id: 'RLy2', x: 1268, y: RB, color: 'yellow', name: "yellow RL socket at the bottom (equivalent circuit, B' side)" },
  ],
  resistors: [
    { id: 'R1', a: 'inP', b: 'N', ohms: TH.R1, from: [452, RT], to: [522, RT] },
    { id: 'R3', a: 'N', b: 'A', ohms: TH.R3, from: [590, RT], to: [654, RT] },
    { id: 'R2', a: 'N', b: 'G', ohms: TH.R2, from: [556, 590], to: [556, 700] },
  ],
  pots: [
    { id: 'RL', a: 'L1', b: 'L2', knob: 'KRL', min: 1, from: [791, 208], to: [791, 254] },
    { id: 'RTH', a: 'VTHp', b: 'Aeq', knob: 'KRTH', min: 5, from: [1014, RT], to: [1100, RT] },
  ],
  zigzags: [
    // printed RL symbols: where the load goes
    { from: [885, 585], to: [885, 705], arrow: true },
    { from: [1268, 585], to: [1268, 705], arrow: true },
  ],
  hardNets: [
    ['inN', 'G', 'B', 'RLy'],
    ['A', 'P1'],
    ['M1', 'RLx'],
    ['VTHn', 'Beq', 'RLy2'],
    ['M2', 'RLx2'],
  ],
  boxes: [{ x: 606, y: 108, w: 244, h: 218, label: 'LOAD RESISTOR', solid: true }],
  traces: [
    // meter terminals to the meters
    line([265, 400], [265, 443]),
    line([425, 400], [425, 443]),
    line([1032, 400], [1032, 443]),
    line([1192, 400], [1192, 443]),
    // DC supply, output to input (dashed), input to R1
    ...supplyArrows(195, 659, 325, RT, RB),
    dashed([347, RT], [396, RT]),
    dashed([347, RB], [396, RB]),
    line([440, RT], [452, RT]),
    line([522, RT], [534, RT]),
    // R3 and R2
    line([578, RT], [590, RT]),
    line([654, RT], [666, RT]),
    line([556, 555], [556, 590]),
    line([556, 700], [556, 735]),
    // black line along the bottom (INPUT - to B to the RL socket)
    line([440, RB], [666, RB]),
    line([710, RB], [863, RB]),
    // V symbol between A and B
    dashed([688, 555], [688, 623]),
    dashed([688, 667], [688, 735]),
    // A to the mA symbol and on to the black socket, then the RL tap
    line([710, RT], [723, RT]),
    line([767, RT], [793, RT]),
    dashed([837, RT], [863, RT]),
    line([885, 511], [885, 492]),
    // equivalent circuit: VTH source (battery symbol), RTH, A', mA symbol
    line([980, 555], [980, 618]),
    line([962, 618], [998, 618]),
    line([970, 634], [990, 634]),
    line([980, 634], [980, 735]),
    line([1002, RT], [1014, RT]),
    line([1100, RT], [1112, RT]),
    line([1156, RT], [1174, RT]),
    dashed([1218, RT], [1246, RT]),
    line([1268, 511], [1268, 492]),
    line([1002, RB], [1246, RB]),
  ],
  dots: [
    [556, RB],
    [980, RB],
  ],
  texts: [
    { x: 345, y: 478, text: '12 V', size: 19, weight: 700 },
    { x: 1112, y: 478, text: '30 mA', size: 19, weight: 700 },
    { x: 265, y: 500, text: '+', size: 22, weight: 700 },
    { x: 425, y: 500, text: '−', size: 22, weight: 700 },
    { x: 1032, y: 500, text: '+', size: 22, weight: 700 },
    { x: 1192, y: 500, text: '−', size: 22, weight: 700 },

    { x: 653, y: 359, text: 'OFF', size: 17, weight: 700 },
    { x: 653, y: 492, text: 'ON', size: 17, weight: 700 },
    { x: 780, y: 462, text: 'MAINS', size: 17, weight: 700 },
    { x: 668, y: 303, text: `0-${fmtOhms(TH.RL_MAX)}`, size: 15, weight: 700 },

    { x: 325, y: 505, text: '+', size: 24, weight: 700 },
    { x: 325, y: 800, text: '−', size: 24, weight: 700 },
    { x: 325, y: 645, text: 'DC OUTPUT', size: 14, weight: 700 },
    { x: 418, y: 645, text: 'INPUT', size: 14, weight: 700 },
    { x: 487, y: 505, text: 'R1', size: 18, weight: 700 },
    { x: 487, y: 568, text: fmtOhms(TH.R1), size: 17, weight: 700 },
    { x: 622, y: 505, text: 'R3', size: 18, weight: 700 },
    { x: 622, y: 568, text: fmtOhms(TH.R3), size: 17, weight: 700 },
    { x: 580, y: 640, text: 'R2', size: 18, weight: 700, anchor: 'start' },
    { x: 580, y: 664, text: fmtOhms(TH.R2), size: 17, weight: 700, anchor: 'start' },
    { x: 688, y: 505, text: 'A', size: 24, weight: 800 },
    { x: 688, y: 800, text: 'B', size: 24, weight: 800 },
    { x: 760, y: 568, text: '+', size: 22, weight: 700 },
    { x: 910, y: 568, text: '−', size: 22, weight: 700 },
    { x: 920, y: 650, text: 'RL', size: 20, weight: 800, anchor: 'start' },
    { x: 470, y: 805, text: 'LINEAR CIRCUIT', size: 17, weight: 800 },

    { x: 962, y: 520, text: '+', size: 22, weight: 700, anchor: 'end' },
    { x: 962, y: 750, text: '−', size: 22, weight: 700, anchor: 'end' },
    { x: 964, y: 690, text: '0-12VDC', size: 13, weight: 700, anchor: 'end' },
    { x: 1066, y: 512, text: 'RTH', size: 15, weight: 800 },
    { x: 1134, y: 505, text: "A'", size: 22, weight: 800 },
    { x: 945, y: 806, text: "B'", size: 22, weight: 800, anchor: 'end' },
    { x: 1160, y: 568, text: '+', size: 22, weight: 700 },
    { x: 1292, y: 568, text: '−', size: 22, weight: 700 },
    { x: 1296, y: 650, text: 'RL', size: 20, weight: 800, anchor: 'start' },
    { x: 1135, y: 805, text: "THEVENIN'S EQUIVALENT CIRCUIT", size: 17, weight: 800 },
  ],
  symbols: [
    { kind: 'V', x: 688, y: 645 },
    { kind: 'mA', x: 815, y: RT },
    { kind: 'mA', x: 1196, y: RT },
  ],
  meters: [
    { id: 'VM', kind: 'V', cx: 345, cy: 262, plus: 'Vp', minus: 'Vn', ranges: [range(12, 'V', 6, 10), range(2, 'V', 4, 10)] },
    { id: 'AM', kind: 'A', cx: 1112, cy: 262, plus: 'Ap', minus: 'An', ranges: [range(30, 'mA', 6, 10)] },
  ],
  knobs: [
    { id: 'K1', x: 195, y: 659, max: TH.VMAX, label: ['VOLTAGE CONTROL', `0-${TH.VMAX}V DC`] },
    { id: 'KRL', x: 668, y: 232, max: TH.RL_MAX, step: 5, initial: 200, label: [], name: 'Load RL' },
    { id: 'KRTH', x: 1130, y: 650, max: TH.RTH_MAX, step: 5, initial: 500, label: ['RTH'], readout: 'Ω' },
  ],
  supplies: [{ id: 'S1', plus: 'outP', minus: 'outN', knobs: ['K1'], maxV: TH.VMAX, rint: 0.05 }],
  fuseA: 0.2,
  mains: { led: [780, 420], toggle: [653, 420] },
  voltageMeasurements: [
    { key: 'Vs', label: 'supply voltage Vs', pair: ['inP', 'inN'], when: powered },
    { key: 'Vs', label: 'supply voltage Vs', pair: ['outP', 'outN'], when: powered },
    { key: 'VL', label: 'load voltage VL (given network)', pair: ['A', 'B'], when: (q) => powered(q) && loadOn(q, 'A', 'B') },
    { key: 'VL', label: 'load voltage VL (given network)', pair: ['L1', 'L2'], when: (q) => powered(q) && loadOn(q, 'A', 'B') },
    {
      key: 'Vth',
      label: 'open-circuit voltage Vth across A-B',
      pair: ['A', 'B'],
      when: (q) => powered(q) && !q.bridged('A', 'B'),
    },
    { key: 'Vt', label: 'test voltage across A-B (source shorted)', pair: ['A', 'B'], when: testing },
    {
      key: 'Vt',
      label: 'test voltage across A-B (source shorted)',
      pair: ['outP', 'outN'],
      when: (q) => testing(q) && q.bridged('outP', 'A'),
    },
    // The equivalent circuit has no source of its own: DC OUTPUT is set to Vth and fed to the VTH sockets.
    { key: 'Veq', label: 'VTH source setting', pair: ['VTHp', 'VTHn'] },
    { key: 'Veq', label: 'VTH source setting', pair: ['outP', 'outN'], when: (q) => !powered(q) && !testing(q) },
    { key: 'VLe', label: 'load voltage on the equivalent circuit', pair: ['Aeq', 'Beq'], when: (q) => loadOn(q, 'Aeq', 'Beq') },
    { key: 'VLe', label: 'load voltage on the equivalent circuit', pair: ['L1', 'L2'], when: (q) => loadOn(q, 'Aeq', 'Beq') },
  ],
  currentMeasurements: [
    { key: 'IL', label: 'load current IL (given network)', pair: ['A', 'L1'], when: (q) => powered(q) && q.bridged('B', 'L2') },
    { key: 'IL', label: 'load current IL (given network)', pair: ['L2', 'B'], when: (q) => powered(q) && q.bridged('A', 'L1') },
    { key: 'IN', label: 'short-circuit current IN (A-B shorted by the meter)', pair: ['A', 'B'], when: powered },
    {
      key: 'It',
      label: 'test current into A-B (source shorted)',
      pair: ['outP', 'A'],
      when: (q) => testing(q) && q.bridged('outN', 'B'),
    },
    {
      key: 'It',
      label: 'test current into A-B (source shorted)',
      pair: ['B', 'outN'],
      when: (q) => testing(q) && q.bridged('outP', 'A'),
    },
    { key: 'ILe', label: "load current IL' (equivalent circuit)", pair: ['Aeq', 'L1'], when: (q) => q.bridged('Beq', 'L2') },
    { key: 'ILe', label: "load current IL' (equivalent circuit)", pair: ['L2', 'Beq'], when: (q) => q.bridged('Aeq', 'L1') },
  ],
  solution: [
    ['outP', 'inP'],
    ['outN', 'inN'],
    ['Ap', 'P1'],
    ['An', 'M1'],
    ['L1', 'RLx'],
    ['L2', 'RLy'],
    ['Vp', 'A'],
    ['Vn', 'B'],
  ],
};

for (const list of [theveninKit.voltageMeasurements, theveninKit.currentMeasurements]) {
  for (const m of list) {
    const when = m.when;
    m.when = (q) => !circuitsJoined(q) && (when ? when(q) : true);
  }
}

export function theveninTheory(vs: number) {
  const vth = (vs * TH.R2) / (TH.R1 + TH.R2);
  const rth = TH.R3 + (TH.R1 * TH.R2) / (TH.R1 + TH.R2);
  return { vth, rth, inorton: vth / rth };
}
