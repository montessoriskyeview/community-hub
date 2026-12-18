#!/usr/bin/env node

const {spawn} = require('child_process');
const path = require('path');

console.log('Running test coverage...\n');

// Full suite with coverage. Staged filenames from lint-staged are ignored.
const testProcess = spawn('npm', ['run', 'test:coverage'], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    CI: 'true', // Force CI mode for consistent results
  }
});

testProcess.on('close', (code) => {
  console.log(`\nCoverage run finished with exit code: ${code}`);

  if (code === 0) {
    console.log('Coverage passed.');
    process.exit(0);
  } else {
    console.log('Coverage failed. Fix the failures before committing.');
    process.exit(1);
  }
});

testProcess.on('error', (error) => {
  console.error('Error running coverage:', error);
  process.exit(1);
}); 