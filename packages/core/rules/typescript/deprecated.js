
module.exports = {
  rules: {
    // 禁止空接口
    // https://typescript-eslint.io/rules/no-empty-interface
    // "@typescript-eslint/no-empty-interface": ["warn", {
    //   allowSingleExtends: false,
    // }],

    // 禁止失去精度的文字数字
    // https://typescript-eslint.io/rules/no-loss-of-precision
    // "no-loss-of-precision": "off",
    // "@typescript-eslint/no-loss-of-precision": "error",

    // 禁止使用类型别名
    // https://typescript-eslint.io/rules/no-type-alias
    // "@typescript-eslint/no-type-alias": ["error", {
    //   allowAliases: "in-unions",
    //   allowCallbacks: "never",
    //   allowConditionalTypes: "always",
    //   allowConstructors: "always",
    //   allowLiterals: "always",
    //   allowMappedTypes: "always",
    //   allowTupleTypes: "always",
    //   allowGenerics: "always",
    // }],

    // 禁止 imports 导入指定的模块
    // https://typescript-eslint.io/rules/no-restricted-imports
    // "no-restricted-imports": "off",
    // "@typescript-eslint/no-restricted-imports": "off",

    // 禁止使用 var 导入
    // 替换为 "@typescript-eslint/no-require-imports"
    // https://typescript-eslint.io/rules/no-var-requires
    // "@typescript-eslint/no-var-requires": ["off", {
    //   allow: [],
    // }],

    // 推荐使用 TS 期望错误
    // https://typescript-eslint.io/rules/prefer-ts-expect-error
    // "@typescript-eslint/prefer-ts-expect-error": "off",

    // 排序类型组成部分
    // 取而代之：
    // - perfectionist/sort-intersection-types
    // - perfectionist/sort-union-types
    // https://typescript-eslint.io/rules/sort-type-constituents
    // "@typescript-eslint/sort-type-constituents": "off",

    // 要求在某些地方添加类型注解
    // https://typescript-eslint.io/rules/typedef
    "@typescript-eslint/typedef": ["error", {
      arrayDestructuring: false,
      arrowParameter: false,
      memberVariableDeclaration: false,
      objectDestructuring: false,
      parameter: false,
      propertyDeclaration: false,
      variableDeclaration: false,
      variableDeclarationIgnoreFunction: false,
    }],
  },
};
