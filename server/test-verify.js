#!/usr/bin/env node

/**
 * Test Verification Script
 * Verifies that all test files are properly configured
 */

const fs = require('fs');
const path = require('path');

const testFiles = [];
const errors = [];
const warnings = [];

function findTestFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findTestFiles(filePath, fileList);
    } else if (file.endsWith('.spec.ts') || file.endsWith('.e2e-spec.ts')) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

console.log('🔍 Verifying test setup...\n');

// Find all test files
const srcDir = path.join(__dirname, 'src');
const testDir = path.join(__dirname, 'test');

if (fs.existsSync(srcDir)) {
  const unitTests = findTestFiles(srcDir);
  testFiles.push(...unitTests);
  console.log(`✅ Found ${unitTests.length} unit test files`);
}

if (fs.existsSync(testDir)) {
  const e2eTests = findTestFiles(testDir);
  testFiles.push(...e2eTests);
  console.log(`✅ Found ${e2eTests.length} E2E test files`);
}

// Check for required test files
const requiredTests = [
  'src/auth/auth.service.spec.ts',
  'src/patients/patients.service.spec.ts',
  'src/opd/opd.service.spec.ts',
  'src/ipd/ipd.service.spec.ts',
  'src/billing/billing.service.spec.ts',
  'src/laboratory/laboratory.service.spec.ts',
  'src/discharge/discharge.service.spec.ts',
  'src/reports/reports.service.spec.ts',
  'test/app.e2e-spec.ts',
];

console.log('\n📋 Checking required test files...\n');

requiredTests.forEach((testFile) => {
  const fullPath = path.join(__dirname, testFile);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${testFile}`);
  } else {
    errors.push(`❌ Missing: ${testFile}`);
    console.log(`❌ ${testFile}`);
  }
});

// Check Jest configuration
console.log('\n⚙️  Checking Jest configuration...\n');

const jestConfig = path.join(__dirname, 'jest.config.js');
const jestE2EConfig = path.join(__dirname, 'jest-e2e.config.js');

if (fs.existsSync(jestConfig)) {
  console.log('✅ jest.config.js found');
} else {
  errors.push('❌ jest.config.js not found');
}

if (fs.existsSync(jestE2EConfig)) {
  console.log('✅ jest-e2e.config.js found');
} else {
  errors.push('❌ jest-e2e.config.js not found');
}

// Check test helpers
const testHelpers = path.join(__dirname, 'test', 'helpers', 'test-helpers.ts');
if (fs.existsSync(testHelpers)) {
  console.log('✅ test-helpers.ts found');
} else {
  warnings.push('⚠️  test-helpers.ts not found');
}

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 Test Verification Summary');
console.log('='.repeat(50));
console.log(`Total test files: ${testFiles.length}`);
console.log(`Required tests: ${requiredTests.length}`);

if (errors.length > 0) {
  console.log('\n❌ Errors:');
  errors.forEach((error) => console.log(`  ${error}`));
}

if (warnings.length > 0) {
  console.log('\n⚠️  Warnings:');
  warnings.forEach((warning) => console.log(`  ${warning}`));
}

if (errors.length === 0 && warnings.length === 0) {
  console.log('\n✅ All checks passed!');
  process.exit(0);
} else {
  console.log('\n⚠️  Some issues found. Please review above.');
  process.exit(errors.length > 0 ? 1 : 0);
}
