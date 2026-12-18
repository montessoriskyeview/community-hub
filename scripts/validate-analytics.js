#!/usr/bin/env node

/**
 * Analytics Setup Validation Script
 * 
 * This script validates that the analytics configuration hasn't changed
 * Run with: node scripts/validate-analytics.js
 */

const fs = require('fs');
const path = require('path');

// Expected analytics configuration
const EXPECTED_CONFIG = {
  measurementIds: {
    analytics: 'G-0FTM2V6DK7',
    ads: 'AW-16665018583',
    secondary: 'G-EW5S4BY15P', // Commented out but tracked
  },
  scriptUrls: {
    analytics: 'https://www.googletagmanager.com/gtag/js?id=G-0FTM2V6DK7',
    ads: 'https://www.googletagmanager.com/gtag/js?id=AW-16665018583',
  },
  consentDefaults: {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  },
  storageKey: 'consent_state',
  criticalResources: ['/logo_192.webp', '/og-image.webp'],
  conversionIds: {
    email: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-',
    phone: 'AW-16665018583/mY27CN7niPQaENeBwIo-',
    default: 'AW-16665018583/vFD0CPHVzcgZENeBwIo-',
  },
  // Retired. Periods no longer carry this label, and it must not return to live code.
  retiredSlotConversionId: 'AW-16665018583/J6ldCMiWifQaENeBwIo-',
  analyticsHosts: ['montessoriskyeview.com', 'www.montessoriskyeview.com'],
};

const LIVE_FILES = [
  'public/index.html',
  'src/utils/googleTag.ts',
  'src/utils/performance.ts',
  'src/utils/analytics.ts',
  'src/components/shared/EmailContact.tsx',
  'src/components/shared/PhoneContact.tsx',
  'src/components/shared/EnrollmentButton.tsx',
  'src/i18n/entities/enrollments.ts',
];

function validateHtmlFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  // Check measurement IDs (only primary and analytics for HTML)
  const htmlMeasurementIds = {
    analytics: EXPECTED_CONFIG.measurementIds.analytics,
    ads: EXPECTED_CONFIG.measurementIds.ads,
  };

  Object.entries(htmlMeasurementIds).forEach(([key, expectedId]) => {
    if (!content.includes(expectedId)) {
      errors.push(`❌ Missing measurement ID: ${expectedId} (${key})`);
    } else {
      console.log(`✅ Found measurement ID: ${expectedId} (${key})`);
    }
  });

  // One gtag.js download. Google Ads is a second destination, not a second file.
  if (!content.includes(EXPECTED_CONFIG.scriptUrls.analytics)) {
    errors.push(`❌ Missing script URL: ${EXPECTED_CONFIG.scriptUrls.analytics} (analytics)`);
  } else {
    console.log(`✅ Found shared script URL: ${EXPECTED_CONFIG.scriptUrls.analytics}`);
  }
  if (content.includes(EXPECTED_CONFIG.scriptUrls.ads)) {
    errors.push(`❌ Google Ads is loaded as a second gtag.js file: ${EXPECTED_CONFIG.scriptUrls.ads}`);
  } else {
    console.log('✅ Google Ads reuses the GA4 gtag.js installation');
  }
  if (!content.includes('requestIdleCallback') || !content.includes('setTimeout')) {
    errors.push('❌ Missing idle scheduling with a setTimeout fallback');
  } else {
    console.log('✅ Analytics download is scheduled with requestIdleCallback and setTimeout');
  }
  if (!content.includes('HOME_MIN_DELAY_MS')) {
    errors.push('❌ Missing homepage delay before the analytics download');
  } else {
    console.log('✅ Homepage delays the analytics library');
  }

  // Check consent defaults
  Object.entries(EXPECTED_CONFIG.consentDefaults).forEach(([key, expectedValue]) => {
    if (!content.includes(`'${key}': '${expectedValue}'`)) {
      warnings.push(`⚠️  Consent default may have changed: ${key} = ${expectedValue}`);
    } else {
      console.log(`✅ Found consent default: ${key} = ${expectedValue}`);
    }
  });

  // Check for critical patterns
  const criticalPatterns = [
    'window.dataLayer = window.dataLayer || []',
    'function gtag(){dataLayer.push(arguments);}',
    "gtag('js', new Date())",
    "gtag('consent', 'default'",
    "gtag('config', 'G-0FTM2V6DK7'",
    "gtag('config', 'AW-16665018583'",
  ];

  criticalPatterns.forEach(pattern => {
    if (!content.includes(pattern)) {
      errors.push(`❌ Missing critical pattern: ${pattern}`);
    } else {
      console.log(`✅ Found critical pattern: ${pattern}`);
    }
  });

  return {errors, warnings};
}

function validateGoogleTagFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  const requiredConstants = {
    GA4_MEASUREMENT_ID: EXPECTED_CONFIG.measurementIds.analytics,
    GOOGLE_ADS_ID: EXPECTED_CONFIG.measurementIds.ads,
  };

  Object.entries(requiredConstants).forEach(([name, expectedId]) => {
    if (!content.includes(`${name} = '${expectedId}'`)) {
      errors.push(`❌ Missing ${name} = '${expectedId}'`);
    } else {
      console.log(`✅ Found ${name}: ${expectedId}`);
    }
  });

  if (!content.includes(EXPECTED_CONFIG.measurementIds.secondary)) {
    warnings.push(
      `⚠️  Unused measurement ID is not mentioned: ${EXPECTED_CONFIG.measurementIds.secondary}`
    );
  } else if (
    content.includes(`= '${EXPECTED_CONFIG.measurementIds.secondary}'`)
  ) {
    errors.push(
      `❌ Unused measurement ID is assigned: ${EXPECTED_CONFIG.measurementIds.secondary}`
    );
  } else {
    console.log(
      `✅ Unused measurement ID stays unassigned: ${EXPECTED_CONFIG.measurementIds.secondary}`
    );
  }

  if (!content.includes('gtag/js?id=${GA4_MEASUREMENT_ID}')) {
    errors.push('❌ Shared gtag.js URL is not built from the GA4 measurement ID');
  } else {
    console.log('✅ Shared gtag.js URL uses the GA4 measurement ID');
  }
  if (content.includes('gtag/js?id=${GOOGLE_ADS_ID}') || content.includes(EXPECTED_CONFIG.scriptUrls.ads)) {
    errors.push('❌ Google Ads is a second gtag.js download');
  } else {
    console.log('✅ Google Ads is not a second gtag.js download');
  }
  if (!content.includes("gtag('config', adsId")) {
    errors.push('❌ Google Ads config is missing');
  } else {
    console.log('✅ Google Ads stays configured on the shared tag');
  }

  Object.entries(EXPECTED_CONFIG.consentDefaults).forEach(([key, expectedValue]) => {
    if (!content.includes(`${key}: '${expectedValue}'`)) {
      errors.push(`❌ Missing consent default: ${key} = ${expectedValue}`);
    } else {
      console.log(`✅ Found consent default: ${key} = ${expectedValue}`);
    }
  });

  EXPECTED_CONFIG.analyticsHosts.forEach(host => {
    if (!content.includes(`'${host}'`)) {
      errors.push(`❌ Missing analytics host: ${host}`);
    } else {
      console.log(`✅ Found analytics host: ${host}`);
    }
  });

  if (!content.includes('function isAnalyticsHost')) {
    errors.push('❌ Missing isAnalyticsHost');
  } else {
    console.log('✅ Found isAnalyticsHost');
  }

  return {errors, warnings};
}

function validatePerformanceFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  // IDs live in googleTag.ts. This file should use those constants.
  ['GA4_MEASUREMENT_ID', 'GOOGLE_ADS_ID', 'isAnalyticsHost', 'scheduleSharedGoogleTag'].forEach(name => {
    if (!content.includes(name)) {
      errors.push(`❌ Missing googleTag import usage: ${name}`);
    } else {
      console.log(`✅ Uses googleTag export: ${name}`);
    }
  });
  if (!content.includes("from './googleTag'")) {
    errors.push("❌ performance.ts does not import from './googleTag'");
  } else {
    console.log("✅ performance.ts imports measurement IDs from googleTag.ts");
  }

  const secondaryId = EXPECTED_CONFIG.measurementIds.secondary;
  const secondaryIsActive = content.split('\n').some(line => {
    const trimmed = line.trim();
    return (
      trimmed.includes(secondaryId) &&
      !trimmed.startsWith('//') &&
      !trimmed.startsWith('*')
    );
  });
  if (!content.includes(secondaryId)) {
    warnings.push(
      `⚠️  Secondary measurement ID not found in performance.ts: ${secondaryId} - may be commented out`
    );
  } else if (secondaryIsActive) {
    errors.push(`❌ Secondary measurement ID is active in performance.ts: ${secondaryId}`);
  } else {
    console.log(`✅ Secondary measurement ID stays commented out: ${secondaryId}`);
  }

  const consentFields = [
    'analytics_storage',
    'ad_storage',
    'ad_user_data',
    'ad_personalization',
  ];
  consentFields.forEach(field => {
    if (!content.includes(field)) {
      errors.push(`❌ applyAnalyticsConsent is missing ${field}`);
    } else {
      console.log(`✅ Consent update includes ${field}`);
    }
  });

  // Check storage key
  if (!content.includes(EXPECTED_CONFIG.storageKey)) {
    errors.push(`❌ Missing storage key: ${EXPECTED_CONFIG.storageKey}`);
  } else {
    console.log(`✅ Found storage key: ${EXPECTED_CONFIG.storageKey}`);
  }

  // Check critical resources
  EXPECTED_CONFIG.criticalResources.forEach(resource => {
    if (!content.includes(resource)) {
      warnings.push(`⚠️  Critical resource not found: ${resource}`);
    } else {
      console.log(`✅ Found critical resource: ${resource}`);
    }
  });

  // Check for critical classes and interfaces
  const criticalTypes = [
    'GoogleAnalyticsLoader',
    'ConsentManager',
    'PerformanceMonitor',
    'PerformanceOptimizer',
    'trackEvent',
    'trackPageView',
    'updateConsent',
    'getConsent',
  ];

  criticalTypes.forEach(type => {
    if (!content.includes(type)) {
      errors.push(`❌ Missing critical type: ${type}`);
    } else {
      console.log(`✅ Found critical type: ${type}`);
    }
  });

  return {errors, warnings};
}

function validateAnalyticsHelpers(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  const labels = {
    EMAIL_CONVERSION_LABEL: EXPECTED_CONFIG.conversionIds.email,
    PHONE_CONVERSION_LABEL: EXPECTED_CONFIG.conversionIds.phone,
    ENROLLMENT_CONVERSION_LABEL: EXPECTED_CONFIG.conversionIds.default,
  };

  Object.entries(labels).forEach(([name, expectedId]) => {
    if (!content.includes(`${name} = '${expectedId}'`)) {
      errors.push(`❌ Missing ${name}: ${expectedId}`);
    } else {
      console.log(`✅ Found ${name}: ${expectedId}`);
    }
  });

  [
    'trackEmailConversion',
    'trackPhoneConversion',
    'trackEnrollmentConversion',
    'trackEnrollmentSelect',
  ].forEach(helper => {
    if (!content.includes(`export const ${helper}`)) {
      errors.push(`❌ Missing helper: ${helper}`);
    } else {
      console.log(`✅ Found helper: ${helper}`);
    }
  });

  return {errors, warnings};
}

function validateHelperCaller(filePath, helperName) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  if (!content.includes(helperName)) {
    errors.push(`❌ ${filePath} does not call ${helperName}`);
  } else {
    console.log(`✅ ${filePath} calls ${helperName}`);
  }

  if (!content.includes("from '../../utils/analytics'")) {
    errors.push(`❌ ${filePath} does not import analytics helpers`);
  } else {
    console.log(`✅ ${filePath} imports analytics helpers`);
  }

  if (content.includes(EXPECTED_CONFIG.retiredSlotConversionId)) {
    errors.push(`❌ Retired slot conversion label is in ${filePath}`);
  }

  return {errors, warnings};
}

function validateEnrollmentsFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  if (!content.includes(`DEFAULT_CONVERSION_ID = '${EXPECTED_CONFIG.conversionIds.default}'`)) {
    errors.push(`❌ Missing default conversion ID: ${EXPECTED_CONFIG.conversionIds.default}`);
  } else {
    console.log(`✅ Found default conversion ID: ${EXPECTED_CONFIG.conversionIds.default}`);
  }

  if (content.includes(EXPECTED_CONFIG.retiredSlotConversionId)) {
    errors.push(
      `❌ Retired slot conversion label must stay out of live enrollment config: ${EXPECTED_CONFIG.retiredSlotConversionId}`
    );
  } else {
    console.log('✅ Retired slot conversion label is not in the enrollment config');
  }

  const criticalFunctions = [
    'getActiveEnrollmentPeriods',
    'getNextActiveEnrollmentPeriod',
    'getEnrollmentPeriod',
  ];

  criticalFunctions.forEach(func => {
    if (!content.includes(func)) {
      errors.push(`❌ Missing critical function: ${func}`);
    } else {
      console.log(`✅ Found critical function: ${func}`);
    }
  });

  return {errors, warnings};
}

function validateRetiredLabelAbsent() {
  console.log('\n🔍 Checking live files for the retired slot conversion label...');
  const errors = [];
  const warnings = [];

  LIVE_FILES.forEach(filePath => {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(EXPECTED_CONFIG.retiredSlotConversionId)) {
      errors.push(
        `❌ Retired slot conversion label is in ${filePath}: ${EXPECTED_CONFIG.retiredSlotConversionId}`
      );
    }
  });

  if (errors.length === 0) {
    console.log('✅ Retired slot conversion label is absent from live analytics code');
  }

  return {errors, warnings};
}

function main() {
  console.log('🚀 Analytics Setup Validation');
  console.log('=============================');

  let allErrors = [];
  let allWarnings = [];

  // Validate HTML file
  const htmlResult = validateHtmlFile('public/index.html');
  allErrors.push(...htmlResult.errors);
  allWarnings.push(...htmlResult.warnings);

  const googleTagResult = validateGoogleTagFile('src/utils/googleTag.ts');
  allErrors.push(...googleTagResult.errors);
  allWarnings.push(...googleTagResult.warnings);

  const perfResult = validatePerformanceFile('src/utils/performance.ts');
  allErrors.push(...perfResult.errors);
  allWarnings.push(...perfResult.warnings);

  const helpersResult = validateAnalyticsHelpers('src/utils/analytics.ts');
  allErrors.push(...helpersResult.errors);
  allWarnings.push(...helpersResult.warnings);

  const emailResult = validateHelperCaller(
    'src/components/shared/EmailContact.tsx',
    'trackEmailConversion'
  );
  allErrors.push(...emailResult.errors);
  allWarnings.push(...emailResult.warnings);

  const phoneResult = validateHelperCaller(
    'src/components/shared/PhoneContact.tsx',
    'trackPhoneConversion'
  );
  allErrors.push(...phoneResult.errors);
  allWarnings.push(...phoneResult.warnings);

  const enrollmentButtonResult = validateHelperCaller(
    'src/components/shared/EnrollmentButton.tsx',
    'trackEnrollmentSelect'
  );
  allErrors.push(...enrollmentButtonResult.errors);
  allWarnings.push(...enrollmentButtonResult.warnings);

  const enrollmentsResult = validateEnrollmentsFile('src/i18n/entities/enrollments.ts');
  allErrors.push(...enrollmentsResult.errors);
  allWarnings.push(...enrollmentsResult.warnings);

  const retiredResult = validateRetiredLabelAbsent();
  allErrors.push(...retiredResult.errors);
  allWarnings.push(...retiredResult.warnings);

  // Summary
  console.log('\n📊 Validation Summary');
  console.log('=====================');

  if (allErrors.length === 0 && allWarnings.length === 0) {
    console.log('✅ All checks passed! Analytics setup is valid.');
    process.exit(0);
  }

  if (allWarnings.length > 0) {
    console.log(`\n⚠️  Warnings (${allWarnings.length}):`);
    allWarnings.forEach(warning => console.log(warning));
  }

  if (allErrors.length > 0) {
    console.log(`\n❌ Errors (${allErrors.length}):`);
    allErrors.forEach(error => console.log(error));
    console.log('\n🚨 Analytics setup validation failed!');
    process.exit(1);
  }

  console.log('\n✅ Analytics setup validation completed with warnings.');
  process.exit(0);
}

// Run validation
if (require.main === module) {
  main();
}

module.exports = {
  validateHtmlFile,
  validateGoogleTagFile,
  validatePerformanceFile,
  validateAnalyticsHelpers,
  validateHelperCaller,
  validateEnrollmentsFile,
  validateRetiredLabelAbsent,
  EXPECTED_CONFIG,
}; 