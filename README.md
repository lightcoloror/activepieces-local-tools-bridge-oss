# Activepieces Local Tools Bridge

[English](README.md) · [中文](README.zh-CN.md) · [More Open-Source Tools](https://tuyujia.com.cn/acan/tools.html#repos)

Offline contract-validation example for workflow tool requests: only actions with exact matching `action_id`, `mode`, and `args` return preview results.

## 30-Second Problem

Connecting workflow orchestrators (like Activepieces) to local tools easily drifts when callers mix up modes or slip in undeclared parameters:

1. **Wrong execution mode**: calling a `dry_run` action with `read_only` (or vice versa) should fail closed rather than silently running.
2. **Extra undeclared arguments**: permissive JSON handlers ignore typos or unexpected keys instead of rejecting them.
3. **Hard-to-test contract changes**: verifying request validation shouldn't require a live account, daemon, or external API.

This zero-dependency Node.js ES module validates requests strictly in memory against two fictional samples (`fruit` and `shapes`).

## Architecture

```mermaid
flowchart LR
    A["Request JSON (action_id / mode / args)"] --> B{"Strict Field & Action Match"}
    B -- "Missing / extra key or unknown action" --> C["CatalogContractError (fail closed)"]
    B -- "demo.count + read_only" --> D["Return sample count"]
    B -- "demo.sort + dry_run" --> E["Return sorted copy preview"]
```

## 1-Line Quickstart

> Requires `Node.js 20+` (zero dependencies, zero Activepieces account required). Run the demo and contract unit tests:

```sh
git clone https://github.com/lightcoloror/activepieces-local-tools-bridge-oss.git && cd activepieces-local-tools-bridge-oss && node demo.mjs && node --test tests/bridge.test.mjs
```

[demo.mjs](demo.mjs) returns `3`, then `triangle`, `star`, `square`, `circle` sorted in reverse. Or call [invoke](bridge.mjs) as an ES module:

```js
import { invoke } from './bridge.mjs';

const result = invoke({
  action_id: 'demo.sort',
  mode: 'dry_run',
  args: { sample: 'fruit' },
});
console.log(result.result.preview); // ['apple', 'pear', 'plum']
```

## Two Fictional Actions

| `action_id` | Required `mode` | `args` | Output |
| --- | --- | --- | --- |
| `demo.count` | `read_only` | `sample` | Item count `count` |
| `demo.sort` | `dry_run` | `sample`, optional boolean `reverse` | Sorted copy `preview` |

`sample` accepts only `fruit` or `shapes`. Requests allow only `action_id`, `mode`, and `args`. Changing the mode to `read_only` or adding any undeclared field throws `CatalogContractError`.

[activepieces-catalog-contract.mjs](activepieces-catalog-contract.mjs) validates parsed plain JSON objects. [tests/bridge.test.mjs](tests/bridge.test.mjs) covers mode mismatches, unknown actions, extra fields, and repeated calls. Everything runs strictly in memory—no server, subprocess, or business data access.

## License

Licensed under the [MIT](LICENSE) License.

## About the Author

I’m [Bingcan (Lucas) Huang](https://tuyujia.com.cn/acan/), an insurance broker with a background in Chinese medicine who builds software with AI in his spare time.

You can also browse [my other tools](https://tuyujia.com.cn/acan/tools.html) or read [how I got here](https://tuyujia.com.cn/acan/cv/index.html).
