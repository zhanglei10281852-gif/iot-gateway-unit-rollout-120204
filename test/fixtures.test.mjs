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
const extra = await read('branch-editor.json');
test('附加运行资料中的设备和时间可相互核对', () => {
  const edges = extra.edges.filter(edge => edge.id === 'cab1');
  assert.equal(edges[0].window[1], edges[1].window[0]);
  assert.notEqual(edges[0].direction, edges[1].direction);
  const [ack, received] = [extra.clients.find(e => e.kind === 'ack'), extra.clients.find(e => e.kind === 'handoff-arrived')];
  const forwarded = extra.clients.find(e => e.kind === 'ack-forwarded');
  assert(ack.t < received.t && received.t < forwarded.t);
  assert.equal(ack.seq, forwarded.seq);
});
test('三份样本的有效覆盖横跨更正后的接线时间范围', () => {
  const lo = Math.max(...extra.samples.map(frame => frame.coverage[0]));
  const hi = Math.min(...extra.samples.map(frame => frame.coverage[1]));
  const [start, end] = extra.corrections.find(event => event.interpolatedRange).interpolatedRange;
  assert(start < lo && lo < hi && hi < end);
});
