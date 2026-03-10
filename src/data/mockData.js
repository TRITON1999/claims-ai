// ── KPI Data (Dashboard) ──
export const kpiData = {
  totalApplications: { value: 1247, change: 12, direction: "up", isPositive: true },
  pendingReview: { value: 83, change: 5, direction: "up", isPositive: false },
  autoApproved: { value: 948, change: 18, direction: "up", isPositive: true },
  flaggedForReview: { value: 156, change: 8, direction: "down", isPositive: true },
  rejected: { value: 60, change: 3, direction: "down", isPositive: true }
};

// ── Chart Data (Dashboard) ──
export const applicationsTrendData = [
  { date: "Mar 4", submitted: 45, autoApproved: 30, flagged: 10 },
  { date: "Mar 5", submitted: 52, autoApproved: 40, flagged: 8 },
  { date: "Mar 6", submitted: 38, autoApproved: 28, flagged: 7 },
  { date: "Mar 7", submitted: 65, autoApproved: 50, flagged: 12 },
  { date: "Mar 8", submitted: 70, autoApproved: 55, flagged: 11 },
  { date: "Mar 9", submitted: 55, autoApproved: 42, flagged: 9 },
  { date: "Mar 10", submitted: 62, autoApproved: 48, flagged: 10 }
];

export const riskDistributionData = [
  { name: "Low Risk", value: 58, color: "#22C55E" },
  { name: "Medium Risk", value: 27, color: "#F59E0B" },
  { name: "High Risk", value: 12, color: "#F97316" },
  { name: "Critical", value: 3, color: "#EF4444" }
];

// ── Initial Applications (shown in Dashboard table + used across the app) ──
export const initialApplications = [
  {
    id: "APP-1042",
    name: "Sarah Johnson",
    type: "Home",
    date: "Mar 10, 2026",
    riskScore: 25,
    status: "Auto-Approved",
    personalInfo: {
      firstName: "Sarah",
      lastName: "Johnson",
      dateOfBirth: "01/15/1990",
      age: 36,
      gender: "Female",
      email: "sarah@email.com",
      phone: "5551234567",
      addressLine1: "123 Oak Street",
      addressLine2: "",
      city: "Portland",
      state: "OR",
      zipCode: "97201",
      ssnLast4: "4521"
    },
    insuranceDetails: {
      insuranceType: "Home",
      coverageAmount: "500000",
      policyStartDate: "2026-04-01",
      paymentFrequency: "Monthly",
      hasPreviousInsurance: true,
      previousInsurerName: "StateFarm",
      propertyType: "Single Family",
      yearBuilt: "2005",
      squareFootage: "2100",
      numberOfStories: "2",
      constructionType: "Wood Frame",
      hasSecuritySystem: true,
      hasFireAlarm: true,
      hasSwimmingPool: false
    },
    documents: [
      {
        fileName: "property_deed_main_st.pdf",
        size: "3.2 MB",
        type: "Property Deed",
        confidence: 92
      },
      {
        fileName: "home_inspection_feb2026.pdf",
        size: "5.7 MB",
        type: "Home Inspection Report",
        confidence: 89
      },
      {
        fileName: "homeowners_insurance_dec.pdf",
        size: "1.3 MB",
        type: "Current Insurance Declaration",
        confidence: 87
      }
    ],
    auditLog: [],
    validationResults: null,
    externalData: null,
    checklistResults: null,
    riskAssessment: null,
    humanReview: null,
    policy: null
  },
  {
    id: "APP-1041",
    name: "Michael Chen",
    type: "Auto",
    date: "Mar 10, 2026",
    riskScore: 72,
    status: "In Review"
  },
  {
    id: "APP-1040",
    name: "Emily Rodriguez",
    type: "Life",
    date: "Mar 9, 2026",
    riskScore: 45,
    status: "Pending"
  },
  {
    id: "APP-1039",
    name: "James Wilson",
    type: "Commercial",
    date: "Mar 9, 2026",
    riskScore: 88,
    status: "Rejected"
  },
  {
    id: "APP-1038",
    name: "Priya Patel",
    type: "Health",
    date: "Mar 9, 2026",
    riskScore: 15,
    status: "Auto-Approved"
  },
  {
    id: "APP-1037",
    name: "Robert Kim",
    type: "Auto",
    date: "Mar 8, 2026",
    riskScore: 67,
    status: "Manually Approved"
  },
  {
    id: "APP-1036",
    name: "Amanda Foster",
    type: "Home",
    date: "Mar 8, 2026",
    riskScore: 52,
    status: "In Review"
  },
  {
    id: "APP-1035",
    name: "David Thompson",
    type: "Life",
    date: "Mar 7, 2026",
    riskScore: 91,
    status: "Rejected"
  }
];

