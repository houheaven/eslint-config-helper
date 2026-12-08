import { readdir, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const demoRoot = dirname(fileURLToPath(import.meta.url));
const configNames = new Set([
  "eslint.config.js",
  "eslint.config.mjs",
  "eslint.config.cjs",
]);
const resultFilePattern = /^v3-eslint-result(?:-[a-z0-9-]+)?\.(?:txt|json)$/u;

const entries = await readdir(demoRoot, { withFileTypes: true });
let deletedFileCount = 0;

for (const entry of entries) {
  if (!entry.isDirectory()) {
    continue;
  }

  const projectPath = join(demoRoot, entry.name);
  const projectEntries = await readdir(projectPath, { withFileTypes: true });
  const hasEslintConfig = projectEntries.some(projectEntry => (
    projectEntry.isFile() && configNames.has(projectEntry.name)
  ));

  if (!hasEslintConfig) {
    continue;
  }

  const resultFiles = projectEntries.filter(projectEntry => (
    projectEntry.isFile() && resultFilePattern.test(projectEntry.name)
  ));

  for (const resultFile of resultFiles) {
    const resultPath = join(projectPath, resultFile.name);
    await unlink(resultPath);
    deletedFileCount += 1;
    process.stdout.write(`已删除 ${resultPath}\n`);
  }
}

for (const fileName of [
  "v3-eslint-result-comparison.txt",
  "v3-eslint-result-comparison.json",
]) {
  try {
    const resultPath = join(demoRoot, fileName);
    await unlink(resultPath);
    deletedFileCount += 1;
    process.stdout.write(`已删除 ${resultPath}\n`);
  }
  catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

if (deletedFileCount === 0) {
  process.stdout.write("没有找到需要清理的 ESLint 结果文件\n");
}
else {
  process.stdout.write(`共清理 ${deletedFileCount} 个 ESLint 结果文件\n`);
}
