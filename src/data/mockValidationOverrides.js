// Deliberate validation overrides for mock applications
// These create realistic failures/warnings for the First Validation Layer.

export const mockApplicationOverrides = {
  "APP-1041": {
    // Missing SSN and invalid VIN for auto application
    ssnLast4: "",
    vinNumber: "INVALID123",
  },
  "APP-1039": {
    // Multiple missing business/commercial details
    businessName: "",
    annualRevenue: "",
    ssnLast4: "",
    numberOfEmployees: "",
  },
  "APP-1040": {
    // Life/health style risk indicators
    smokerStatus: true,
    dateOfBirth: "1958-03-10",
  },
  "APP-1036": {
    // Older property with missing security info
    yearBuilt: "1942",
    hasSecuritySystem: null,
  },
};

