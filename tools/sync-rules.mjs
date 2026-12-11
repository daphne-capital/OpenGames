// Verifies single-source `AGENTS.md` (<140 lines) and validates `.agents/skills/*/SKILL.md` against the
// `agentskills.io` YAML frontmatter specification.
// Usage: node tools/sync-rules.mjs [--verify] [--sync] [--json]

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  countLines,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';

export const MAX_AGENTS_MD_LINES = 140;

const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Parse and validate `agentskills.io` YAML frontmatter in a `SKILL.md` document.
 * @param {string} content
 * @param {string} expectedDirName
 */
export function validateSkillFrontmatter(content, expectedDirName) {
  const errors = [];
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { valid: false, frontmatter: {}, errors: ['SKILL.md must start with YAML frontmatter (`---`).'] };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  const altEndIdx = endIdx === -1 && normalized.endsWith('\n---') ? normalized.length - 4 : endIdx;
  if (altEndIdx === -1) {
    return { valid: false, frontmatter: {}, errors: ['SKILL.md YAML frontmatter is missing closing `---`.'] };
  }

  const yamlBlock = normalized.slice(4, altEndIdx);
  /** @type {Record<string, string>} */
  const fields = {};
  let currentKey = null;

  for (const rawLine of yamlBlock.split('\n')) {
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) continue;
    if (/^\s+/.test(rawLine) && currentKey) {
      fields[currentKey] = `${fields[currentKey]} ${rawLine.trim()}`.trim();
      continue;
    }
    const colonIdx = rawLine.indexOf(':');
    if (colonIdx === -1) {
      errors.push(`Invalid YAML frontmatter line: "${rawLine}"`);
      continue;
    }
    const key = rawLine.slice(0, colonIdx).trim();
    let val = rawLine.slice(colonIdx + 1).trim();
    if (val === '|' || val === '>') val = '';
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    fields[key] = val;
    currentKey = key;
  }

  const name = fields.name ?? '';
  if (!name) {
    errors.push('Missing required frontmatter field "name".');
  } else {
    if (name.length > 64 || !SKILL_NAME_RE.test(name)) {
      errors.push(`Frontmatter "name" ("${name}") must be lowercase-hyphenated (1-64 chars, ^[a-z0-9]+(-[a-z0-9]+)*$).`);
    }
    if (expectedDirName && name !== expectedDirName) {
      errors.push(`Frontmatter "name" ("${name}") must match skill directory name "${expectedDirName}".`);
    }
  }

  const description = fields.description ?? '';
  if (!description) {
    errors.push('Missing required non-empty frontmatter field "description".');
  } else if (description.length > 1024) {
    errors.push(`Frontmatter "description" exceeds 1024 characters (${description.length}).`);
  }

  return { valid: errors.length === 0, frontmatter: fields, errors };
}

export function syncAndVerifyRules(opts = {}) {
  const rootDir = opts.rootDir ?? ROOT;
  const verifyOnly = Boolean(opts.verify);
  const errors = [];

  // 1. Verify AGENTS.md exists and is < 140 lines
  const agentsMdPath = path.join(rootDir, 'AGENTS.md');
  let agentsLines = 0;
  if (!fs.existsSync(agentsMdPath)) {
    errors.push('Missing root AGENTS.md.');
  } else {
    agentsLines = countLines(fs.readFileSync(agentsMdPath, 'utf8'));
    if (agentsLines >= MAX_AGENTS_MD_LINES) {
      errors.push(`AGENTS.md is ${agentsLines} lines (must be strictly < ${MAX_AGENTS_MD_LINES} lines).`);
    }
  }

  // 2. Validate single-source .agents/skills/*/SKILL.md frontmatter
  const srcSkillsRoot = path.join(rootDir, '.agents', 'skills');
  const skillsChecked = [];

  if (!fs.existsSync(srcSkillsRoot)) {
    errors.push('Missing .agents/skills directory.');
  } else {
    const dirs = fs
      .readdirSync(srcSkillsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
      .map((d) => d.name)
      .sort();

    for (const skillDir of dirs) {
      const srcSkillMd = path.join(srcSkillsRoot, skillDir, 'SKILL.md');
      if (!fs.existsSync(srcSkillMd)) {
        errors.push(`Missing SKILL.md in .agents/skills/${skillDir}/`);
        continue;
      }
      const srcContent = fs.readFileSync(srcSkillMd, 'utf8');
      const fm = validateSkillFrontmatter(srcContent, skillDir);
      if (!fm.valid) {
        for (const e of fm.errors) errors.push(`.agents/skills/${skillDir}/SKILL.md: ${e}`);
      }
      skillsChecked.push({ name: skillDir, validFrontmatter: fm.valid });
    }
  }

  return {
    ok: errors.length === 0,
    mode: verifyOnly ? 'verify' : 'sync',
    agentsMd: { exists: fs.existsSync(agentsMdPath), lines: agentsLines, maxLines: MAX_AGENTS_MD_LINES },
    skillsCount: skillsChecked.length,
    skills: skillsChecked,
    errors,
  };
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const res = syncAndVerifyRules({ verify: Boolean(args.verify) && !args.sync });
  if (!res.ok) {
    failResult(
      'RULES_SYNC_FAILED',
      `Rule verification failed (${res.errors.length} error(s)): ${res.errors[0]}`,
      'Fix AGENTS.md line count or .agents/skills/*/SKILL.md frontmatter.',
      res,
      isJson,
    );
  }
  emitResult(res, isJson, (d) =>
    `[sync-rules] OK (${d.mode}): AGENTS.md=${d.agentsMd.lines} lines, ${d.skillsCount} skill(s) in .agents/skills/.`);
}

if (isMainModule(import.meta.url)) {
  main();
}
