'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const html = readFileSync(require.resolve('./index.html'), 'utf8');
const source = html.match(/<script id="geometry">([\s\S]*?)<\/script>/)[1];
const { parse, classify } = vm.runInNewContext(source + '\nOneShift;', Object.create(null));
const disk = (x, y, r) => ({ x, y, r });
const get = (rows, allowance = '0') => classify(parse(rows, allowance));
const pair = (x, y, hole = '6', peg = '4') => [String(x), String(y), hole, peg];

function witnessFits(disks, result) {
  assert.equal(result.kind, 'fit');
  assert.ok(Number.isFinite(result.margin) && result.margin > 0);
  for (const d of disks) assert.ok(Math.hypot(d.x-result.witness.x, d.y-result.witness.y) < d.r);
}

test('each pair overlaps but all three need not', () => {
  const disks = parse([pair(0, 0), pair(1.8, 0), pair(0.9, 1.56)], '0');
  for (let i = 0; i < 3; i++) { const two = [disks[i], disks[(i+1)%3]]; witnessFits(two, classify(two)); }
  assert.equal(classify(disks).kind, 'no-fit');
});

test('three overlapping disks provide one shift after a radial allowance', () => {
  const rows = [pair(0, 0), pair(1.8, 0), pair(.9, 1.20)];
  const disks = parse(rows, '.01');
  witnessFits(disks, classify(disks));
  assert.ok(Math.abs(disks[0].r - .99) < 1e-15);
  assert.equal(get(rows, '.101').kind, 'no-fit');
});

test('external tangency is not fit, and guards near tangency', () => {
  assert.equal(get([pair(0, 0), pair(2, 0)]).kind, 'borderline');
  assert.equal(get([pair(0, 0), pair(2.0000000001, 0)]).kind, 'borderline');
  assert.equal(get([pair(0, 0), pair(2.00001, 0)]).kind, 'no-fit');
  assert.equal(get([pair(0, 0), pair(1.99999, 0)]).kind, 'fit');
});

test('contained, tangent-inside, concentric and unequal disks', () => {
  for (const disks of [
    [disk(0,0,2),disk(0,0,1)],
    [disk(0,0,2),disk(1,0,1)],
    [disk(0,0,2),disk(1.01,0,1)],
    [disk(0,0,.1),disk(-2,0,2.05)],
    [disk(0,0,1),disk(0,0,1)]
  ]) witnessFits(disks,classify(disks));
});

test('point constraints and negative clearances', () => {
  assert.equal(get([pair(7, 9, '4', '4')]).kind,'borderline');
  assert.equal(get([pair(7, 9, '3.98', '4')]).kind,'no-fit');
  assert.equal(classify([disk(1,2,0),disk(1,2,2)]).kind,'borderline');
  assert.equal(classify([disk(1,2,0),disk(1,5,2)]).kind,'no-fit');
});

test('oblique, different order, translated drawings and large coordinates stay finite', () => {
  for(const [x,y,scale] of [[0,0,1],[-100,200,.5],[9997,-9998,1],[0,0,1000]]){
    const disks = [[0,0,1],[1.8,0,1],[.9,1.2,1]].map(([i,j,r])=>disk(x+i*scale,y+j*scale,r*scale));
    witnessFits(disks, classify(disks));
    witnessFits(disks, classify([...disks].reverse()));
  }
});

test('input is bounded and rejects silent substitutions', () => {
  for(const x of ['',' ','.','--2','1,2','2 mm','0x10','1e10','1e-4','NaN','Infinity','10000.1','2\n3','１２','1'.repeat(25)])
    assert.throws(()=>get([pair(x,0)]), /A X shift/);
  for(const dims of [['0','1'],['1','0'],['-1','1'],['2001','1']])
    assert.throws(()=>get([pair(0,0,...dims)]), /diameter/);
  for(const allowance of ['-1','1001','1,0',' '])
    assert.throws(()=>get([pair(0,0)],allowance), /Radial allowance/);
  assert.throws(()=>get([]),/1 to 12/);
  assert.throws(()=>get(Array(13).fill(pair(0,0))),/1 to 12/);
  assert.equal(get(Array(12).fill(pair('  +.5  ', '-9.'))).kind,'fit');
});

test('shipped HTML blocks runtime connections and external code', () => {
  assert.match(html,/default-src 'none'/);
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/(?:src|href)="https?:|<script\s+src=/);
});
