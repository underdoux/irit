#!/usr/bin/env node
const L = require('./lib');
const input = L.readInput();
L.emit('SubagentStart', L.subagentRules(L.readMode(L.projectDir(input))));
