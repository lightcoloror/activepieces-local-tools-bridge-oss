import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CatalogContractError } from '../activepieces-catalog-contract.mjs';
import { invoke } from '../bridge.mjs';

const request = (overrides = {}) => ({
  action_id: 'demo.count',
  mode: 'read_only',
  args: { sample: 'fruit' },
  ...overrides,
});

function rejected(body) {
  assert.throws(() => invoke(body), CatalogContractError);
}

test('rejects undeclared request fields, even when the value is false', () => {
  for (const field of ['command', 'script', 'cwd', 'env', 'path', 'caller',
    'execute', 'publish', 'write', 'url', 'invocation_id']) {
    rejected(request({ [field]: false }));
  }
});

test('rejects non-object payloads and non-object args', () => {
  for (const value of [undefined, null, [], 1, true, 'demo']) {
    rejected(value);
    rejected(request({ args: value }));
  }
});

test('requires all envelope keys', () => {
  for (const field of Object.keys(request())) {
    const body = request();
    delete body[field];
    rejected(body);
  }
});

test('rejects unknown and ambiguous action selectors', () => {
  for (const key of ['unknown', 'toString', 'constructor', '__proto__', '', ['demo.count']]) {
    rejected(request({ action_id: key }));
  }
  rejected(request({ tool: 'demo', action: 'sort' }));
});

test('rejects a mode that differs from the catalog', () => {
  for (const mode of [true, 'dry_run', 'write', 'READ_ONLY', ' read_only', null]) {
    rejected(request({ mode }));
  }
  rejected(request({ action_id: 'demo.sort' }));
});

test('checks nested arguments against the selected action', () => {
  rejected(request({ args: {} }));
  rejected(request({ args: { sample: 'fruit', reverse: true } }));
  rejected(request({ args: { sample: 'fruit', command: 'demo' } }));
  for (const sample of [1, ['fruit'], null, 'other', '  ', 'Fruit', 'fruit\n']) {
    rejected(request({ args: { sample } }));
  }
  for (const reverse of [1, null, 'false', [], {}]) {
    rejected(request({ action_id: 'demo.sort', mode: 'dry_run', args: { sample: 'fruit', reverse } }));
  }
});

test('rejects inherited properties and extra JSON keys', () => {
  rejected(request({ args: Object.create({ sample: 'fruit' }) }));
  rejected(request({ args: JSON.parse('{"sample":"fruit","__proto__":{}}') }));
  rejected(request({ args: { sample: 'fruit', [Symbol('flag')]: true } }));
});

test('rejects accessors without evaluating them', () => {
  let calls = 0;
  const args = { get sample() { calls += 1; return 'fruit'; } };
  rejected(request({ args }));
  assert.equal(calls, 0);
});

test('rejects an unknown value without echoing it in the error', () => {
  assert.throws(() => invoke(request({ action_id: 'not-listed' })),
    error => error instanceof CatalogContractError && !error.message.includes('not-listed'));
});

test('read-only adapter returns just the count', () => {
  assert.deepEqual(invoke(request()),
    { action_id: 'demo.count', mode: 'read_only', result: { count: 3 } });
  assert.equal(invoke(request({ args: { sample: 'shapes' } })).result.count, 4);
});

test('preview adapter sorts a copy without mutating input or later results', () => {
  const body = request({ action_id: 'demo.sort', mode: 'dry_run' });
  const original = structuredClone(body);
  const first = invoke(body);
  assert.deepEqual(first.result.preview, ['apple', 'pear', 'plum']);
  first.result.preview.pop();
  assert.deepEqual(invoke(body).result.preview, ['apple', 'pear', 'plum']);
  assert.deepEqual(body, original);
});

test('optional reverse flag is a boolean and changes the preview only', () => {
  const body = request({ action_id: 'demo.sort', mode: 'dry_run', args: { sample: 'fruit', reverse: true } });
  assert.deepEqual(invoke(body).result.preview, ['plum', 'pear', 'apple']);
  assert.equal(invoke(request()).result.count, 3);
});
