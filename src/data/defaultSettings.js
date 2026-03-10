export const defaultSettings = {
  // ── Fraud Thresholds ──
  fraudScoreHighThreshold: 70, // Above this → recommend investigation
  fraudScoreMediumThreshold: 40, // Above this → flag for careful review

  // ── Confidence Thresholds ──
  highConfidenceThreshold: 80, // Above this → AI recommends approve
  lowConfidenceThreshold: 40, // Below this → AI recommends investigate/deny

  // ── Payout Thresholds ──
  autoPayoutLimit: 10000, // Claims below this + high confidence → quick approval
  seniorReviewThreshold: 100000, // Claims above this → require senior adjuster

  // ── Amount Inflation Detection ──
  amountInflationWarning: 20, // % above fair value → warning flag
  amountInflationCritical: 50, // % above fair value → critical flag

  // ── Claims Velocity ──
  maxClaimsPerYear: 3, // More than this → review flag

  // ── Depreciation Rates ──
  autoDepreciationRate: 8, // % for auto claims
  propertyDepreciationRate: 5, // % for property claims

  // ── Co-insurance ──
  defaultCoInsuranceRate: 20, // % policyholder share (health claims)

  // ── Checklist Toggles ──
  checklistToggles: {
    doc_confidence: true,
    doc_external_data: true,
    fraud_auto_flag: true,
    claims_velocity: true,
    amount_inflation: true,
    weather_verification: true,
    policy_active: true, // cannot be disabled
    incident_covered: true, // cannot be disabled
  },

  // ── Notification Settings ──
  emailNotificationsEnabled: true,
  notifyOnNewClaim: true,
  notifyOnHighPriorityFraud: true,
  notifyOnClaimReadyForReview: true,
  notifyOnSettlementIssued: false,
  escalationTimeHours: 4,
  escalationRecipient: "senior_adjuster@company.com",

  // ── System Preferences ──
  defaultAssignee: "Unassigned",
  autoStartProcessing: true,
  showTechnicalDetails: false,
  auditLogRetentionDays: 90,
  maxConcurrentReviews: 5,
};

