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
    analytics: 'G-PY0XJZNFX5',
    ads: 'AW-16665018583',
    additionalAds: 'AW-17350740316',
    secondary: 'G-EW5S4BY15P', // Commented out but tracked
  },
  scriptUrls: {
    analytics: 'https://www.googletagmanager.com/gtag/js?id=G-PY0XJZNFX5',
    ads: 'https://www.googletagmanager.com/gtag/js?id=AW-16665018583',
    additionalAds: 'https://www.googletagmanager.com/gtag/js?id=AW-17350740316',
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
    tourLead: 'AW-17350740316/DL7BCNCnuNkdENySvdFA',
  },
  // Retired. Periods no longer carry this label, and it must not return to live code.
  retiredSlotConversionId: 'AW-16665018583/J6ldCMiWifQaENeBwIo-',
  analyticsHosts: ['montessoriskyeview.com', 'www.montessoriskyeview.com'],
};

const LIVE_FILES = [
  'public/index.html',
  'src/lib/tracking/config.ts',
  'src/lib/tracking/googleTag.ts',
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
    additionalAds: EXPECTED_CONFIG.measurementIds.additionalAds,
  };

  Object.entries(htmlMeasurementIds).forEach(([key, expectedId]) => {
    if (!content.includes(expectedId)) {
      errors.push(`❌ Missing measurement ID: ${expectedId} (${key})`);
    } else {
      console.log(`✅ Found measurement ID: ${expectedId} (${key})`);
    }
  });

  // One gtag.js download per installation. The primary Ads account stays
  // a destination on the GA4 tag. The additional Ads account is its own tag.
  if (!content.includes(EXPECTED_CONFIG.scriptUrls.analytics)) {
    errors.push(`❌ Missing script URL: ${EXPECTED_CONFIG.scriptUrls.analytics} (analytics)`);
  } else {
    console.log(`✅ Found shared script URL: ${EXPECTED_CONFIG.scriptUrls.analytics}`);
  }
  if (content.includes(EXPECTED_CONFIG.scriptUrls.ads)) {
    errors.push(`❌ Google Ads is loaded as a second gtag.js file: ${EXPECTED_CONFIG.scriptUrls.ads}`);
  } else {
    console.log('✅ Primary Google Ads reuses the GA4 gtag.js installation');
  }
  if (!content.includes(EXPECTED_CONFIG.scriptUrls.additionalAds)) {
    errors.push(
      `❌ Missing second Google tag loader: ${EXPECTED_CONFIG.scriptUrls.additionalAds}`
    );
  } else {
    console.log(`✅ Found second Google tag loader: ${EXPECTED_CONFIG.scriptUrls.additionalAds}`);
  }
  const analyticsLoaderCount = content.split(EXPECTED_CONFIG.scriptUrls.analytics).length - 1;
  const additionalAdsLoaderCount = content.split(EXPECTED_CONFIG.scriptUrls.additionalAds).length - 1;
  if (analyticsLoaderCount !== 1) {
    errors.push(
      `❌ Expected one GA4 gtag.js loader, found ${analyticsLoaderCount}`
    );
  }
  if (additionalAdsLoaderCount !== 1) {
    errors.push(
      `❌ Expected one additional Ads gtag.js loader, found ${additionalAdsLoaderCount}`
    );
  }
  if (!content.includes('msv-google-tag-G-PY0XJZNFX5') || !content.includes('msv-google-tag-AW-17350740316')) {
    errors.push('❌ Missing unique script ids for the Google tag loaders');
  } else {
    console.log('✅ Google tag loaders use unique script ids');
  }
  if ((content.match(/function gtag\(\)\{dataLayer\.push\(arguments\);\}/g) || []).length !== 1) {
    errors.push('❌ Expected one gtag stub');
  } else {
    console.log('✅ One gtag stub is installed');
  }
  if ((content.match(/gtag\('js', new Date\(\)\)/g) || []).length !== 1) {
    errors.push('❌ Expected one gtag js initialization');
  } else {
    console.log('✅ gtag js is initialized once');
  }
  if (content.includes('googletagmanager.com/gtm.js')) {
    errors.push('❌ Tag Manager is loaded from the HTML bootstrap');
  } else {
    console.log('✅ Tag Manager is not loaded from the HTML bootstrap');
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
    "gtag('config', 'G-PY0XJZNFX5'",
    "gtag('config', 'AW-16665018583'",
    "gtag('config', 'AW-17350740316'",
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

function validateTrackingConfigFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  const requiredConstants = {
    PRIMARY_GA4_MEASUREMENT_ID: EXPECTED_CONFIG.measurementIds.analytics,
    PRIMARY_GOOGLE_ADS_ID: EXPECTED_CONFIG.measurementIds.ads,
    ADDITIONAL_GOOGLE_ADS_ID: EXPECTED_CONFIG.measurementIds.additionalAds,
  };

  Object.entries(requiredConstants).forEach(([name, expectedId]) => {
    if (!content.includes(`${name} = '${expectedId}'`)) {
      errors.push(`❌ Missing ${name} = '${expectedId}'`);
    } else {
      console.log(`✅ Found ${name}: ${expectedId}`);
    }
  });

  if (!content.includes(`UNUSED_GA4_MEASUREMENT_ID = '${EXPECTED_CONFIG.measurementIds.secondary}'`)) {
    errors.push(
      `❌ Unused measurement ID is not recorded: ${EXPECTED_CONFIG.measurementIds.secondary}`
    );
  } else {
    console.log(
      `✅ Unused measurement ID stays unused: ${EXPECTED_CONFIG.measurementIds.secondary}`
    );
  }

  if (content.includes(`id: '${EXPECTED_CONFIG.measurementIds.secondary}'`)) {
    errors.push(
      `❌ Unused measurement ID is a live destination: ${EXPECTED_CONFIG.measurementIds.secondary}`
    );
  }

  if (!content.includes('GOOGLE_TAG_INSTALLATIONS')) {
    errors.push('❌ Tracking config is missing GOOGLE_TAG_INSTALLATIONS');
  } else {
    console.log('✅ Tracking config lists Google tag installations');
  }

  if (!content.includes('loaderId: ADDITIONAL_GOOGLE_ADS_ID')) {
    errors.push('❌ Additional Google Ads account is not its own tag loader');
  } else {
    console.log('✅ Additional Google Ads account is its own tag loader');
  }

  if (!content.includes('id: ADDITIONAL_GOOGLE_ADS_ID') && !content.includes("id: 'AW-17350740316'")) {
    errors.push('❌ Additional Google Ads destination is not registered');
  } else {
    console.log('✅ Additional Google Ads destination is registered');
  }

  const labels = {
    email: EXPECTED_CONFIG.conversionIds.email,
    phone: EXPECTED_CONFIG.conversionIds.phone,
    enrollment: EXPECTED_CONFIG.conversionIds.default,
    tourLead: EXPECTED_CONFIG.conversionIds.tourLead,
  };
  Object.entries(labels).forEach(([name, expectedId]) => {
    if (!content.includes(`sendTo: '${expectedId}'`)) {
      errors.push(`❌ Missing ${name} conversion label: ${expectedId}`);
    } else {
      console.log(`✅ Found ${name} conversion label: ${expectedId}`);
    }
  });

  if (
    !/GOOGLE_TAG_MANAGER_CONTAINERS[\s\S]*?=\s*\[\s*\]/.test(content)
  ) {
    warnings.push('⚠️  Tag Manager container list is no longer empty');
  } else {
    console.log('✅ Tag Manager stays uninstalled');
  }

  if (content.includes('GTM-')) {
    errors.push('❌ A Tag Manager container ID is present in tracking config');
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

  return {errors, warnings};
}

function validateGoogleTagFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  if (!content.includes('PRIMARY_GA4_MEASUREMENT_ID') || !content.includes('PRIMARY_GOOGLE_ADS_ID')) {
    errors.push('❌ googleTag.ts does not read destination IDs from tracking config');
  } else {
    console.log('✅ googleTag.ts reads destination IDs from tracking config');
  }

  if (!content.includes('googleTagScriptUrl')) {
    errors.push('❌ Shared gtag.js URL is not built from the tracking config helper');
  } else {
    console.log('✅ Shared gtag.js URL uses the tracking config helper');
  }
  if (!content.includes('GOOGLE_TAG_INSTALLATIONS')) {
    errors.push('❌ googleTag.ts does not load installations from tracking config');
  } else {
    console.log('✅ googleTag.ts loads installations from tracking config');
  }
  if (content.includes('gtag/js?id=${GOOGLE_ADS_ID}') || content.includes(EXPECTED_CONFIG.scriptUrls.ads)) {
    errors.push('❌ Primary Google Ads is a separate gtag.js download');
  } else {
    console.log('✅ Primary Google Ads is not a separate gtag.js download');
  }
  if (!content.includes("gtag('config', destination.id")) {
    errors.push('❌ Destination config loop is missing');
  } else {
    console.log('✅ Destinations stay configured on the shared tags');
  }
  if (!content.includes('loadGoogleTagScripts')) {
    errors.push('❌ googleTag.ts does not load one script per installation');
  } else {
    console.log('✅ googleTag.ts loads one script per installation');
  }

  if (!content.includes('GOOGLE_TAG_CONSENT_DEFAULT')) {
    errors.push('❌ Missing consent defaults');
  } else {
    console.log('✅ Found consent defaults');
  }

  if (!content.includes('function isAnalyticsHost')) {
    errors.push('❌ Missing isAnalyticsHost');
  } else {
    console.log('✅ Found isAnalyticsHost');
  }

  if (!content.includes('googleTagManagerOwnsGoogleTag')) {
    errors.push('❌ Missing Tag Manager ownership guard');
  } else {
    console.log('✅ Tag Manager cannot double-load the Google tag');
  }

  return {errors, warnings};
}

function validateGoogleTagCompatFile(filePath) {
  console.log(`\n🔍 Validating ${filePath}...`);

  const content = fs.readFileSync(filePath, 'utf8');
  let errors = [];
  let warnings = [];

  if (!content.includes("from '../lib/tracking/googleTag'")) {
    errors.push('❌ Compatibility googleTag.ts does not re-export the tracking module');
  } else {
    console.log('✅ Compatibility googleTag.ts re-exports the tracking module');
  }

  ['GA4_MEASUREMENT_ID', 'GOOGLE_ADS_ID', 'scheduleSharedGoogleTag'].forEach(name => {
    if (!content.includes(name)) {
      errors.push(`❌ Compatibility googleTag.ts is missing ${name}`);
    } else {
      console.log(`✅ Compatibility export present: ${name}`);
    }
  });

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
    EMAIL_CONVERSION_LABEL: 'CONFIG_EMAIL_CONVERSION_LABEL',
    PHONE_CONVERSION_LABEL: 'CONFIG_PHONE_CONVERSION_LABEL',
    ENROLLMENT_CONVERSION_LABEL: 'CONFIG_ENROLLMENT_CONVERSION_LABEL',
  };

  Object.entries(labels).forEach(([name, configName]) => {
    if (!content.includes(`${name} = ${configName}`) && !content.includes(`${name} = '`)) {
      errors.push(`❌ Missing ${name}`);
    } else {
      console.log(`✅ Found ${name}`);
    }
  });

  if (!content.includes("from '../lib/tracking/config'")) {
    errors.push('❌ analytics.ts does not read conversion labels from tracking config');
  } else {
    console.log('✅ analytics.ts reads conversion labels from tracking config');
  }

  [
    'trackEmailConversion',
    'trackPhoneConversion',
    'trackEnrollmentConversion',
    'trackEnrollmentSelect',
    'trackTourLeadConversion',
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

  if (
    !content.includes(`DEFAULT_CONVERSION_ID = '${EXPECTED_CONFIG.conversionIds.default}'`) &&
    !content.includes('DEFAULT_CONVERSION_ID = ENROLLMENT_CONVERSION_LABEL')
  ) {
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

  const trackingConfigResult = validateTrackingConfigFile('src/lib/tracking/config.ts');
  allErrors.push(...trackingConfigResult.errors);
  allWarnings.push(...trackingConfigResult.warnings);

  const googleTagResult = validateGoogleTagFile('src/lib/tracking/googleTag.ts');
  allErrors.push(...googleTagResult.errors);
  allWarnings.push(...googleTagResult.warnings);

  const googleTagCompatResult = validateGoogleTagCompatFile('src/utils/googleTag.ts');
  allErrors.push(...googleTagCompatResult.errors);
  allWarnings.push(...googleTagCompatResult.warnings);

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
  validateTrackingConfigFile,
  validateGoogleTagFile,
  validateGoogleTagCompatFile,
  validatePerformanceFile,
  validateAnalyticsHelpers,
  validateHelperCaller,
  validateEnrollmentsFile,
  validateRetiredLabelAbsent,
  EXPECTED_CONFIG,
}; 