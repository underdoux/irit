#!/usr/bin/env node
// Usage: mode.js <off|lite|full|ultra> [--project <dir>]  Saves the irit level (user-wide by default).
const fs = require('fs');
const path = require('path');
const { LEVELS, userModeFile } = require('../hooks/lib');
const [level, flag, dir] = process.argv.slice(2);
if (!LEVELS.includes(level)) { console.error('level must be one of: ' + LEVELS.join(', ')); process.exit(1); }
const file = flag === '--project' ? path.join(dir || process.cwd(), '.irit', 'mode') : userModeFile();
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, level + '\n');
console.log('irit ' + level + ' saved to ' + file);
