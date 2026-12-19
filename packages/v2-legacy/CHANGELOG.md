# 更新记录

> @houheaven/eslint-config-helper


## v2.1.18

`发布：2026-12-19`
<!-- 开发：2026-12-19 -->
- 修复：停用共享配置中的 `arrow-body-style` 规则，避免对箭头函数体进行多余的警告


## v2.1.17

`发布：2026-12-13`
<!-- 开发：2026-12-13 -->
- 修复：停用 `@typescript-eslint/no-empty-interface`、`@typescript-eslint/no-type-alias` 等过时规则配置，避免加载不适用的规则设置
- 优化：`@typescript-eslint/no-empty-object-type` 允许仅继承一个接口的空接口


## v2.1.16

`发布：2026-12-10`
<!-- 开发：2026-12-10 -->
- 优化：将数组与对象布局规则迁移到 `@stylistic` 对等规则，保留原有换行和空格检查行为
- 优化：移除 Vue `paren-rule` 配置中不再使用的箭头三元表达式与成员表达式选项


## v2.1.15

`发布：2026-12-09`
<!-- 开发：2026-12-09 -->
- 优化：关闭 `max-classes-per-file` 限制，允许单个文件声明任意数量的类
- 优化：将 `arrow-spacing` 迁移为 `@stylistic/arrow-spacing`，继续要求箭头前后保留空格并在不符合时警告
- 优化：移除 `no-loop-func` 与 `@typescript-eslint/no-loop-func` 的重复规则配置


## v2.1.14

`发布：2026-12-07`
<!-- 开发：2026-12-07 -->
- 优化：`react/jsx-sort-props` 不再强制将 `id`、`className` 排在前面，保留其余属性声明顺序


## v2.1.13

`发布：2026-12-07`
<!-- 开发：2026-12-07 -->
- 优化：关闭 `no-script-url` 和 `react/jsx-no-script-url`，不再检查 `javascript:` URL
- 优化：关闭 `no-undefined`，允许使用 `undefined`
- 优化：调整 `react/jsx-sort-props`，优先排列 `id`、`className`，回调和简写属性置后，并保留其余属性的声明顺序
- 优化：`react/boolean-prop-naming` 新增 `use` 布尔属性前缀


## v2.1.12

`发布：2026-12-06`
<!-- 开发：2026-12-06 -->
- 优化：`react/function-component-definition` 将命名函数组件推荐风格调整为函数声明，未命名组件继续使用箭头函数


## v2.1.11

`发布：2026-12-04`
<!-- 开发：2026-12-04 -->
- 修复：关闭 `react/jsx-one-expression-per-line`，取消 JSX 单行表达式换行限制
- 修复：关闭 `react/react-in-jsx-scope`，兼容新的 JSX transform
- 修复：关闭 `@typescript-eslint/consistent-return`，取消一致返回值强制校验


## v2.1.10

`发布：2026-11-30`
<!-- 开发：2026-11-30 -->
- 优化：关闭 React `react/destructuring-assignment` 规则，不再强制解构组件属性
- 优化：关闭 `react/forbid-component-props` 规则，不再限制自定义组件的 `className`/`style` 属性透传
- 优化：关闭 `react/require-default-props` 规则，不再强制为所有可选属性设置默认值


## v2.1.9

`发布：2026-11-26`
<!-- 开发：2026-11-26 -->
- 新增：修改了 `@typescript-eslint/naming-convention` 的变量规则，常量变量支持严格帕斯卡命名（`StrictPascalCase`），兼容 React 组件变量名


## v2.1.8

`发布：2026-11-25`
<!-- 开发：2026-11-25 -->
- 优化：`@typescript-eslint/naming-convention` 属性规则过滤特殊属性 `@`，避免配置别名等特殊属性触发命名校验误报
- 优化：普通变量继续支持驼峰式与帕斯卡式命名（`strictCamelCase`、`StrictPascalCase`）


## v2.1.7

`发布：2026-11-25`
<!-- 开发：2026-11-25 -->
- 优化：修改了 `@typescript-eslint/naming-convention` 的变量规则，普通变量新增帕斯卡命名支持（StrictPascalCase），解决 React 函数组件变量名被命名规则拒绝的问题


## v2.1.6

`发布：2026-11-23`
<!-- 开发：2026-11-23 -->
- 新增 `CHANGELOG.md` 变更记录文档


## v2.1.5

`发布：2026-11-23`
<!-- 开发：2026-11-23 -->
- 迁移 `no-extra-parens` 规则至 `@stylistic/no-extra-parens`


## v2.1.2

`发布：2026-03-19`
<!-- 开发：2026-03-18 -->
- 代码优化


## v2.1.1

`发布：2026-03-18`
<!-- 开发：2026-03-07 -->
- 代码优化


## v2.1.0

`发布：2026-03-06`
<!-- 开发：2026-03-05 -->
- 项目使用 monorepo 重构
- 优化：使用 `@rushstack/eslint-patch` 取代 `.npmrc`，实现类库的 ”开箱即用“


## v2.0.0

`发布：2026-03-04`
<!-- 开发：2023-04-22 -->
- 代码重构
- 新增：`@houheaven/eslint-config-helper/es5`
- 新增：`@houheaven/eslint-config-helper/es6`
- 新增：`@houheaven/eslint-config-helper/typescript`
- 新增：`@houheaven/eslint-config-helper/import`
- 新增：`@houheaven/eslint-config-helper/vue2`
- 新增：`@houheaven/eslint-config-helper/vue3`
- 新增：`@houheaven/eslint-config-helper/vue3-ts`
- 新增：`@houheaven/eslint-config-helper/html`
- 新增：`@houheaven/eslint-config-helper/format-es6`
- 新增：`@houheaven/eslint-config-helper/format-es5`
- 新增：`@houheaven/eslint-config-helper/format-typescript`
- 新增：`@houheaven/eslint-config-helper/format-import`
- 新增：`@houheaven/eslint-config-helper/format-vue2`
- 新增：`@houheaven/eslint-config-helper/format-vue3`
- 新增：`@houheaven/eslint-config-helper/format-html`
- 新增：`@houheaven/eslint-config-helper/utils`


## v1.4.0

`发布：2023-03-29`
<!-- 开发：2023-03-29 -->
- 支持 typescript 校验：@houheaven/eslint-config-helper/typescript
- 关闭了 `eslint` 中的 lines-between-class-members 规则


## v1.3.1

`发布：2023-03-28`
<!-- 开发：2023-03-28 -->
- 新增 依赖包：`@babel/eslint-parser`（支持 ECMAScript 最新语法）


## v1.3.0

`发布：2022-10-09`
<!-- 开发：2022-10-09 -->
- 代码重构


## v1.2.2

`发布：2022-10-05`
<!-- 开发：2022-10-05 -->
- 关闭了 `eslint-plugin-import` 中的 import/no-nodejs-modules 规则


## v1.2.1

`发布：2022-09-28`
<!-- 开发：2022-09-28 -->
- 优化了 `eslint` 中的 new-cap 规则


## v1.2.0

`发布：2022-09-22`
<!-- 开发：2022-09-15 -->
- 代码重构
- 支持 javascript 校验：@houheaven/eslint-config-helper
- 支持 vue2 校验：@houheaven/eslint-config-helper/vue2
- 支持 vue3 校验：@houheaven/eslint-config-helper/vue3
- 支持 html 校验：@houheaven/eslint-config-helper/html
- 调整了部分规则


## v1.1.0

`发布：2022-09-05`
- 代码重构


## v1.0.0

`发布：2022-09-05`
- 初始版本
