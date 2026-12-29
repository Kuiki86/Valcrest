'use strict';
// RC11 extracts single-line functions with new Function(). Load the real hit
// resolver with its dependencies in the test process, leaving RC11 unchanged.
const path = require('node:path');
const host = require(path.resolve('tests/helpers/host.cjs'));
const {attackTargetCheck} = host.load(['attackTargetCheck']);
if (typeof attackTargetCheck !== 'function') throw Error('Missing native hit resolver');
globalThis.attackTargetCheck = attackTargetCheck;
