import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const read = async name => JSON.parse(await readFile(new URL('../fixtures/' + name, import.meta.url), 'utf8'));

const topology = await read('meters.json');
const pilot = await read('pilot.json');
test('校准、设备、物理测点都可从试投资料定位', () => {
  const devices = new Map(topology.meters.map(m => [m.device, m]));
  assert(topology.points.every(p => p.candidates.every(d => devices.has(d))));
  const frame = pilot.events.find(e => e.kind === 'segments');
  const device = devices.get(frame.device);
  assert.equal(frame.calibration, device.calibration);
  assert(frame.minRaw / frame.scaleDenominator >= device.rangeA[0]);
  assert(frame.maxRaw / frame.scaleDenominator <= device.rangeA[1]);
  assert(topology.gateways.some(g => g.channels === 1));
});
test('设备采用回报在新版首批样本之后到达', () => {
  const applied = pilot.events.find(e => e.kind === 'applied');
  assert(pilot.events.some(e => e.device === applied.device && e.rev === applied.rev && e.seq >= applied.fromSampleSeq && e.arrives < applied.arrives));
});
