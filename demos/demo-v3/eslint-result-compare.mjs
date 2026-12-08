import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { demoRoot, getDemoProjects, summarizeResults } from "./eslint-result-save.mjs";

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}

async function main() {
  const projects = await getDemoProjects();
  const comparisons = [];

  for (const project of projects) {
    const beforePath = join(project.path, "v3-eslint-result-before.json");
    const afterPath = join(project.path, "v3-eslint-result-after.json");
    const [beforePayload, afterPayload] = await Promise.all([
      readJson(beforePath),
      readJson(afterPath),
    ]);

    comparisons.push(compareProject(project.name, beforePayload, afterPayload));
  }

  const report = {
    changedProjectCount: comparisons.filter(comparison => comparison.hasChanges).length,
    projectCount: comparisons.length,
    projects: comparisons,
  };
  const textReport = formatTextReport(report);
  const textReportPath = join(demoRoot, "v3-eslint-result-comparison.txt");
  const jsonReportPath = join(demoRoot, "v3-eslint-result-comparison.json");

  await Promise.all([
    writeFile(textReportPath, textReport, "utf8"),
    writeFile(jsonReportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8"),
  ]);

  process.stdout.write(textReport);
  process.stdout.write(`\n详细报告：\n- ${textReportPath}\n- ${jsonReportPath}\n`);
}

export function compareProject(projectName, beforePayload, afterPayload) {
  const before = normalizePayload(beforePayload);
  const after = normalizePayload(afterPayload);
  const beforeResults = before.results;
  const afterResults = after.results;
  const beforeMessages = flattenMessages(beforeResults);
  const afterMessages = flattenMessages(afterResults);
  const { added, removed, changed } = compareMessages(beforeMessages, afterMessages);
  const beforeFiles = new Set(beforeResults.map(result => result.filePath));
  const afterFiles = new Set(afterResults.map(result => result.filePath));
  const addedFiles = [...afterFiles].filter(filePath => !beforeFiles.has(filePath)).sort();
  const removedFiles = [...beforeFiles].filter(filePath => !afterFiles.has(filePath)).sort();
  const beforeDeprecatedRules = collectDeprecatedRules(beforeResults);
  const afterDeprecatedRules = collectDeprecatedRules(afterResults);
  const addedDeprecatedRules = afterDeprecatedRules.filter(ruleId => !beforeDeprecatedRules.includes(ruleId));
  const removedDeprecatedRules = beforeDeprecatedRules.filter(ruleId => !afterDeprecatedRules.includes(ruleId));
  const jsonChanged = !isDeepStrictEqual(before, after);

  return {
    project: projectName,
    hasChanges: jsonChanged,
    jsonChanged,
    exitCodeChanged: before.exitCode !== after.exitCode,
    stderrChanged: before.stderr !== after.stderr,
    before: summarizeResults(beforeResults),
    after: summarizeResults(afterResults),
    beforeExitCode: before.exitCode,
    afterExitCode: after.exitCode,
    beforeStderr: before.stderr,
    afterStderr: after.stderr,
    addedFiles,
    removedFiles,
    addedDeprecatedRules,
    removedDeprecatedRules,
    added,
    removed,
    changed,
  };
}

function normalizePayload(payload) {
  // 兼容早期直接保存 ESLint JSON 数组的结果文件。
  if (Array.isArray(payload)) {
    return { exitCode: null, stderr: "", results: payload };
  }

  return {
    exitCode: payload.exitCode,
    stderr: payload.stderr || "",
    results: payload.results,
  };
}

function flattenMessages(results) {
  return results.flatMap(result => [
    ...result.messages.map(message => normalizeMessage(result.filePath, message, false)),
    ...(result.suppressedMessages || []).map(message => normalizeMessage(result.filePath, message, true)),
  ]);
}

function normalizeMessage(filePath, message, suppressed) {
  return {
    filePath,
    ruleId: message.ruleId,
    severity: message.severity,
    message: message.message,
    messageId: message.messageId,
    line: message.line,
    column: message.column,
    endLine: message.endLine,
    endColumn: message.endColumn,
    fatal: Boolean(message.fatal),
    suppressed,
    fixable: Boolean(message.fix),
    suggestionCount: message.suggestions?.length || 0,
  };
}

function compareMessages(beforeMessages, afterMessages) {
  const beforeByExactKey = groupBy(beforeMessages, exactKey);
  const afterByExactKey = groupBy(afterMessages, exactKey);
  const beforeRemaining = [];
  const afterRemaining = [];
  const exactKeys = new Set([...beforeByExactKey.keys(), ...afterByExactKey.keys()]);

  for (const key of exactKeys) {
    const beforeGroup = beforeByExactKey.get(key) || [];
    const afterGroup = afterByExactKey.get(key) || [];
    const matchedCount = Math.min(beforeGroup.length, afterGroup.length);
    beforeRemaining.push(...beforeGroup.slice(matchedCount));
    afterRemaining.push(...afterGroup.slice(matchedCount));
  }

  const beforeByLocation = groupBy(beforeRemaining, locationKey);
  const afterByLocation = groupBy(afterRemaining, locationKey);
  const changed = [];
  const removed = [];
  const added = [];
  const locationKeys = new Set([...beforeByLocation.keys(), ...afterByLocation.keys()]);

  for (const key of locationKeys) {
    const beforeGroup = beforeByLocation.get(key) || [];
    const afterGroup = afterByLocation.get(key) || [];
    const changedCount = Math.min(beforeGroup.length, afterGroup.length);

    for (let index = 0; index < changedCount; index += 1) {
      changed.push({ before: beforeGroup[index], after: afterGroup[index] });
    }

    removed.push(...beforeGroup.slice(changedCount));
    added.push(...afterGroup.slice(changedCount));
  }

  return {
    added: added.sort(compareMessageLocation),
    removed: removed.sort(compareMessageLocation),
    changed: changed.sort((changeA, changeB) => compareMessageLocation(changeA.after, changeB.after)),
  };
}

function groupBy(values, getKey) {
  const groups = new Map();

  for (const value of values) {
    const key = getKey(value);
    const group = groups.get(key) || [];
    group.push(value);
    groups.set(key, group);
  }

  return groups;
}

function exactKey(message) {
  return JSON.stringify(message);
}

function locationKey(message) {
  return JSON.stringify([
    message.filePath,
    message.ruleId,
    message.line,
    message.column,
    message.endLine,
    message.endColumn,
    message.suppressed,
  ]);
}

function compareMessageLocation(messageA, messageB) {
  return locationKey(messageA).localeCompare(locationKey(messageB));
}

function collectDeprecatedRules(results) {
  return [...new Set(results.flatMap(result => (
    result.usedDeprecatedRules || []
  ).map(rule => rule.ruleId)))].sort();
}

function formatTextReport(report) {
  const lines = [
    "ESLint 执行结果升级前后对比",
    "=".repeat(32),
    `项目数：${report.projectCount}`,
    `发生变化：${report.changedProjectCount}`,
    "",
  ];

  for (const comparison of report.projects) {
    const status = comparison.hasChanges ? "CHANGED" : "SAME";
    lines.push(`[${status}] ${comparison.project}`);
    lines.push(`  文件：${comparison.before.fileCount} -> ${comparison.after.fileCount}`);
    lines.push(`  退出码：${comparison.beforeExitCode} -> ${comparison.afterExitCode}`);
    lines.push(`  错误：${comparison.before.errorCount} -> ${comparison.after.errorCount}`);
    lines.push(`  警告：${comparison.before.warningCount} -> ${comparison.after.warningCount}`);
    lines.push(`  致命错误：${comparison.before.fatalErrorCount} -> ${comparison.after.fatalErrorCount}`);
    lines.push(`  问题变化：+${comparison.added.length} / -${comparison.removed.length} / ~${comparison.changed.length}`);

    if (comparison.stderrChanged) {
      lines.push("  stderr：发生变化（详见 JSON 报告）");
    }

    appendList(lines, "新增文件", comparison.addedFiles);
    appendList(lines, "移除文件", comparison.removedFiles);
    appendList(lines, "新增弃用规则", comparison.addedDeprecatedRules);
    appendList(lines, "不再弃用规则", comparison.removedDeprecatedRules);
    appendMessages(lines, "新增问题", comparison.added);
    appendMessages(lines, "消失问题", comparison.removed);
    appendChangedMessages(lines, comparison.changed);
    lines.push("");
  }

  return `${lines.join("\n")}\n`;
}

function appendList(lines, title, values) {
  if (values.length > 0) {
    lines.push(`  ${title}：${values.join("、")}`);
  }
}

function appendMessages(lines, title, messages) {
  if (messages.length === 0) {
    return;
  }

  lines.push(`  ${title}：`);
  for (const message of messages.slice(0, 30)) {
    lines.push(`    ${formatMessage(message)}`);
  }
  if (messages.length > 30) {
    lines.push(`    ...另有 ${messages.length - 30} 条，详见 JSON 报告`);
  }
}

function appendChangedMessages(lines, changes) {
  if (changes.length === 0) {
    return;
  }

  lines.push("  变化问题：");
  for (const change of changes.slice(0, 30)) {
    lines.push(`    ${change.after.filePath}:${change.after.line}:${change.after.column} ${change.after.ruleId || "<fatal>"}`);
    lines.push(`      - ${severityName(change.before.severity)} ${change.before.message}`);
    lines.push(`      + ${severityName(change.after.severity)} ${change.after.message}`);
  }
  if (changes.length > 30) {
    lines.push(`    ...另有 ${changes.length - 30} 条，详见 JSON 报告`);
  }
}

function formatMessage(message) {
  const state = message.suppressed ? " [suppressed]" : "";
  return `${message.filePath}:${message.line}:${message.column} ${severityName(message.severity)} ${message.ruleId || "<fatal>"}${state} — ${message.message}`;
}

function severityName(severity) {
  return severity === 2 ? "error" : severity === 1 ? "warning" : "off";
}

async function readJson(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  }
  catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(`缺少执行结果文件：${filePath}`);
    }
    throw error;
  }
}
