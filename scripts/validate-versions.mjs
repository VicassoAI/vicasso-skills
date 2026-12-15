#!/usr/bin/env node
// Each plugin has one version, declared in three manifests because each provider
// reads a different one. Drift is silent until someone asks which version they
// are running. Plugins version independently: case-flags and simple-survey may
// differ, but every manifest for the same plugin must agree.
//
// Usage: node scripts/validate-versions.mjs [--changed-since <git-ref>]
//
// With --changed-since, checks instead that every plugin changed since that ref
// also raised its version. Before opening a pull request:
//   node scripts/validate-versions.mjs --changed-since origin/main

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const ROOT = process.cwd()
const SEMVER_RE = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)*$/

const errors = []
const err = (m) => errors.push(m)

const dirs = (p) =>
  existsSync(p)
    ? readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
    : []

const readJson = (rel) => {
  const abs = join(ROOT, rel)
  if (!existsSync(abs)) return null
  try {
    return JSON.parse(readFileSync(abs, 'utf8'))
  } catch (e) {
    err(`${rel}: invalid JSON — ${e.message}`)
    return undefined
  }
}

// Claude Code caches a directly installed plugin under its version string, so a
// change shipped under the old version never reaches those installs. Each plugin
// answers for itself: touching plugins/<name>/ means raising <name>'s version,
// and a plugin nobody touched owes nothing. The comparison is against a commit
// rather than a release tag, so nothing ever has to be tagged.
const sinceAt = process.argv.indexOf('--changed-since')
if (sinceAt !== -1) {
  const ref = process.argv[sinceAt + 1]
  if (!ref || ref.startsWith('--')) {
    console.log('  ERROR  --changed-since needs a git ref, such as origin/main')
    process.exit(1)
  }

  const git = (...args) =>
    execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const attempt = (...args) => {
    try {
      return git(...args)
    } catch {
      return null
    }
  }

  // A branch is measured from where it forked, so work that reached main
  // afterwards is not mistaken for this branch's change. A shallow clone may
  // hold no common ancestor, and then the ref itself is the only base there is.
  const base = (
    attempt('merge-base', ref, 'HEAD') ?? attempt('rev-parse', '--verify', '--quiet', `${ref}^{commit}`)
  )?.trim()
  if (!base) {
    console.log(`  ERROR  cannot resolve "${ref}" to a commit — has it been fetched?`)
    process.exit(1)
  }

  const triple = (v) => v.split(/[-+]/)[0].split('.').map(Number)
  const older = (a, b) => {
    const [x, y] = [triple(a), triple(b)]
    for (let i = 0; i < 3; i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0)
    }
    return false
  }

  const passed = []
  for (const plugin of dirs(join(ROOT, 'plugins'))) {
    const dir = `plugins/${plugin}`
    // Untracked files are a change too, and `git diff` alone does not see them.
    const touched =
      git('diff', '--name-only', base, '--', dir).trim() !== '' ||
      git('ls-files', '--others', '--exclude-standard', '--', dir).trim() !== ''
    if (!touched) continue

    const now = readJson(`${dir}/plugin.json`)?.version
    let before
    try {
      const declared = JSON.parse(git('show', `${base}:${dir}/plugin.json`)).version
      if (typeof declared === 'string' && declared !== '') before = declared
    } catch {
      // No readable manifest at the base: the plugin is new, with nothing to outrun.
    }

    if (typeof now !== 'string' || now === '') {
      err(`${dir} changed, but ${dir}/plugin.json declares no version`)
    } else if (before === undefined) {
      passed.push(`${plugin} is new at ${now}.`)
    } else if (now === before) {
      err(`${dir} changed, but its version is still ${before}, so existing installs would keep the old copy`)
    } else if (older(now, before)) {
      err(`${dir}: version went backwards, from ${before} to ${now}`)
    } else {
      passed.push(`${plugin} ${before} -> ${now}.`)
    }
  }

  for (const e of errors) console.log(`  ERROR  ${e}`)
  if (errors.length) {
    console.log(`\n${errors.length} error(s). Raise the version in all three manifests of each plugin above.`)
    process.exit(1)
  }
  for (const line of passed) console.log(line)
  if (!passed.length) console.log(`no plugin changed since ${base.slice(0, 7)}.`)
  process.exit(0)
}

const sources = []
const declare = (plugin, label, rel, value, required) => sources.push({ plugin, label, rel, value, required })

for (const plugin of dirs(join(ROOT, 'plugins'))) {
  for (const [provider, rel] of [
    ['Agent Plugins', `plugins/${plugin}/plugin.json`],
    ['Claude', `plugins/${plugin}/.claude-plugin/plugin.json`],
    ['Codex', `plugins/${plugin}/.codex-plugin/plugin.json`],
  ]) {
    const manifest = readJson(rel)
    if (manifest === null) {
      err(`${rel} is missing`)
    } else if (manifest) {
      declare(plugin, `${plugin} (${provider})`, rel, manifest.version, true)
    }
  }
}

// Deliberately absent from both catalogs: Claude Code always prefers
// plugin.json's version, so a version here would be silently ignored and could
// only ever drift. The check stays in case one appears anyway.
for (const [label, rel] of [
  ['Claude catalog', '.claude-plugin/marketplace.json'],
  ['Codex catalog', '.agents/plugins/marketplace.json'],
]) {
  const catalog = readJson(rel)
  if (!catalog) continue
  for (const entry of catalog.plugins ?? []) {
    if (entry?.version !== undefined) {
      const name = entry?.name ?? 'unnamed'
      declare(name, `${label} entry "${name}"`, rel, entry.version, false)
    }
  }
}

for (const source of sources) {
  if (source.value === undefined || source.value === null || source.value === '') {
    if (source.required) err(`${source.rel}: "version" is missing — Codex requires it, and Claude Code compares it to decide whether an install is out of date`)
    continue
  }
  if (typeof source.value !== 'string') {
    err(`${source.rel}: "version" must be a string, got ${JSON.stringify(source.value)}`)
  } else if (!SEMVER_RE.test(source.value)) {
    err(`${source.rel}: "version" is "${source.value}", which is not a semantic version (MAJOR.MINOR.PATCH)`)
  }
}

const found = sources.filter((s) => typeof s.value === 'string' && s.value !== '')
const agreed = []

for (const plugin of [...new Set(found.map((s) => s.plugin))].sort()) {
  const mine = found.filter((s) => s.plugin === plugin)
  const distinct = [...new Set(mine.map((s) => s.value))].sort()

  if (distinct.length > 1) {
    err(`${plugin}: ${distinct.length} different versions declared across ${mine.length} manifests: ${distinct.join(', ')}`)
    // Grouped so the odd one out is visible without diffing the files by hand.
    console.log(`  ${plugin}`)
    for (const version of distinct) {
      console.log(`    ${version}`)
      for (const source of mine.filter((s) => s.value === version)) {
        console.log(`      ${source.label.padEnd(28)} ${source.rel}`)
      }
    }
    console.log('')
  } else {
    agreed.push(`${plugin} ${distinct[0]} agreed across ${mine.length} manifest(s).`)
  }
}

for (const e of errors) console.log(`  ERROR  ${e}`)
if (errors.length) {
  console.log(`\n${errors.length} error(s). Not ready to publish.`)
  process.exit(1)
}
for (const line of agreed) console.log(line)
