import { spawn } from "node:child_process";
import { readdir, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const demoRoot = dirname(fileURLToPath(import.meta.url));

const configNames = new Set([
  "eslint.config.js",
  "eslint.config.mjs",
  "eslint.config.cjs",
]);
const eslintCommand = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

export async function saveEslintResults(stage) {
  if (stage !== "before" && stage !== "after") {
    throw new Error("stage 只能是 before 或 after");
  }

  const projects = await getDemoProjects();
  let hasExecutionError = false;

  for (const project of projects) {
    process.stdout.write(`正在检查 ${project.name}... `);

    const [textResult, jsonResult] = await Promise.all([
      runEslint(project.path, "stylish"),
      runEslint(project.path, "json"),
    ]);
    const textOutput = [textResult.stdout, textResult.stderr]
      .filter(Boolean)
      .join(textResult.stdout && textResult.stderr ? "\n" : "");

    const textPath = join(project.path, `v3-eslint-result-${stage}.txt`);
    const jsonPath = join(project.path, `v3-eslint-result-${stage}.json`);
    const normalizedResults = normalizeJsonResults(JSON.parse(jsonResult.stdout), project.path);
    const jsonPayload = {
      exitCode: jsonResult.exitCode,
      stderr: normalizeStderr(jsonResult.stderr, project.path),
      results: normalizedResults,
    };

    await Promise.all([
      writeFile(textPath, textOutput, "utf8"),
      writeFile(jsonPath, `${JSON.stringify(jsonPayload, null, 2)}\n`, "utf8"),
    ]);

    const summary = summarizeResults(normalizedResults);
    const isSuccessful = [textResult.exitCode, jsonResult.exitCode]
      .every(exitCode => exitCode === 0 || exitCode === 1);

    if (isSuccessful) {
      process.stdout.write(`已保存 TXT/JSON（${summary.errorCount} errors，${summary.warningCount} warnings）\n`);
    }
    else {
      hasExecutionError = true;
      process.stdout.write(`执行失败（TXT: ${textResult.exitCode}，JSON: ${jsonResult.exitCode}）\n`);
    }
  }

  if (hasExecutionError) {
    process.exitCode = 1;
  }
}

export async function getDemoProjects() {
  const entries = await readdir(demoRoot, { withFileTypes: true });
  const projects = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    const projectPath = join(demoRoot, entry.name);
    const projectEntries = await readdir(projectPath, { withFileTypes: true });
    const hasEslintConfig = projectEntries.some(projectEntry => (
      projectEntry.isFile() && configNames.has(projectEntry.name)
    ));

    if (hasEslintConfig) {
      projects.push({ name: entry.name, path: projectPath });
    }
  }

  projects.sort((projectA, projectB) => projectA.name.localeCompare(projectB.name));

  if (projects.length === 0) {
    throw new Error("没有找到包含 ESLint Flat Config 的示例项目");
  }

  return projects;
}

export function summarizeResults(results) {
  return results.reduce((summary, result) => ({
    fileCount: summary.fileCount + 1,
    errorCount: summary.errorCount + result.errorCount,
    warningCount: summary.warningCount + result.warningCount,
    fatalErrorCount: summary.fatalErrorCount + result.fatalErrorCount,
    fixableErrorCount: summary.fixableErrorCount + result.fixableErrorCount,
    fixableWarningCount: summary.fixableWarningCount + result.fixableWarningCount,
  }), {
    fileCount: 0,
    errorCount: 0,
    warningCount: 0,
    fatalErrorCount: 0,
    fixableErrorCount: 0,
    fixableWarningCount: 0,
  });
}

function normalizeJsonResults(results, projectPath) {
  return results
    .map(result => ({
      ...result,
      filePath: toPosixPath(relative(projectPath, result.filePath)),
    }))
    .sort((resultA, resultB) => resultA.filePath.localeCompare(resultB.filePath));
}

function normalizeStderr(stderr, projectPath) {
  return stderr.split(projectPath).join("<project>");
}

function runEslint(cwd, format) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      eslintCommand,
      ["exec", "eslint", ".", "--format", format],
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

function toPosixPath(filePath) {
  return filePath.split(sep).join("/");
}
