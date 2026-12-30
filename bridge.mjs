import {
  CatalogContractError,
  assertSafeInvokeEnvelope,
  validateCatalogArgs,
} from './activepieces-catalog-contract.mjs';

const samples = new Map([
  ['fruit', ['pear', 'plum', 'apple']],
  ['shapes', ['square', 'triangle', 'circle', 'star']],
]);

const sample = { type: 'string', required: true, values: [...samples.keys()] };

const catalog = new Map([
  ['demo.count', {
    mode: 'read_only',
    schema: { sample },
    run: args => ({ count: samples.get(args.sample).length }),
  }],
  ['demo.sort', {
    mode: 'dry_run',
    schema: { sample, reverse: { type: 'boolean' } },
    run: args => {
      const preview = [...samples.get(args.sample)].sort();
      if (Object.hasOwn(args, 'reverse') && args.reverse) preview.reverse();
      return { preview };
    },
  }],
]);

/** Preview a fixed catalog action using a parsed JSON request. */
export function invoke(requestBody) {
  assertSafeInvokeEnvelope(requestBody);
  const { action_id, mode, args } = requestBody;
  const action = catalog.get(action_id);
  if (!action) throw new CatalogContractError('Unknown action.', 'action_id');
  if (mode !== action.mode || !['read_only', 'dry_run'].includes(mode)) {
    throw new CatalogContractError('Mode does not match the catalog.', 'mode');
  }
  validateCatalogArgs(args, action.schema);
  return { action_id, mode, result: action.run(args) };
}
