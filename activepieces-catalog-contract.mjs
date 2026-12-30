const allowedInvokeFields = new Set(['action_id', 'mode', 'args']);

export class CatalogContractError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'CatalogContractError';
    this.field = field;
  }
}

// This contract accepts ordinary JSON records with own data fields only.
function assertRecord(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
      || Object.getPrototypeOf(value) !== Object.prototype) {
    throw new CatalogContractError('Expected a JSON object.');
  }
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!fields.has(key) || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) {
      throw new CatalogContractError('Unexpected field.');
    }
  }
}

export function assertSafeInvokeEnvelope(requestBody) {
  assertRecord(requestBody, allowedInvokeFields);
  for (const key of allowedInvokeFields) {
    if (!Object.hasOwn(requestBody, key)) {
      throw new CatalogContractError('Missing invocation field.', key);
    }
  }
  if (typeof requestBody.action_id !== 'string' || typeof requestBody.mode !== 'string') {
    throw new CatalogContractError('Expected an action ID and mode.');
  }
}

export function validateCatalogArgs(args, schema) {
  assertRecord(args, new Set(Object.keys(schema)));
  for (const [key, rule] of Object.entries(schema)) {
    if (!Object.hasOwn(args, key)) {
      if (rule.required) throw new CatalogContractError('Missing argument.', key);
      continue;
    }
    if (typeof args[key] !== rule.type || (rule.values && !rule.values.includes(args[key]))) {
      throw new CatalogContractError('Invalid argument.', key);
    }
  }
}
