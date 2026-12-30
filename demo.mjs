import { invoke } from './bridge.mjs';

const requests = [
  { action_id: 'demo.count', mode: 'read_only', args: { sample: 'fruit' } },
  { action_id: 'demo.sort', mode: 'dry_run', args: { sample: 'shapes', reverse: true } },
];

console.log(JSON.stringify(requests.map(invoke), null, 2));
