export const defaultSettings = {
  // ── Risk Thresholds ──
  stpThreshold: 75,
  lowRiskMax: 30,
  mediumRiskMax: 55,
  highRiskMax: 75,
  maxCoverageAutoApproval: 5000000,
  minCreditScore: 580,
  maxFraudScore: 70,
  maxClaimsPredictionForSTP: 40,

  // ── Checklist Toggles (configurable items only) ──
  checklistToggles: {
    doc_confidence: true,
    doc_external_data: true,
    elig_credit: true,
    elig_bankruptcy: true,
    elig_driving: true,
    elig_vehicle_age: true,
    elig_flood: true,
    elig_property_age: true,
    elig_age_life: true,
    elig_liens: true,
    elig_coverage: true
  },

  // ── Notification Settings ──
  emailNotificationsEnabled: true,
  notifyOnNewApplication: true,
  notifyOnHighPriorityFlag: true,
  notifyOnSTPApproval: false,
  notifyOnHumanReviewRequired: true,
  notifyOnInfoRequested: true,
  escalationTimeHours: 4,
  escalationRecipient: "senior_underwriter@company.com",

  // ── System Preferences ──
  defaultAssignee: "Unassigned",
  autoStartProcessing: true,
  showTechnicalDetails: false,
  auditLogRetentionDays: 90,
  maxConcurrentReviews: 5
};

