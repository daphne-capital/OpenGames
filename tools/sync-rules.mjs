// Verifies `AGENTS.md` (<140 lines), validates `.agents/skills/*/SKILL.md` against the strict
// `agentskills.io` YAML frontmatter specification, syncs/verifies `.claude/skills/*/SKILL.md`,
// and verifies all 7 AI coding harness bridge files exist.
// Usage: node tools/sync-rules.mjs [--verify] [--json]

import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  parseArgs,
  emitResult,
  failResult,
  isMainModule,
} from './lib/cli.mjs';

export const MAX_AGENTS_MD_LINES = 140;

export const HARNESS_BRIDGE_FILES = Object.freeze([
  'CLAUDE.md',
  'GEMINI.md',
  '.cursor/rules/opengames.mdc',
  '.windsurf/rules/opengames.md',
  '.clinerules/opengames.md',
  '.github/copilot-instructions.md',
  '.aider.conf.yml',
]);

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

function countLines(text) {
  const lines = text.split(/\r?\n/);
  return lines.length > 1 && lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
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

  // 2. Verify / sync .agents/skills/*/SKILL.md -> .claude/skills/*/SKILL.md
  const srcSkillsRoot = path.join(rootDir, '.agents', 'skills');
  const dstSkillsRoot = path.join(rootDir, '.claude', 'skills');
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
      const dstSkillMd = path.join(dstSkillsRoot, skillDir, 'SKILL.md');
      if (!fs.existsSync(srcSkillMd)) {
        errors.push(`Missing SKILL.md in .agents/skills/${skillDir}/`);
        continue;
      }
      const srcContent = fs.readFileSync(srcSkillMd, 'utf8');
      const fm = validateSkillFrontmatter(srcContent, skillDir);
      if (!fm.valid) {
        for (const e of fm.errors) errors.push(`.agents/skills/${skillDir}/SKILL.md: ${e}`);
      }

      let synced = false;
      if (verifyOnly) {
        if (!fs.existsSync(dstSkillMd)) {
          errors.push(`Missing mirrored skill .claude/skills/${skillDir}/SKILL.md (run 'node tools/sync-rules.mjs' to sync).`);
        } else {
          const dstContent = fs.readFileSync(dstSkillMd, 'utf8');
          if (srcContent.replace(/\r\n/g, '\n') !== dstContent.replace(/\r\n/g, '\n')) {
            errors.push(`Drift detected between .agents/skills/${skillDir}/SKILL.md and .claude/skills/${skillDir}/SKILL.md.`);
          } else {
            synced = true;
          }
        }
      } else {
        fs.mkdirSync(path.dirname(dstSkillMd), { recursive: true });
        fs.writeFileSync(dstSkillMd, srcContent, 'utf8');
        synced = true;
      }

      skillsChecked.push({ name: skillDir, validFrontmatter: fm.valid, synced });
    }

    if (fs.existsSync(dstSkillsRoot)) {
      const srcSet = new Set(dirs);
      for (const dstEntry of fs.readdirSync(dstSkillsRoot, { withFileTypes: true })) {
        if (!dstEntry.isDirectory() || dstEntry.name.startsWith('.')) continue;
        if (!srcSet.has(dstEntry.name)) {
          if (verifyOnly) {
            errors.push(`Orphaned skill directory .claude/skills/${dstEntry.name} not present in .agents/skills/.`);
          } else {
            fs.rmSync(path.join(dstSkillsRoot, dstEntry.name), { recursive: true, force: true });
          }
        }
      }
    }
  }

  // 3. Verify all 7 harness bridge files exist and are non-empty
  const bridges = [];
  for (const rel of HARNESS_BRIDGE_FILES) {
    const full = path.join(rootDir, rel);
    const exists = fs.existsSync(full) && fs.statSync(full).isFile() && fs.statSync(full).size > 0;
    if (!exists) {
      errors.push(`Missing or empty harness bridge file: ${rel}`);
    }
    bridges.push({ file: rel, exists });
  }

  return {
    ok: errors.length === 0,
    mode: verifyOnly ? 'verify' : 'sync',
    agentsMd: { exists: fs.existsSync(agentsMdPath), lines: agentsLines, maxLines: MAX_AGENTS_MD_LINES },
    skillsCount: skillsChecked.length,
    skills: skillsChecked,
    bridgesCount: bridges.filter((b) => b.exists).length,
    expectedBridges: HARNESS_BRIDGE_FILES.length,
    bridges,
    errors,
  };
}

function main() {
  const args = parseArgs();
  const isJson = Boolean(args.json);
  const res = syncAndVerifyRules({ verify: Boolean(args.verify) });
  if (!res.ok) {
    failResult(
      'RULES_SYNC_FAILED',
      `Rule verification failed (${res.errors.length} error(s)): ${res.errors[0]}`,
      'Run `node tools/sync-rules.mjs` to re-sync .claude/skills and fix any frontmatter or bridge errors.',
      res,
      isJson,
    );
  }
  emitResult(res, isJson, (d) =>
    `[sync-rules] OK (${d.mode}): AGENTS.md=${d.agentsMd.lines} lines, ${d.skillsCount} skill(s), ${d.bridgesCount}/${d.expectedBridges} harness bridges.`);
}

if (isMainModule(import.meta.url)) {
  main();
}
