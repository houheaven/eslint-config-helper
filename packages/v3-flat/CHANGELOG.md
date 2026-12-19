# 更新记录

> @houheaven/eslint-config-helper


## v3.5.3

`发布：2026-12-19`
<!-- 开发：2026-12-19 -->
- 修复：停用共享配置中的 `arrow-body-style` 规则，避免对箭头函数体进行多余的警告


## v3.5.2

`发布：2026-12-13`
<!-- 开发：2026-12-13 -->
- 修复：停用 `@typescript-eslint/no-empty-interface`、`@typescript-eslint/no-type-alias` 等过时规则配置，避免加载不适用的规则设置
- 优化：`@typescript-eslint/no-empty-object-type` 允许仅继承一个接口的空接口


## v3.5.1

`发布：2026-12-10`
<!-- 开发：2026-12-10 -->
- 优化：将数组与对象布局规则迁移到 `@stylistic` 对等规则，保留原有换行和空格检查行为
- 优化：移除 Vue `paren-rule` 配置中不再使用的箭头三元表达式与成员表达式选项


## v3.5.0

`发布：2026-12-09`
<!-- 开发：2026-12-09 -->
- 升级：将 ESLint peer dependency 要求收紧为 `^9.39.5`
- 升级：升级 `typescript` 到 6.0.3
- 升级：升级 `vue-eslint-parser` 到 10.5.1
- 升级：升级 `eslint-plugin-vue` 到 10.13.0
- 升级：升级 `eslint-plugin-html` 到 8.2.1
- 升级：升级 `@html-eslint/eslint-plugin` 到 0.69.0
- 升级：升级 `@html-eslint/parser` 到 0.69.0
- 升级：升级 `@stylistic/eslint-plugin` 到 6.1.0
- 升级：升级 `@typescript-eslint/eslint-plugin` 到 8.75.0
- 升级：升级 `@typescript-eslint/parser` 到 8.75.0


## v3.4.7

`发布：2026-12-09`
<!-- 开发：2026-12-09 -->
- 优化：关闭 `max-classes-per-file` 限制，允许单个文件声明任意数量的类
- 优化：将 `arrow-spacing` 迁移为 `@stylistic/arrow-spacing`，继续要求箭头前后保留空格并在不符合时警告
- 优化：移除 `no-loop-func` 与 `@typescript-eslint/no-loop-func` 的重复规则配置
- 升级：升级 HTML、Stylistic、TypeScript ESLint、Vue 与 TypeScript 相关依赖，并收紧 ESLint peer dependency 范围


## v3.4.6

`发布：2026-12-07`
<!-- 开发：2026-12-07 -->
- 优化：`react/jsx-sort-props` 不再强制将 `id`、`className` 排在前面，保留其余属性声明顺序
- 升级：将 `eslint-import-resolver-typescript` 升级到 4.4.6、`globals` 升级到 17.15.0、ESLint 升级到 9.39.5


## v3.4.5

`发布：2026-12-07`
<!-- 开发：2026-12-07 -->
- 优化：关闭 `no-script-url` 和 `react/jsx-no-script-url`，不再检查 `javascript:` URL
- 优化：关闭 `no-undefined`，允许使用 `undefined`
- 优化：调整 `react/jsx-sort-props`，优先排列 `id`、`className`，回调和简写属性置后，并保留其余属性的声明顺序
- 优化：`react/boolean-prop-naming` 新增 `use` 布尔属性前缀


## v3.4.4

`发布：2026-12-06`
<!-- 开发：2026-12-06 -->
- 优化：`react/function-component-definition` 将命名函数组件推荐风格调整为函数声明，未命名组件继续使用箭头函数


## v3.4.3

`发布：2026-12-04`
<!-- 开发：2026-12-04 -->
- 修复：关闭 `react/jsx-one-expression-per-line`，取消 JSX 单行表达式换行限制
- 修复：关闭 `react/react-in-jsx-scope`，兼容新的 JSX transform
- 修复：关闭 `@typescript-eslint/consistent-return`，取消一致返回值强制校验


## v3.4.2

`发布：2026-12-03`
<!-- 开发：2026-12-03 -->
- 修复：将 import resolver 从 `eslint-import-resolver-alias` 替换为 `eslint-import-resolver-typescript`，支持通过 TypeScript 配置解析导入路径并保留常用文件扩展名


## v3.4.1

`发布：2026-11-30`
<!-- 开发：2026-11-30 -->
- 修复：为 `eslint-import-resolver-alias` 配置 JS/TS 扩展名，支持解析省略扩展名的 `@/` 导入路径


## v3.4.0

`发布：2026-11-30`
<!-- 开发：2026-11-30 -->
- 新增：为 import resolver 集成 `eslint-import-resolver-alias`，默认将 `@` 映射到运行目录下的 `src`，支持解析 `@/` 导入路径


## v3.3.1

`发布：2026-11-30`
<!-- 开发：2026-11-30 -->
- 优化：关闭 React `react/destructuring-assignment` 规则，不再强制解构组件属性
- 优化：关闭 `react/forbid-component-props` 规则，不再限制自定义组件的 `className`/`style` 属性透传
- 优化：关闭 `react/require-default-props` 规则，不再强制为所有可选属性设置默认值


## v3.3.0

`发布：2026-11-26`
<!-- 开发：2026-11-26 -->
- 新增：默认导出对象新增 `utils`，提供规则集合、按名称获取规则的 `getRules` 和获取指定类型警告规则的 `getWarnRules`


## v3.2.5

`发布：2026-11-26`
<!-- 开发：2026-11-26 -->
- 新增：修改了 `@typescript-eslint/naming-convention` 的变量规则，常量变量支持严格帕斯卡命名（`StrictPascalCase`），兼容 React 组件变量名


## v3.2.4

`发布：2026-11-25`
<!-- 开发：2026-11-25 -->
- 优化：`@typescript-eslint/naming-convention` 属性规则过滤特殊属性 `@`，避免配置别名等特殊属性触发命名校验误报
- 优化：普通变量继续支持驼峰式与帕斯卡式命名（`strictCamelCase`、`StrictPascalCase`）


## v3.2.3

`发布：2026-11-25`
<!-- 开发：2026-11-25 -->
- 优化：修改了 `@typescript-eslint/naming-convention` 的变量规则，普通变量新增帕斯卡命名支持（StrictPascalCase），解决 React 函数组件变量名被命名规则拒绝的问题


## v3.2.2

`发布：2026-11-23`
<!-- 开发：2026-11-23 -->
- 新增 `CHANGELOG.md` 变更记录文档


## v3.2.1

`发布：2026-11-23`
<!-- 开发：2026-11-23 -->
- 迁移 `no-extra-parens` 规则至 `@stylistic/no-extra-parens`


## v3.2.0

`发布：2026-11-19`
<!-- 开发：2026-11-19 -->
- 新增 Vue2 + TypeScript 支持
- 新增：`hhEslintConfigHelper.configs.vue2Ts`
- 新增：`hhEslintConfigHelper.supports.vue2Ts`


## v3.1.0

`发布：2026-09-13`
<!-- 开发：2026-09-11 -->
- 新增 React 规则集（eslint-plugin-react）
- 新增 React Hooks 规则集（eslint-plugin-react-hooks）
- 新增：`hhEslintConfigHelper.configs.reactJsx`
- 新增：`hhEslintConfigHelper.configs.reactTsx`
- 新增：`hhEslintConfigHelper.supports.reactJsx`
- 新增：`hhEslintConfigHelper.supports.reactTsx`


## v3.0.0

`发布：2026-03-18`
<!-- 开发：2026-03-07 -->
- 升级 Eslint 到 v9
- 新增 configs 预设配置
- 新增：`hhEslintConfigHelper.configs.es5`
- 新增：`hhEslintConfigHelper.configs.es6`
- 新增：`hhEslintConfigHelper.configs.typescript`
- 新增：`hhEslintConfigHelper.configs.vue2`
- 新增：`hhEslintConfigHelper.configs.vue3`
- 新增：`hhEslintConfigHelper.configs.vue3Ts`
- 新增：`hhEslintConfigHelper.configs.htmlEs5`
- 新增：`hhEslintConfigHelper.configs.htmlEs6`
- 新增 supports 预设配置
- 新增：`hhEslintConfigHelper.supports.es5`
- 新增：`hhEslintConfigHelper.supports.es6`
- 新增：`hhEslintConfigHelper.supports.typescript`
- 新增：`hhEslintConfigHelper.supports.vue2`
- 新增：`hhEslintConfigHelper.supports.vue3`
- 新增：`hhEslintConfigHelper.supports.vue3Ts`
- 新增：`hhEslintConfigHelper.supports.htmlEs5`
- 新增：`hhEslintConfigHelper.supports.htmlEs6`
