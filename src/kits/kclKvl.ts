import { supplyArrows } from './common';
import type { KitDef, Pt, TraceDef } from './types';

/**
 * "Verification of Kirchhoff's Law Apparatus", laid out like the college kit.
 *
 * Electrically: INPUT + feeds two parallel branches.
 *  Branch A: A0 -R1 50 ohm- A1 -R2 100 ohm- A2 ... Pa
 *  Branch B: B0 -R3 220 ohm- B1 -R4 330 ohm- B2 ... Pb
 * Each branch has three yellow sockets, and the resistors are joined to them by
 * printed tracks. The dashed gap at the end of a branch (A2 to Pa, B2 to Pb) is
 * open until the student bridges it with a cord or puts the milliammeter in.
 * Both branches meet at the red sockets Pa, Pb and Mp; the (mA) symbol sits
 * between Mp and the black socket Mn, which returns to INPUT -.
 */

const RT = 510; // red row (output, input, junction)
const RB = 690; // black row
const YA = 455; // branch A sockets
const YB = 630; // branch B sockets
const X = { out: 240, inp: 337, jn: 431, b0: 485, b1: 615, b2: 775, end: 865, mp: 935, sym: 1010, mn: 1090 };

const line = (...points: Pt[]): TraceDef => ({ points });
const dashed = (...points: Pt[]): TraceDef => ({ points, dashed: true });

export const kclKvlKit: KitDef = {
  id: 'kcl-kvl',
  width: 1200,
  height: 800,
  face: '#fbfbf8',
  title: ["VERIFICATION OF KIRCHHOFF'S LAW APPARATUS"],
  sockets: [
    { id: 'Vp', x: 622, y: 190, color: 'red', name: 'Voltmeter +' },
    { id: 'Vn', x: 622, y: 335, color: 'black', name: 'Voltmeter −' },
    { id: 'Ap', x: 715, y: 190, color: 'red', name: 'Milliammeter +' },
    { id: 'An', x: 715, y: 335, color: 'black', name: 'Milliammeter −' },

    { id: 'outP', x: X.out, y: RT, color: 'red', name: 'OUTPUT +' },
    { id: 'outN', x: X.out, y: RB, color: 'black', name: 'OUTPUT −' },
    { id: 'inP', x: X.inp, y: RT, color: 'red', name: 'INPUT +' },
    { id: 'inN', x: X.inp, y: RB, color: 'black', name: 'INPUT −' },
    { id: 'J1', x: X.jn, y: RT, color: 'red', name: 'red junction (top of V symbol)' },
    { id: 'J2', x: X.jn, y: RB, color: 'black', name: 'black junction (bottom of V symbol)' },

    { id: 'A0', x: X.b0, y: YA, color: 'yellow', name: 'first yellow socket of branch A (before R1)' },
    { id: 'A1', x: X.b1, y: YA, color: 'yellow', name: 'middle yellow socket of branch A (between R1 and R2)' },
    { id: 'A2', x: X.b2, y: YA, color: 'yellow', name: 'last yellow socket of branch A (after R2)' },
    { id: 'Pa', x: X.end, y: YA, color: 'red', name: 'red socket at the end of branch A' },
    { id: 'B0', x: X.b0, y: YB, color: 'yellow', name: 'first yellow socket of branch B (before R3)' },
    { id: 'B1', x: X.b1, y: YB, color: 'yellow', name: 'middle yellow socket of branch B (between R3 and R4)' },
    { id: 'B2', x: X.b2, y: YB, color: 'yellow', name: 'last yellow socket of branch B (after R4)' },
    { id: 'Pb', x: X.end, y: 565, color: 'red', name: 'red socket at the end of branch B' },

    { id: 'Mp', x: X.mp, y: RT, color: 'red', name: 'red socket (left of mA symbol)' },
    { id: 'Mn', x: X.mn, y: RT, color: 'black', name: 'black socket (right of mA symbol)' },
  ],
  resistors: [
    { id: 'R1', a: 'A0', b: 'A1', ohms: 50, from: [517, YA], to: [583, YA] },
    { id: 'R2', a: 'A1', b: 'A2', ohms: 100, from: [647, YA], to: [743, YA] },
    { id: 'R3', a: 'B0', b: 'B1', ohms: 220, from: [517, YB], to: [583, YB] },
    { id: 'R4', a: 'B1', b: 'B2', ohms: 330, from: [647, YB], to: [743, YB] },
  ],
  hardNets: [
    ['inP', 'J1', 'A0', 'B0'],
    ['inN', 'J2', 'Mn'],
    ['Pa', 'Pb', 'Mp'],
  ],
  traces: [
    // meter terminals to the meters
    line([340, 190], [600, 190]),
    line([340, 335], [600, 335]),
    line([737, 190], [960, 190]),
    line([737, 335], [960, 335]),
    // supply: knob to the output sockets, then output to input (dashed) to the junction
    ...supplyArrows(140, 600, X.out, RT, RB),
    dashed([262, RT], [315, RT]),
    line([359, RT], [409, RT]),
    dashed([262, RB], [315, RB]),
    line([359, RB], [409, RB]),
    // junction to both branches
    line([453, RT], [X.b0, RT]),
    line([X.b0, 477], [X.b0, 608]),
    // voltmeter symbol
    dashed([X.jn, 532], [X.jn, 578]),
    dashed([X.jn, 622], [X.jn, 668]),
    // resistors to their sockets
    line([507, YA], [517, YA]),
    line([583, YA], [593, YA]),
    line([637, YA], [647, YA]),
    line([743, YA], [753, YA]),
    line([507, YB], [517, YB]),
    line([583, YB], [593, YB]),
    line([637, YB], [647, YB]),
    line([743, YB], [753, YB]),
    // end of each branch: dashed gap to the red socket
    dashed([797, YA], [843, YA]),
    dashed([797, YB], [X.end, YB]),
    line([X.end, YB], [X.end, 587]),
    // branches join, then go to the mA symbol
    line([X.end, 477], [X.end, 543]),
    line([X.end, RT], [913, RT]),
    line([957, RT], [988, RT]),
    dashed([1032, RT], [1068, RT]),
    // return from the black mA socket along the bottom
    line([X.mn, 532], [X.mn, RB], [453, RB]),
  ],
  dots: [
    [X.b0, RT],
    [X.end, RT],
  ],
  texts: [
    { x: 622, y: 268, text: '5 V', size: 19, weight: 700 },
    { x: 715, y: 268, text: '50 mA', size: 19, weight: 700 },
    { x: 622, y: 232, text: '+', size: 24, weight: 700 },
    { x: 622, y: 372, text: '−', size: 24, weight: 700 },
    { x: 715, y: 232, text: '+', size: 24, weight: 700 },
    { x: 715, y: 372, text: '−', size: 24, weight: 700 },
    { x: 262, y: 568, text: 'DC', size: 18, weight: 700 },
    { x: 262, y: 590, text: 'OUTPUT', size: 18, weight: 700 },
    { x: 262, y: 612, text: '0 - 5V', size: 18, weight: 700 },
    { x: 550, y: 427, text: 'R1', size: 18, weight: 700 },
    { x: 550, y: 487, text: '50Ω', size: 18, weight: 700 },
    { x: 695, y: 427, text: 'R2', size: 18, weight: 700 },
    { x: 695, y: 487, text: '100Ω', size: 18, weight: 700 },
    { x: 550, y: 602, text: 'R3', size: 18, weight: 700 },
    { x: 550, y: 662, text: '220Ω', size: 18, weight: 700 },
    { x: 695, y: 602, text: 'R4', size: 18, weight: 700 },
    { x: 695, y: 662, text: '330Ω', size: 18, weight: 700 },
    { x: 125, y: 155, text: 'OFF', size: 17, weight: 700 },
    { x: 125, y: 282, text: 'ON', size: 17, weight: 700 },
    { x: 125, y: 398, text: 'MAINS', size: 17, weight: 700 },
  ],
  symbols: [
    { kind: 'V', x: X.jn, y: 600 },
    { kind: 'mA', x: X.sym, y: RT },
  ],
  meters: [
    {
      id: 'VM',
      kind: 'V',
      cx: 400,
      cy: 255,
      plus: 'Vp',
      minus: 'Vn',
      ranges: [{ full: 5, unit: 'V', majors: 5, minorsPerMajor: 10, ohms: 1e6 }],
    },
    {
      id: 'AM',
      kind: 'A',
      cx: 925,
      cy: 255,
      plus: 'Ap',
      minus: 'An',
      ranges: [{ full: 50, unit: 'mA', majors: 5, minorsPerMajor: 10, ohms: 0.1 }],
    },
  ],
  knobs: [{ id: 'K1', x: 140, y: 600, max: 5, label: ['SET', 'VOLTS'] }],
  supplies: [{ id: 'S1', plus: 'outP', minus: 'outN', knobs: ['K1'], maxV: 5, rint: 0.05 }],
  fuseA: 0.2,
  mains: { led: [125, 350], toggle: [125, 215] },
  voltageMeasurements: [
    { key: 'Vs', label: 'supply voltage Vs', pair: ['J1', 'J2'] },
    { key: 'Vs', label: 'supply voltage Vs', pair: ['outP', 'outN'] },
    { key: 'VR1', label: 'voltage across R1', pair: ['A0', 'A1'] },
    { key: 'VR2', label: 'voltage across R2', pair: ['A1', 'A2'] },
    { key: 'VR3', label: 'voltage across R3', pair: ['B0', 'B1'] },
    { key: 'VR4', label: 'voltage across R4', pair: ['B1', 'B2'] },
  ],
  currentMeasurements: [
    { key: 'I', label: 'total current I', pair: ['Mp', 'Mn'] },
    { key: 'I', label: 'total current I', pair: ['outP', 'inP'] },
    { key: 'I', label: 'total current I', pair: ['inN', 'outN'] },
    { key: 'I1', label: 'branch A current I1', pair: ['A2', 'Pa'] },
    { key: 'I2', label: 'branch B current I2', pair: ['B2', 'Pb'] },
  ],
  solution: [
    ['outP', 'inP'],
    ['outN', 'inN'],
    ['Vp', 'J1'],
    ['Vn', 'J2'],
    ['A2', 'Pa'],
    ['B2', 'Pb'],
    ['Ap', 'Mp'],
    ['An', 'Mn'],
  ],
};
