import type { DiscountType, PlanUpsertInput } from './billing';
import { FEATURE_CODES, FEATURE_DESCRIPTIONS, type FeatureCode } from './tenant';

/**
 * Default commercial catalogue seeded on first run. These are FICTIONAL
 * development defaults for a configurable platform: platform operators may edit
 * plans, add-ons, discounts and FX rates at runtime, and re-seeding only fills
 * in rows whose codes are missing, leaving edited rows untouched.
 *
 * Pricing is a flat list price in the global base currency (USD). Capacity
 * limits (employee/branch/kiosk/admin) are enforced server-side; null means
 * unlimited. Tenants are charged in their own currency after an FX conversion
 * at payment time (see {@link CURRENCY_RATE_SEED}).
 */

/* ------------------------------ Feature catalog ---------------------------- */

export interface FeatureCatalogSeed {
  code: FeatureCode;
  name: string;
  description: string;
  category: string;
  hasLimit: boolean;
  defaultLimit: number | null;
  sortOrder: number;
}

/** `[code, display name, category]` — description comes from the shared map. */
const FEATURE_CATALOG_ROWS: Array<[FeatureCode, string, string]> = [
  [FEATURE_CODES.EMPLOYEE_MANAGEMENT, 'Employee management', 'Core HR'],
  [FEATURE_CODES.ATTENDANCE_TRACKING, 'Attendance tracking', 'Core HR'],
  [FEATURE_CODES.LEAVE_MANAGEMENT, 'Leave management', 'Core HR'],
  [FEATURE_CODES.PAYROLL, 'Philippine Payroll Supported', 'Core HR'],
  [FEATURE_CODES.SELF_SERVICE_PORTAL, 'Self-service portal', 'Core HR'],
  [FEATURE_CODES.SCHEDULING, 'Scheduling', 'Core HR'],
  [FEATURE_CODES.ADVANCED_REPORTS, 'Advanced reports', 'Advanced'],
  [FEATURE_CODES.AUDIT_LOG, 'Audit log', 'Advanced'],
  [FEATURE_CODES.OFFLINE_ATTENDANCE, 'Offline attendance', 'Advanced'],
  [FEATURE_CODES.MULTI_BRANCH, 'Multi-branch', 'Advanced'],
  [FEATURE_CODES.KIOSK_ATTENDANCE, 'Kiosk attendance', 'Kiosk'],
  [FEATURE_CODES.QR_CREDENTIALS, 'QR credentials', 'Kiosk'],
  [FEATURE_CODES.FACE_RECOGNITION, 'Face recognition', 'Kiosk'],
  [FEATURE_CODES.SSO, 'Single sign-on', 'Enterprise'],
  [FEATURE_CODES.API_ACCESS, 'API access', 'Enterprise'],
  [FEATURE_CODES.CUSTOM_BRANDING, 'Custom branding', 'Enterprise'],
  [FEATURE_CODES.CUSTOM_DOMAIN, 'Custom domain', 'Enterprise'],
  [FEATURE_CODES.EMAIL_SUPPORT, 'Email support', 'Support'],
  [FEATURE_CODES.PRIORITY_SUPPORT, 'Priority support', 'Support'],
  [FEATURE_CODES.DEDICATED_MANAGER, 'Dedicated manager', 'Support'],
];

/** Every feature code with its catalogue description, ready to seed. */
export const FEATURE_CATALOG_SEED: FeatureCatalogSeed[] = FEATURE_CATALOG_ROWS.map(
  ([code, name, category], index) => ({
    code,
    name,
    description: FEATURE_DESCRIPTIONS[code],
    category,
    hasLimit: false,
    defaultLimit: null,
    sortOrder: (index + 1) * 10,
  }),
);

/* -------------------------------- Plan catalog ----------------------------- */

const CORE_HR: FeatureCode[] = [
  FEATURE_CODES.EMPLOYEE_MANAGEMENT,
  FEATURE_CODES.ATTENDANCE_TRACKING,
  FEATURE_CODES.SELF_SERVICE_PORTAL,
];

/**
 * Eight flat-price tiers (USD) from a free entry tier to a custom enterprise
 * plan. Each tier inherits the previous tier's features. `ANNUAL` is priced at
 * ten months (≈16.67% saving) for every paid tier.
 */
export const PLAN_CATALOG_SEED: PlanUpsertInput[] = [
  {
    code: 'FREE',
    name: 'Free',
    description: 'Get started with core HR for a small team.',
    currency: 'USD',
    basePriceMonthly: 0,
    basePriceAnnual: null,
    annualDiscountPct: null,
    employeeLimit: 10,
    branchLimit: 1,
    kioskLimit: 0,
    adminLimit: 2,
    supportLevel: 'Community',
    trialDays: 14,
    features: [...CORE_HR, FEATURE_CODES.EMAIL_SUPPORT],
    isActive: true,
    isArchived: false,
    sortOrder: 10,
  },
  {
    code: 'STARTER',
    name: 'Starter',
    description: 'Leave & scheduling for growing teams.',
    currency: 'USD',
    basePriceMonthly: 29,
    basePriceAnnual: 290,
    annualDiscountPct: 16.67,
    employeeLimit: 25,
    branchLimit: 1,
    kioskLimit: 1,
    adminLimit: 3,
    supportLevel: 'Email',
    trialDays: null,
    features: [...CORE_HR, FEATURE_CODES.EMAIL_SUPPORT, FEATURE_CODES.LEAVE_MANAGEMENT, FEATURE_CODES.SCHEDULING],
    isActive: true,
    isArchived: false,
    sortOrder: 20,
  },
  {
    code: 'GROWTH',
    name: 'Growth',
    description: 'Payroll, kiosk attendance and QR credentials.',
    currency: 'USD',
    basePriceMonthly: 59,
    basePriceAnnual: 590,
    annualDiscountPct: 16.67,
    employeeLimit: 75,
    branchLimit: 3,
    kioskLimit: 3,
    adminLimit: 5,
    supportLevel: 'Email',
    trialDays: null,
    features: [
      ...CORE_HR,
      FEATURE_CODES.EMAIL_SUPPORT,
      FEATURE_CODES.LEAVE_MANAGEMENT,
      FEATURE_CODES.SCHEDULING,
      FEATURE_CODES.PAYROLL,
      FEATURE_CODES.ADVANCED_REPORTS,
      FEATURE_CODES.KIOSK_ATTENDANCE,
      FEATURE_CODES.QR_CREDENTIALS,
      FEATURE_CODES.PRIORITY_SUPPORT,
    ],
    isActive: true,
    isArchived: false,
    sortOrder: 30,
  },
  {
    code: 'BUSINESS',
    name: 'Business',
    description: 'Multi-branch operations with a full audit log.',
    currency: 'USD',
    basePriceMonthly: 119,
    basePriceAnnual: 1190,
    annualDiscountPct: 16.67,
    employeeLimit: 150,
    branchLimit: 5,
    kioskLimit: 10,
    adminLimit: 10,
    supportLevel: 'Priority',
    trialDays: null,
    features: [
      ...CORE_HR,
      FEATURE_CODES.LEAVE_MANAGEMENT,
      FEATURE_CODES.SCHEDULING,
      FEATURE_CODES.PAYROLL,
      FEATURE_CODES.ADVANCED_REPORTS,
      FEATURE_CODES.KIOSK_ATTENDANCE,
      FEATURE_CODES.QR_CREDENTIALS,
      FEATURE_CODES.MULTI_BRANCH,
      FEATURE_CODES.AUDIT_LOG,
      FEATURE_CODES.OFFLINE_ATTENDANCE,
      FEATURE_CODES.PRIORITY_SUPPORT,
    ],
    isActive: true,
    isArchived: false,
    sortOrder: 40,
  },
  {
    code: 'PROFESSIONAL',
    name: 'Professional',
    description: 'Face recognition, API access and custom branding.',
    currency: 'USD',
    basePriceMonthly: 199,
    basePriceAnnual: 1990,
    annualDiscountPct: 16.67,
    employeeLimit: 300,
    branchLimit: 10,
    kioskLimit: 25,
    adminLimit: 20,
    supportLevel: 'Priority',
    trialDays: null,
    features: [
      ...CORE_HR,
      FEATURE_CODES.LEAVE_MANAGEMENT,
      FEATURE_CODES.SCHEDULING,
      FEATURE_CODES.PAYROLL,
      FEATURE_CODES.ADVANCED_REPORTS,
      FEATURE_CODES.AUDIT_LOG,
      FEATURE_CODES.OFFLINE_ATTENDANCE,
      FEATURE_CODES.MULTI_BRANCH,
      FEATURE_CODES.KIOSK_ATTENDANCE,
      FEATURE_CODES.QR_CREDENTIALS,
      FEATURE_CODES.FACE_RECOGNITION,
      FEATURE_CODES.API_ACCESS,
      FEATURE_CODES.CUSTOM_BRANDING,
      FEATURE_CODES.PRIORITY_SUPPORT,
    ],
    isActive: true,
    isArchived: false,
    sortOrder: 50,
  },
  {
    code: 'SCALE',
    name: 'Scale',
    description: 'Single sign-on and higher capacity ceilings.',
    currency: 'USD',
    basePriceMonthly: 349,
    basePriceAnnual: 3490,
    annualDiscountPct: 16.67,
    employeeLimit: 600,
    branchLimit: 25,
    kioskLimit: 50,
    adminLimit: 40,
    supportLevel: 'Priority',
    trialDays: null,
    features: [
      ...CORE_HR,
      FEATURE_CODES.LEAVE_MANAGEMENT,
      FEATURE_CODES.SCHEDULING,
      FEATURE_CODES.PAYROLL,
      FEATURE_CODES.ADVANCED_REPORTS,
      FEATURE_CODES.AUDIT_LOG,
      FEATURE_CODES.OFFLINE_ATTENDANCE,
      FEATURE_CODES.MULTI_BRANCH,
      FEATURE_CODES.KIOSK_ATTENDANCE,
      FEATURE_CODES.QR_CREDENTIALS,
      FEATURE_CODES.FACE_RECOGNITION,
      FEATURE_CODES.API_ACCESS,
      FEATURE_CODES.CUSTOM_BRANDING,
      FEATURE_CODES.SSO,
      FEATURE_CODES.PRIORITY_SUPPORT,
    ],
    isActive: true,
    isArchived: false,
    sortOrder: 60,
  },
  {
    code: 'ENTERPRISE',
    name: 'Enterprise',
    description: 'Custom domain and a dedicated account manager.',
    currency: 'USD',
    basePriceMonthly: 599,
    basePriceAnnual: 5990,
    annualDiscountPct: 16.67,
    employeeLimit: 1500,
    branchLimit: 50,
    kioskLimit: 100,
    adminLimit: 100,
    supportLevel: 'Dedicated',
    trialDays: null,
    features: [
      ...CORE_HR,
      FEATURE_CODES.LEAVE_MANAGEMENT,
      FEATURE_CODES.SCHEDULING,
      FEATURE_CODES.PAYROLL,
      FEATURE_CODES.ADVANCED_REPORTS,
      FEATURE_CODES.AUDIT_LOG,
      FEATURE_CODES.OFFLINE_ATTENDANCE,
      FEATURE_CODES.MULTI_BRANCH,
      FEATURE_CODES.KIOSK_ATTENDANCE,
      FEATURE_CODES.QR_CREDENTIALS,
      FEATURE_CODES.FACE_RECOGNITION,
      FEATURE_CODES.API_ACCESS,
      FEATURE_CODES.CUSTOM_BRANDING,
      FEATURE_CODES.SSO,
      FEATURE_CODES.CUSTOM_DOMAIN,
      FEATURE_CODES.PRIORITY_SUPPORT,
      FEATURE_CODES.DEDICATED_MANAGER,
    ],
    isActive: true,
    isArchived: false,
    sortOrder: 70,
  },
  {
    code: 'ENTERPRISE_CUSTOM',
    name: 'Enterprise Custom',
    description: 'Unlimited capacity, quoted on request.',
    currency: 'USD',
    basePriceMonthly: null,
    basePriceAnnual: null,
    annualDiscountPct: null,
    employeeLimit: null,
    branchLimit: null,
    kioskLimit: null,
    adminLimit: null,
    supportLevel: 'Dedicated',
    trialDays: null,
    features: [
      ...CORE_HR,
      FEATURE_CODES.LEAVE_MANAGEMENT,
      FEATURE_CODES.SCHEDULING,
      FEATURE_CODES.PAYROLL,
      FEATURE_CODES.ADVANCED_REPORTS,
      FEATURE_CODES.AUDIT_LOG,
      FEATURE_CODES.OFFLINE_ATTENDANCE,
      FEATURE_CODES.MULTI_BRANCH,
      FEATURE_CODES.KIOSK_ATTENDANCE,
      FEATURE_CODES.QR_CREDENTIALS,
      FEATURE_CODES.FACE_RECOGNITION,
      FEATURE_CODES.API_ACCESS,
      FEATURE_CODES.CUSTOM_BRANDING,
      FEATURE_CODES.SSO,
      FEATURE_CODES.CUSTOM_DOMAIN,
      FEATURE_CODES.PRIORITY_SUPPORT,
      FEATURE_CODES.DEDICATED_MANAGER,
    ],
    isActive: true,
    isArchived: false,
    sortOrder: 80,
  },
];

/* -------------------------------- Add-on catalog --------------------------- */

export interface AddonCatalogSeed {
  code: string;
  name: string;
  description: string;
  currency: string;
  priceMonthly: number;
  priceAnnual: number;
  billingInterval: 'MONTHLY' | 'ANNUAL';
  featureCodes: FeatureCode[];
  sortOrder: number;
}

export const ADDON_CATALOG_SEED: AddonCatalogSeed[] = [
  {
    code: 'EXTRA_KIOSK',
    name: 'Extra kiosk device',
    description: 'Add one more kiosk terminal license to the plan.',
    currency: 'USD',
    priceMonthly: 9,
    priceAnnual: 90,
    billingInterval: 'MONTHLY',
    featureCodes: [],
    sortOrder: 10,
  },
  {
    code: 'FACE_RECOGNITION',
    name: 'Face recognition',
    description: 'Enable face recognition capture on kiosks.',
    currency: 'USD',
    priceMonthly: 29,
    priceAnnual: 290,
    billingInterval: 'MONTHLY',
    featureCodes: [FEATURE_CODES.FACE_RECOGNITION],
    sortOrder: 20,
  },
  {
    code: 'ADVANCED_REPORTS',
    name: 'Advanced reports',
    description: 'Analytics and exportable advanced reporting suite.',
    currency: 'USD',
    priceMonthly: 19,
    priceAnnual: 190,
    billingInterval: 'MONTHLY',
    featureCodes: [FEATURE_CODES.ADVANCED_REPORTS],
    sortOrder: 30,
  },
  {
    code: 'API_ACCESS',
    name: 'API access',
    description: 'Programmatic access and integrations.',
    currency: 'USD',
    priceMonthly: 39,
    priceAnnual: 390,
    billingInterval: 'MONTHLY',
    featureCodes: [FEATURE_CODES.API_ACCESS],
    sortOrder: 40,
  },
  {
    code: 'SSO',
    name: 'Single sign-on',
    description: 'SAML/OIDC single sign-on for the tenant.',
    currency: 'USD',
    priceMonthly: 49,
    priceAnnual: 490,
    billingInterval: 'MONTHLY',
    featureCodes: [FEATURE_CODES.SSO],
    sortOrder: 50,
  },
];

/* ------------------------------- Discount rules ---------------------------- */

export interface DiscountRuleSeed {
  code: string;
  name: string;
  type: DiscountType;
  value: number;
  maxSelfServePct: number | null;
}

export const DISCOUNT_RULE_SEED: DiscountRuleSeed[] = [
  { code: 'ANNUAL_SAVER', name: 'Annual saver (2 months free)', type: 'PERCENTAGE', value: 16.67, maxSelfServePct: 16.67 },
  { code: 'LAUNCH_PROMO', name: 'Launch promotion', type: 'PERCENTAGE', value: 10, maxSelfServePct: 10 },
  { code: 'PARTNER_RATE', name: 'Partner rate', type: 'PERCENTAGE', value: 25, maxSelfServePct: 10 },
  { code: 'NONPROFIT', name: 'Non-profit credit', type: 'FLAT', value: 100, maxSelfServePct: null },
];

/* ------------------------------- Currency rates ---------------------------- */

export interface CurrencyRateSeed {
  code: string;
  ratePerUsd: number;
}

/**
 * Illustrative FX rates (units of currency per 1 USD) used to quote a tenant's
 * charge in its own currency. Replace with live rates before non-development
 * use. USD is implicitly 1.
 */
export const CURRENCY_RATE_SEED: CurrencyRateSeed[] = [
  { code: 'USD', ratePerUsd: 1 },
  { code: 'PHP', ratePerUsd: 56.5 },
  { code: 'SGD', ratePerUsd: 1.35 },
  { code: 'AUD', ratePerUsd: 1.52 },
  { code: 'EUR', ratePerUsd: 0.92 },
  { code: 'GBP', ratePerUsd: 0.79 },
];
