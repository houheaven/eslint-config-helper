import { spawn } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

const demoRoot = dirname(fileURLToPath(import.meta.url));
const snapshotRoot = join(demoRoot, ".eslint-config-snapshots");
const eslintCommand = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const snapshotNamePattern = /^[a-z0-9][a-z0-9._-]*$/iu;

// 每个目标都代表一种需要在依赖升级前后保持兼容的 Flat Config 场景。
// 如果以后新增预设或特殊 overrides，只需在这里补充一个代表文件。
const targets = [
  { name: "es5", project: "es5", file: "suggestions/no-array-constructor.js" },
  { name: "es6", project: "es6", file: "suggestions/no-var.js" },
  { name: "import", project: "import", file: "style-guide/no-duplicates.js" },
  { name: "typescript", project: "typescript", file: "demo/class-demo.ts" },
  { name: "vue2", project: "vue2", file: "essential/no-mutating-props.vue" },
  { name: "vue3", project: "vue3", file: "essential/no-deprecated-filter.vue" },
  { name: "html-es5", project: "html", file: "test/html-es5.html" },
  { name: "html-es6", project: "html", file: "accessibility/no-abstract-roles.html" },
  { name: "custom-es6", project: "custom", file: "src/es6.js" },
  { name: "custom-vue3-ts", project: "custom", file: "src/typescript.vue" },
  { name: "react-jsx", project: "react-jsx", file: "jsx/jsx-key.jsx" },
  { name: "react-tsx", project: "react-tsx", file: "suggestion/hook-use-state.tsx" },
  { name: "react-hooks-tsx", project: "react-hooks-tsx", file: "fixable/exhaustive-deps.tsx" },
];

const cliArgs = process.argv.slice(2).filter(argument => argument !== "--");
const [command, ...args] = cliArgs;

switch (command) {
  case "snapshot":
    await saveSnapshot(args[0]);
    break;
  case "compare":
    await compareSnapshots(args[0], args[1], args.includes("--details"));
    break;
  default:
    printHelp();
    process.exitCode = 1;
}

async function saveSnapshot(snapshotName) {
  validateSnapshotName(snapshotName);

  const outputDirectory = join(snapshotRoot, snapshotName);
  await mkdir(outputDirectory, { recursive: true });

  for (const target of targets) {
    const projectDirectory = join(demoRoot, target.project);
    process.stdout.write(`正在生成 ${target.name}... `);

    const result = await runEslintPrintConfig(projectDirectory, target.file);
    if (result.exitCode !== 0) {
      throw new Error([
        `无法生成 ${target.name} 的配置快照（退出码 ${result.exitCode}）`,
        result.stderr || result.stdout,
      ].filter(Boolean).join("\n"));
    }

    let config;
    try {
      config = JSON.parse(result.stdout);
    }
    catch (error) {
      throw new Error(`ESLint 没有为 ${target.name} 返回有效 JSON`, { cause: error });
    }

    const outputPath = join(outputDirectory, `${target.name}.json`);
    await writeStableJson(outputPath, config);
    process.stdout.write(`${relative(demoRoot, outputPath)}\n`);
  }

  await writeStableJson(join(outputDirectory, "manifest.json"), {
    targets: targets.map(target => ({
      name: target.name,
      project: target.project,
      file: target.file,
    })),
  });

  process.stdout.write(`\n已保存 ${targets.length} 份配置快照：${outputDirectory}\n`);
}

async function compareSnapshots(beforeName, afterName, showDetails) {
  validateSnapshotName(beforeName);
  validateSnapshotName(afterName);

  const beforeDirectory = join(snapshotRoot, beforeName);
  const afterDirectory = join(snapshotRoot, afterName);
  const beforeFiles = await listJsonFiles(beforeDirectory);
  const afterFiles = await listJsonFiles(afterDirectory);
  const files = [...new Set([...beforeFiles, ...afterFiles])].sort();
  let changedFileCount = 0;
  let differenceCount = 0;

  for (const fileName of files) {
    const before = await readJsonIfExists(join(beforeDirectory, fileName));
    const after = await readJsonIfExists(join(afterDirectory, fileName));

    if (isDeepStrictEqual(before, after)) {
      process.stdout.write(`✓ ${fileName}\n`);
      continue;
    }

    changedFileCount += 1;
    const differences = [];
    collectDifferences(before, after, "$", differences);
    differenceCount += differences.length;
    process.stdout.write(`Δ ${fileName}：${differences.length} 处变化\n`);

    const visibleDifferences = showDetails ? differences : differences.slice(0, 20);
    for (const difference of visibleDifferences) {
      process.stdout.write(`  ${difference.path}\n`);
      process.stdout.write(`    - ${formatValue(difference.before)}\n`);
      process.stdout.write(`    + ${formatValue(difference.after)}\n`);
    }

    if (!showDetails && differences.length > visibleDifferences.length) {
      process.stdout.write(`  ...另有 ${differences.length - visibleDifferences.length} 处变化，使用 --details 查看全部\n`);
    }
  }

  process.stdout.write([
    "",
    `比较完成：${files.length} 个文件，${changedFileCount} 个文件有变化，共 ${differenceCount} 处差异。`,
    "",
  ].join("\n"));
}

function runEslintPrintConfig(cwd, filePath) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      eslintCommand,
      ["exec", "eslint", "--print-config", filePath],
      {
        cwd,
        env: process.env,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", chunk => {
      stdout += chunk;
    });
    child.stderr.on("data", chunk => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", exitCode => {
      resolve({ exitCode, stdout, stderr });
    });
  });
}

async function writeStableJson(filePath, value) {
  const stableValue = sortObjectKeys(value);
  await writeFile(filePath, `${JSON.stringify(stableValue, null, 2)}\n`, "utf8");
}

function sortObjectKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map(key => [key, sortObjectKeys(value[key])]),
    );
  }

  return value;
}

function collectDifferences(before, after, path, differences) {
  if (isDeepStrictEqual(before, after)) {
    return;
  }

  if (isPlainObject(before) && isPlainObject(after)) {
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
    for (const key of keys) {
      collectDifferences(before[key], after[key], `${path}.${key}`, differences);
    }
    return;
  }

  if (Array.isArray(before) && Array.isArray(after)) {
    const length = Math.max(before.length, after.length);
    for (let index = 0; index < length; index += 1) {
      collectDifferences(before[index], after[index], `${path}[${index}]`, differences);
    }
    return;
  }

  differences.push({ path, before, after });
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function listJsonFiles(directory) {
  try {
    return (await readdir(directory)).filter(fileName => fileName.endsWith(".json"));
  }
  catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(`快照目录不存在：${directory}`);
    }
    throw error;
  }
}

async function readJsonIfExists(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  }
  catch (error) {
    if (error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

function validateSnapshotName(snapshotName) {
  if (!snapshotName || !snapshotNamePattern.test(snapshotName)) {
    throw new Error("快照名称不能为空，且只能包含字母、数字、点、下划线和连字符");
  }
}

function formatValue(value) {
  if (value === undefined) {
    return "<不存在>";
  }

  const text = JSON.stringify(value);
  return text.length > 240 ? `${text.slice(0, 237)}...` : text;
}

function printHelp() {
  process.stdout.write(`
用法：
  pnpm run config:snapshot -- <名称>
  pnpm run config:compare -- <升级前名称> <升级后名称> [--details]

示例：
  pnpm run config:snapshot -- before
  pnpm run config:snapshot -- after
  pnpm run config:compare -- before after
`);
}
