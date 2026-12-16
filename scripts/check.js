#!/usr/bin/env node
// Repository consistency check, run in CI and before every release:
//   versions agree, every skill and agent has valid frontmatter, hooks point at real files,
//   knowledge-base tables parse, CHANGELOG has the current version, third-party data keeps its license.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const errors = [];
const fail = (m) => errors.push(m);

const plugin = json('.claude-plugin/plugin.json');
const pkg = json('package.json');
const market = json('.claude-plugin/marketplace.json');
const entry = market.plugins.find((p) => p.name === plugin.name);
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(plugin.version)) fail(`plugin.json version "${plugin.version}" is not semver`);
if (pkg.version !== plugin.version) fail(`package.json version ${pkg.version} != plugin.json ${plugin.version}`);
if (!entry) fail('marketplace.json does not list the plugin');
else if (entry.version && entry.version !== plugin.version) fail(`marketplace.json version ${entry.version} != plugin.json ${plugin.version}`);
if (pkg.license !== plugin.license) fail('license differs between package.json and plugin.json');
if (!read('CHANGELOG.md').includes(`## [${plugin.version}]`)) fail(`CHANGELOG.md has no "## [${plugin.version}]" section`);
const tag = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : '';
if (tag && tag !== 'v' + plugin.version) fail(`tag ${tag} does not match version v${plugin.version}`);
const badge = read('README.md').match(/badge\/versi-([^-]+)-/);
if (badge && badge[1] !== plugin.version) fail(`README version badge ${badge[1]} != plugin.json ${plugin.version}`);

function frontmatter(file) {
  const m = read(file).match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) { fail(`${file}: missing frontmatter`); return {}; }
  return Object.fromEntries(m[1].split('\n').map((l) => l.match(/^(\w[\w-]*):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2]]));
}
for (const dir of fs.readdirSync(path.join(ROOT, 'skills'))) {
  const f = `skills/${dir}/SKILL.md`;
  if (!fs.existsSync(path.join(ROOT, f))) { fail(`${f} missing`); continue; }
  const fm = frontmatter(f);
  if (fm.name !== dir) fail(`${f}: name "${fm.name}" must equal folder "${dir}"`);
  if (!fm.description || fm.description.length < 20) fail(`${f}: description missing or too short`);
  if (fm.description && fm.description.length > 1024) fail(`${f}: description over 1024 chars`);
  if (!read('README.md').includes('/' + dir + '`')) fail(`README.md does not list /${dir}`);
}
for (const file of fs.readdirSync(path.join(ROOT, 'agents'))) {
  const fm = frontmatter(`agents/${file}`);
  if (fm.name !== file.replace(/\.md$/, '')) fail(`agents/${file}: name must equal file name`);
  if (!fm.description) fail(`agents/${file}: description missing`);
  if (!read('README.md').includes(fm.name)) fail(`README.md does not mention agent ${fm.name}`);
}
for (const [name, srv] of Object.entries(plugin.mcpServers || {})) {
  for (const arg of srv.args || []) {
    const m = String(arg).match(/^\$\{CLAUDE_PLUGIN_ROOT\}\/(.+)$/);
    if (m && !fs.existsSync(path.join(ROOT, m[1]))) fail(`mcpServers.${name}: ${arg} is missing`);
  }
  for (const [k, v] of Object.entries(srv.env || {})) {
    for (const ref of String(v).matchAll(/\$\{user_config\.([\w-]+)\}/g)) {
      if (!(plugin.userConfig || {})[ref[1]]) fail(`mcpServers.${name}.env.${k} uses user_config.${ref[1]}, which plugin.json userConfig does not declare`);
    }
  }
}
for (const [k, o] of Object.entries(plugin.userConfig || {})) {
  if (/token|key|secret|password/i.test(k) && !o.sensitive) fail(`userConfig.${k} looks secret but is not marked sensitive`);
}
const hooks = json('hooks/hooks.json').hooks;
for (const [event, groups] of Object.entries(hooks)) for (const g of groups) for (const h of g.hooks) {
  const m = h.command.match(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^"\s]+)/);
  if (!m || !fs.existsSync(path.join(ROOT, m[1]))) fail(`hooks.json ${event}: command points at a missing file: ${h.command}`);
}
const { parseCSV } = require('./kb.js');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(path.join(ROOT, 'kb')).filter((f) => f.endsWith('.csv'))) {
  const rows = parseCSV(fs.readFileSync(f, 'utf8'));
  if (!rows.length) fail(`${path.relative(ROOT, f)}: no rows`);
}
if (!fs.existsSync(path.join(ROOT, 'kb/uiux/LICENSE'))) fail('kb/uiux/LICENSE missing (required by the MIT license of the vendored data)');
if (fs.existsSync(path.join(ROOT, 'kb/cli')) && !fs.existsSync(path.join(ROOT, 'kb/cli/LICENSE'))) fail('kb/cli/LICENSE missing (required by the Apache-2.0 license of the vendored data)');
for (const f of ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md', 'SECURITY.md', 'CONTRIBUTING.md']) if (!fs.existsSync(path.join(ROOT, f))) fail(`${f} missing`);

if (errors.length) { console.error(errors.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
console.log(`✓ irit ${plugin.version}: versions, ${fs.readdirSync(path.join(ROOT, 'skills')).length} skills, agents, hooks, knowledge base and notices are consistent`);
