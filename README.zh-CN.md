# Activepieces Local Tools Bridge

[English](README.md) · [中文](README.zh-CN.md) · [更多开源工具](https://tuyujia.com.cn/acan/tools.html#repos)

在一个离线示例中验证工作流请求。调用方选择一个预先定义的动作，只有动作、模式、参数全部匹配时才会得到结果。示例只处理两组内置的水果和图形名称。

## 架构流程

```mermaid
flowchart LR
    A["请求 JSON (action_id / mode / args)"] --> B{"严格字段与动作匹配"}
    B -- "缺项 / 多余字段 / 未知动作" --> C["抛出 CatalogContractError (拒绝执行)"]
    B -- "demo.count + read_only" --> D["返回数量 count"]
    B -- "demo.sort + dry_run" --> E["返回排序副本 preview"]
```

## 1 行真实入口命令

> 使用 Node.js 20 或更高版本，无需安装依赖，也无需 Activepieces 账户：

```sh
git clone https://github.com/lightcoloror/activepieces-local-tools-bridge-oss.git && cd activepieces-local-tools-bridge-oss && node demo.mjs && node --test tests/bridge.test.mjs
```

[演示](demo.mjs)先返回 `3`，再返回按名称倒序排列的 `triangle`、`star`、`square`、`circle`。也可以在 ES 模块中调用 [invoke](bridge.mjs)。

```js
import { invoke } from './bridge.mjs';

const result = invoke({
  action_id: 'demo.sort',
  mode: 'dry_run',
  args: { sample: 'fruit' },
});
console.log(result.result.preview); // ['apple', 'pear', 'plum']
```

## 两个虚构动作

| `action_id` | 必填模式 | 参数 | 返回结果 |
| --- | --- | --- | --- |
| `demo.count` | `read_only` | `sample` | 数量 `count` |
| `demo.sort` | `dry_run` | `sample`，可选布尔值 `reverse` | 排序后的副本 `preview` |

`sample` 只接受 `fruit` 或 `shapes`。请求只允许 `action_id`、`mode`、`args` 三个字段。将示例的模式换成 `read_only`，或者在 `args` 增加任意未声明的字段，都会收到 `CatalogContractError`。

[请求校验](activepieces-catalog-contract.mjs)面向已解析的普通 JSON 对象。[测试](tests/bridge.test.mjs)覆盖模式不匹配、未知动作、额外字段和重复调用。所有动作只操作内存中的样本，不启动服务、不运行外部程序、不读写业务数据。

## 许可

本项目采用 [MIT 许可证](LICENSE)。

## 关于作者

我是[阿灿](https://tuyujia.com.cn/acan/)，一个学了 8 年中医、现在做保险经纪、业余时间用 AI 做软件的人。

如果你好奇我平时还折腾些什么，欢迎翻翻[我的开源工具箱](https://tuyujia.com.cn/acan/tools.html)。
