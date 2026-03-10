
## PROJECT OVERVIEW

This is a **frontend-only demo application** that simulates an AI-driven insurance claims processing pipeline. When a policyholder (who ALREADY has an insurance policy) experiences an incident (car accident, property damage, medical expense, etc.), they file a claim. The AI system processes the claim through multiple stages — document extraction, policy validation, external data enrichment, fraud detection, and payout estimation — then presents its findings and recommendation to a HUMAN claims adjuster who makes the FINAL decision on every claim.

**KEY PRINCIPLE: Human Always Decides.** The AI processes, analyzes, and recommends. But a human adjuster ALWAYS makes the final decision — approve, deny, partial approve, request more info, or escalate to investigation. Even high-confidence AI approvals require human confirmation. The AI makes the human's job faster, not unnecessary.

**CRITICAL:** There is NO real AI, ML, OCR, NLP, or backend. Everything is simulated using:

* Hardcoded mock data
* Simple string matching for document classification
* JavaScript if/else logic for validations and fraud detection
* `setTimeout` timers for processing animations
* Math formulas for fraud scores and payout calculations

---

## TECH STACK

| Technology | Purpose |
| --- | --- |
| **React 18+** | UI framework (functional components + hooks ONLY) |
| **React Router v6** | Client-side routing |
| **Tailwind CSS** | Styling (utility-first) |
| **Recharts** | Charts and data visualization |
| **Lucide React** | Icon library |
| **React Context API** | Global state management (`ClaimsContext` + `SettingsContext`) |

> **DO NOT** install or use any libraries not listed above.

---

## ALL SCREENS (14 Total)

| # | Screen Name | Route | Description |
| --- | --- | --- | --- |
| 1 | Dashboard/Overview | `/` | KPI cards, charts, recent claims table |
| 2 | Claim Submission | `/claims/new` | Multi-step wizard: claimant/policy info, incident details, documents, review |
| 3 | Document Intake & Classification | `/claims/:claimId/documents` | Simulated AI processing of claim documents |
| 4 | Policy Validation | `/claims/:claimId/validation` | Validates claim against existing policy (active? covered? within limits?) |
| 5 | External Data Enrichment | `/claims/:claimId/external-data` | Simulated API calls to police, repair cost, weather, fraud databases |
| 6 | Fraud Detection & Analysis | `/claims/:claimId/fraud-detection` | Fraud score, red flags, claim timeline, pattern analysis |
| 7 | Payout Estimation | `/claims/:claimId/payout-estimation` | Step-by-step payout calculation with waterfall chart |
| 8 | AI Summary & Recommendation | `/claims/:claimId/ai-summary` | Consolidated findings + AI recommendation hand-off |
| 9 | Claims Review Queue | `/review-queue` | All claims awaiting human review, prioritized |
| 10 | Human Review & Decision | `/review/:claimId` | Full case view + adjuster decision panel |
| 11 | Settlement / Denial Issuance | `/claims/:claimId/settlement` | Generate settlement letter, denial notice, or investigation referral |
| 12 | Audit Log | `/audit-log` or `/claims/:claimId/audit` | Comprehensive decision log |
| 13 | Feedback Loop | `/feedback` | AI accuracy metrics, human corrections, model retraining |
| 14 | Settings | `/settings` | Configurable thresholds, checklist toggles, system preferences |

---

## FOLDER STRUCTURE

```text
/src
  /components
    /Layout
      Layout.jsx
      Sidebar.jsx
      TopNav.jsx
    /Dashboard
      DashboardPage.jsx
      KPICard.jsx
      ClaimsChart.jsx
      SeverityDistributionChart.jsx
      RecentClaimsTable.jsx
      QuickActions.jsx
    /ClaimForm
      ClaimFormPage.jsx
      FormStepper.jsx
      StepClaimantPolicy.jsx
      StepIncidentDetails.jsx
      StepSupportingDocuments.jsx
      StepReviewSubmit.jsx
      SuccessModal.jsx
    /DocumentIntake
      DocumentIntakePage.jsx
      ProcessingPipeline.jsx
      DocumentProcessingCard.jsx
      ExtractedFieldsTable.jsx
      ProcessingSummary.jsx
    /PolicyValidation
      PolicyValidationPage.jsx
      ValidationScanBar.jsx
      ValidationCategoryCard.jsx
      ValidationCheckRow.jsx
      MissingInfoRequestPanel.jsx
      ValidationSummary.jsx
    /ExternalData
      ExternalDataPage.jsx
      DataSourceCard.jsx
      DataPointRow.jsx
      TechnicalDetailsPanel.jsx
      EnrichmentSummary.jsx
      RiskImpactPreview.jsx
    /FraudDetection
      FraudDetectionPage.jsx
      FraudScoreGauge.jsx
      RedFlagCard.jsx
      ClaimTimeline.jsx
      PatternAnalysis.jsx
      FraudFactorsChart.jsx
      FraudSummary.jsx
    /PayoutEstimation
      PayoutEstimationPage.jsx
      PayoutSummaryCard.jsx
      WaterfallChart.jsx
      PayoutStepTable.jsx
      ItemizedBreakdown.jsx
      ComparableClaims.jsx
    /AISummary
      AISummaryPage.jsx
      ExecutiveSummary.jsx
      PipelineSummaryPanel.jsx
      DocumentViewer.jsx
      AIReasoningNotes.jsx
    /ReviewQueue
      ReviewQueuePage.jsx
      QueueStatsBar.jsx
      QueueFilterBar.jsx
      QueueTable.jsx
    /HumanReview
      HumanReviewDetailPage.jsx
      ClaimantSummary.jsx
      AIRecommendationCard.jsx
      PayoutBreakdownPanel.jsx
      FraudAnalysisPanel.jsx
      DocumentsPanel.jsx
      DecisionPanel.jsx
    /Settlement
      SettlementPage.jsx
      SettlementLetter.jsx
      DenialNotice.jsx
      InvestigationReferral.jsx
      IssuanceAnimation.jsx
    /AuditLog
      AuditLogPage.jsx
      AuditTable.jsx
      AuditTimeline.jsx
      AuditFilterBar.jsx
    /Feedback
      FeedbackPage.jsx
      PerformanceMetrics.jsx
      AccuracyTrendChart.jsx
      OverrideBreakdownCharts.jsx
      PayoutAccuracyChart.jsx
      CorrectionsTable.jsx
      RetrainingStatusCard.jsx
    /Settings
      SettingsPage.jsx
      ClaimsThresholdsTab.jsx
      ChecklistConfigTab.jsx
      NotificationSettingsTab.jsx
      SystemPreferencesTab.jsx
    /shared
      TextInput.jsx
      SelectInput.jsx
      RadioGroup.jsx
      FileUploadZone.jsx
      StatusBadge.jsx
      Toast.jsx
      SemiCircleGauge.jsx
  /context
    ClaimsContext.jsx
    SettingsContext.jsx
  /data
    mockData.js
    mockPolicies.js
    externalDataSources.js
    externalDataMocks.js
    mockAuditData.js
    mockFeedbackData.js
    reviewQueueData.js
    defaultSettings.js
  /utils
    validationEngine.js
    policyValidator.js
    documentExtractor.js
    documentConfidence.js
    mockDocumentGenerator.js
    fraudEngine.js
    payoutCalculator.js
    riskCalculations.js
    checklistEngine.js
    priorityEngine.js
    enrichmentCalculations.js
    formatters.js
  /constants
    usStates.js
    documentKeywordMap.js
    claimFieldConfig.js
  App.jsx
  index.jsx
  index.css

```

---

## GLOBAL STATE ARCHITECTURE

### 1. ClaimsContext — The Single Source of Truth for ALL Claim Data

```jsx
// /src/context/ClaimsContext.jsx

import { createContext, useContext, useState } from "react";
import { initialClaims } from "../data/mockData";

const ClaimsContext = createContext();

export const ClaimsProvider = ({ children }) => {
  const [claims, setClaims] = useState(initialClaims);

  const addClaim = (newClaim) => {
    setClaims((prev) => [newClaim, ...prev]);
  };

  const updateClaim = (claimId, updates) => {
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id !== claimId) return claim;
        if (typeof updates === "function") {
          return { ...claim, ...updates(claim) };
        }
        return { ...claim, ...updates };
      })
    );
  };

  const getClaim = (claimId) => {
    return claims.find((c) => c.id === claimId) || null;
  };

  const addAuditLogEntry = (claimId, entry) => {
    updateClaim(claimId, (claim) => ({
      auditLog: [
        ...(claim.auditLog || []),
        {
          ...entry,
          timestamp: entry.timestamp || new Date().toISOString(),
        },
      ],
    }));
  };

  return (
    <ClaimsContext.Provider
      value={{ claims, addClaim, updateClaim, getClaim, addAuditLogEntry }}
    >
      {children}
    </ClaimsContext.Provider>
  );
};

export const useClaims = () => {
  const context = useContext(ClaimsContext);
  if (!context) throw new Error("useClaims must be used within ClaimsProvider");
  return context;
};

```

**HOW SCREENS USE THIS:**

```javascript
// Read a claim:
const { getClaim } = useClaims();
const claim = getClaim("CLM-1042");

// Update claim status:
const { updateClaim } = useClaims();
updateClaim("CLM-1042", { status: "Under Review" });

// Store complex data:
updateClaim("CLM-1042", { fraudAnalysis: { fraudScore: 34, redFlags: [] } });

// Add audit log:
const { addAuditLogEntry } = useClaims();
addAuditLogEntry("CLM-1042", {
  action: "fraud_analysis_completed",
  details: "Fraud score: 34/100. 2 warnings, 0 critical flags.",
  actor: "AI System"
});

// Add new claim (from Screen 2):
const { addClaim } = useClaims();
addClaim({
  id: "CLM-1050",
  name: "Sarah Johnson",
  type: "Property Damage",
  // ...
});

```

### 2. SettingsContext — Configurable Thresholds

```jsx
// /src/context/SettingsContext.jsx

import { createContext, useContext, useState } from "react";
import { defaultSettings } from "../data/defaultSettings";

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);

  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used within SettingsProvider");
  return context;
};

```

```javascript
// /src/data/defaultSettings.js

export const defaultSettings = {
  // ── Fraud Thresholds ──
  fraudScoreHighThreshold: 70,        // Above this → recommend investigation
  fraudScoreMediumThreshold: 40,      // Above this → flag for careful review

  // ── Confidence Thresholds ──
  highConfidenceThreshold: 80,        // Above this → AI recommends approve
  lowConfidenceThreshold: 40,         // Below this → AI recommends investigate/deny

  // ── Payout Thresholds ──
  autoPayoutLimit: 10000,             // Claims below this + high confidence → quick approval
  seniorReviewThreshold: 100000,      // Claims above this → require senior adjuster

  // ── Amount Inflation Detection ──
  amountInflationWarning: 20,         // % above fair value → warning flag
  amountInflationCritical: 50,        // % above fair value → critical flag

  // ── Claims Velocity ──
  maxClaimsPerYear: 3,                // More than this → review flag

  // ── Depreciation Rates ──
  autoDepreciationRate: 8,            // % for auto claims
  propertyDepreciationRate: 5,        // % for property claims

  // ── Co-insurance ──
  defaultCoInsuranceRate: 20,         // % policyholder share (health claims)

  // ── Checklist Toggles ──
  checklistToggles: {
    doc_confidence: true,
    doc_external_data: true,
    fraud_auto_flag: true,
    claims_velocity: true,
    amount_inflation: true,
    weather_verification: true,
    policy_active: true,              // cannot be disabled
    incident_covered: true,           // cannot be disabled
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

```

**HOW SCREENS USE SETTINGS (CRITICAL — NEVER HARDCODE):**

```javascript
// Screen 6 — Fraud Detection:
const { settings } = useSettings();
const isHighFraud = fraudScore >= settings.fraudScoreHighThreshold;
// WRONG: const isHighFraud = fraudScore >= 70;

// Screen 7 — Payout Estimation:
const depRate = claimType === "Auto Collision"
  ? settings.autoDepreciationRate / 100
  : settings.propertyDepreciationRate / 100;
// WRONG: const depRate = 0.08;

// Screen 8 — AI Summary:
const isHighConfidence = confidence >= settings.highConfidenceThreshold;
// WRONG: const isHighConfidence = confidence >= 80;

// Screen 9 — Review Queue:
const isQuickApproval = confidence >= settings.highConfidenceThreshold
  && claimedAmount <= settings.autoPayoutLimit;

```

---

## APP ENTRY POINT

```jsx
// /src/App.jsx

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ClaimsProvider } from "./context/ClaimsContext";
import { SettingsProvider } from "./context/SettingsContext";
import Layout from "./components/Layout/Layout";
import DashboardPage from "./components/Dashboard/DashboardPage";
import ClaimFormPage from "./components/ClaimForm/ClaimFormPage";
import DocumentIntakePage from "./components/DocumentIntake/DocumentIntakePage";
import PolicyValidationPage from "./components/PolicyValidation/PolicyValidationPage";
import ExternalDataPage from "./components/ExternalData/ExternalDataPage";
import FraudDetectionPage from "./components/FraudDetection/FraudDetectionPage";
import PayoutEstimationPage from "./components/PayoutEstimation/PayoutEstimationPage";
import AISummaryPage from "./components/AISummary/AISummaryPage";
import ReviewQueuePage from "./components/ReviewQueue/ReviewQueuePage";
import HumanReviewDetailPage from "./components/HumanReview/HumanReviewDetailPage";
import SettlementPage from "./components/Settlement/SettlementPage";
import AuditLogPage from "./components/AuditLog/AuditLogPage";
import FeedbackPage from "./components/Feedback/FeedbackPage";
import SettingsPage from "./components/Settings/SettingsPage";

function App() {
  return (
    <SettingsProvider>
      <ClaimsProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/claims/new" element={<ClaimFormPage />} />
              <Route path="/claims/:claimId/documents" element={<DocumentIntakePage />} />
              <Route path="/claims/:claimId/validation" element={<PolicyValidationPage />} />
              <Route path="/claims/:claimId/external-data" element={<ExternalDataPage />} />
              <Route path="/claims/:claimId/fraud-detection" element={<FraudDetectionPage />} />
              <Route path="/claims/:claimId/payout-estimation" element={<PayoutEstimationPage />} />
              <Route path="/claims/:claimId/ai-summary" element={<AISummaryPage />} />
              <Route path="/review-queue" element={<ReviewQueuePage />} />
              <Route path="/review/:claimId" element={<HumanReviewDetailPage />} />
              <Route path="/claims/:claimId/settlement" element={<SettlementPage />} />
              <Route path="/audit-log" element={<AuditLogPage />} />
              <Route path="/claims/:claimId/audit" element={<AuditLogPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </Layout>
        </Router>
      </ClaimsProvider>
    </SettingsProvider>
  );
}

export default App;

```

---

## LAYOUT COMPONENT

```jsx
// /src/components/Layout/Layout.jsx

import { useState } from "react";
import Sidebar from "./Sidebar";
import TopNav from "./TopNav";

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
};

export default Layout;

```

---

## SIDEBAR NAVIGATION

```jsx
// /src/components/Layout/Sidebar.jsx

import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, FilePlus, ClipboardList, FileText,
  BarChart3, Settings, ChevronLeft, ChevronRight,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "File New Claim", icon: FilePlus, path: "/claims/new" },
  { label: "Claims Review Queue", icon: ClipboardList, path: "/review-queue" },
  { label: "Audit Log", icon: FileText, path: "/audit-log" },
  { label: "Feedback & Analytics", icon: BarChart3, path: "/feedback" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

const Sidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <aside className={`${isOpen ? "w-64" : "w-20"} bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}>
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {isOpen && <h1 className="text-xl font-bold text-blue-600">ClaimsAI</h1>}
        {!isOpen && <h1 className="text-xl font-bold text-blue-600 mx-auto">CA</h1>}
        <button onClick={onToggle} className="p-1 rounded-md hover:bg-gray-100 text-gray-500">
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>
      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button key={item.path} onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                active ? "bg-blue-50 text-blue-700 border-r-3 border-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}>
              <Icon size={20} />
              {isOpen && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
      {isOpen && (
        <div className="p-4 border-t border-gray-200">
          <p className="text-xs text-gray-400">ClaimsAI Demo v1.0</p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;

```

---

## TOP NAVIGATION BAR

```jsx
// /src/components/Layout/TopNav.jsx

import { Bell, Menu } from "lucide-react";

const TopNav = ({ onMenuToggle }) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <button onClick={onMenuToggle} className="lg:hidden p-2 rounded-md hover:bg-gray-100">
        <Menu size={20} />
      </button>
      <div className="flex items-center gap-4 ml-auto">
        <button className="relative p-2 rounded-full hover:bg-gray-100">
          <Bell size={20} className="text-gray-600" />
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">3</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">JD</div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-900">John Doe</p>
            <p className="text-xs text-gray-500">Senior Claims Adjuster</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNav;

```

---

## INITIAL MOCK DATA

```javascript
// /src/data/mockData.js

// ── KPI Data (Dashboard) ──
export const kpiData = {
  totalClaims: { value: 892, change: 8, direction: "up", isPositive: true },
  openClaims: { value: 67, change: 5, direction: "up", isPositive: false },
  aiProcessed: { value: 614, change: 18, direction: "up", isPositive: true },
  flaggedSuspicious: { value: 89, change: 8, direction: "down", isPositive: true },
  deniedClaims: { value: 42, change: 3, direction: "down", isPositive: true },
};

// ── Chart Data ──
export const claimsTrendData = [
  { date: "Mar 4", filed: 45, aiProcessed: 30, flagged: 10 },
  { date: "Mar 5", filed: 52, aiProcessed: 40, flagged: 8 },
  { date: "Mar 6", filed: 38, aiProcessed: 28, flagged: 7 },
  { date: "Mar 7", filed: 65, aiProcessed: 50, flagged: 12 },
  { date: "Mar 8", filed: 70, aiProcessed: 55, flagged: 11 },
  { date: "Mar 9", filed: 55, aiProcessed: 42, flagged: 9 },
  { date: "Mar 10", filed: 62, aiProcessed: 48, flagged: 10 },
];

export const severityDistributionData = [
  { name: "Minor Claim", value: 58, color: "#22C55E" },
  { name: "Moderate Claim", value: 27, color: "#F59E0B" },
  { name: "Major Claim", value: 12, color: "#F97316" },
  { name: "Catastrophic", value: 3, color: "#EF4444" },
];

// ── CLAIM OBJECT SHAPE ──
// Every claim follows this structure. New claims from Screen 2 also follow this.
export const initialClaims = [
  {
    id: "CLM-1042",
    name: "Sarah Johnson",
    type: "Property Damage",
    date: "Mar 10, 2026",
    riskScore: 12,
    status: "Approved",
    claimedAmount: 15000,
    policyNumber: "POL-2024-482917",
    claimantInfo: {
      firstName: "Sarah", lastName: "Johnson",
      dateOfBirth: "01/15/1990", age: 36, gender: "Female",
      email: "sarah@email.com", phone: "5551234567",
      addressLine1: "123 Oak Street", addressLine2: "",
      city: "Portland", state: "OR", zipCode: "97201", ssnLast4: "4521",
      policyNumber: "POL-2024-482917", policyType: "Home/Property",
      policyStartDate: "2024-01-15"
    },
    incidentDetails: {
      incidentDate: "2026-03-08", incidentTime: "14:30",
      incidentLocation: "123 Oak Street, Portland, OR 97201",
      incidentDescription: "Severe windstorm caused significant damage to the roof and exterior siding. Multiple shingles torn off, gutter system damaged, and one tree limb fell onto the front porch causing structural damage to the porch roof.",
      incidentType: "Storm/Wind",
      claimedAmount: "15000",
      policeInvolved: false, reportNumber: "",
      witnesses: false, numberOfWitnesses: 0,
      reportedToOtherInsurer: false,
      affectedAreas: ["Roof", "Exterior", "Landscaping"],
      isHabitable: true,
      emergencyRepairsDone: true, emergencyRepairCost: "1200"
    },
    documents: [
      { fileName: "storm_incident_report.pdf", size: "2.1 MB", type: "Incident Report", confidence: 91 },
      { fileName: "roof_damage_photos.jpg", size: "5.7 MB", type: "Photos of Damage", confidence: 79 },
      { fileName: "contractor_estimate.pdf", size: "1.3 MB", type: "Repair Estimate", confidence: 88 }
    ],
    auditLog: [],
    documentProcessing: null,
    validationResults: null,
    externalData: null,
    fraudAnalysis: null,
    payoutEstimation: null,
    aiSummary: null,
    humanReview: null,
    settlement: null
  },
  {
    id: "CLM-1041",
    name: "Michael Chen",
    type: "Auto Collision",
    date: "Mar 10, 2026",
    riskScore: 72,
    status: "Under Review",
    claimedAmount: 28500,
    policyNumber: "POL-2023-391826",
    claimantInfo: {
      firstName: "Michael", lastName: "Chen",
      dateOfBirth: "06/22/1985", age: 40, gender: "Male",
      email: "michael@email.com", phone: "5552345678",
      addressLine1: "456 Elm Ave", addressLine2: "Unit 12",
      city: "Seattle", state: "WA", zipCode: "98101", ssnLast4: "7783",
      policyNumber: "POL-2023-391826", policyType: "Auto",
      policyStartDate: "2023-06-01"
    },
    incidentDetails: {
      incidentDate: "2026-03-09", incidentTime: "08:45",
      incidentLocation: "Interstate 5 Southbound, mile marker 172, Seattle, WA",
      incidentDescription: "Rear-ended by another vehicle during morning commute in heavy rain. Significant damage to rear bumper, trunk, and tail lights. Airbags did not deploy. Other driver's insurance information was exchanged. Claim filed for repair costs and rental car.",
      incidentType: "Collision",
      claimedAmount: "28500",
      policeInvolved: true, reportNumber: "SPD-2026-08823",
      witnesses: true, numberOfWitnesses: 2,
      reportedToOtherInsurer: false,
      vehicleMake: "Honda", vehicleModel: "Civic", vehicleYear: "2023",
      licensePlate: "WA-ABC1234",
      vehicleDrivable: false,
      otherPartyInvolved: true, otherPartyName: "Robert Smith",
      otherPartyInsurance: "Geico", otherPartyContact: "555-999-0000",
      repairEstimateAvailable: true, estimatedRepairCost: "22000"
    },
    documents: [
      { fileName: "police_accident_report.pdf", size: "3.2 MB", type: "Accident Report/Police Report", confidence: 93 },
      { fileName: "honda_repair_estimate.pdf", size: "1.1 MB", type: "Repair Estimate", confidence: 88 },
      { fileName: "damage_photos_rear.jpg", size: "4.8 MB", type: "Photos of Damage", confidence: 79 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  },
  {
    id: "CLM-1040",
    name: "Emily Rodriguez",
    type: "Medical Expense",
    date: "Mar 9, 2026",
    riskScore: 45,
    status: "Open",
    claimedAmount: 8200,
    policyNumber: "POL-2025-173649",
    claimantInfo: {
      firstName: "Emily", lastName: "Rodriguez",
      dateOfBirth: "03/10/1988", age: 38, gender: "Female",
      email: "emily@email.com", phone: "5553456789",
      addressLine1: "789 Pine Rd", addressLine2: "",
      city: "Austin", state: "TX", zipCode: "73301", ssnLast4: "8832",
      policyNumber: "POL-2025-173649", policyType: "Health/Medical",
      policyStartDate: "2025-01-01"
    },
    incidentDetails: {
      incidentDate: "2026-03-05", incidentTime: "19:15",
      incidentLocation: "St. David's Medical Center, Austin, TX",
      incidentDescription: "Emergency room visit after severe allergic reaction to shellfish at a restaurant. Required epinephrine injection, IV fluids, monitoring for 6 hours, and follow-up specialist appointment.",
      claimType: "Emergency Room",
      claimedAmount: "8200",
      healthcareProviderName: "St. David's Medical Center",
      healthcareProviderAddress: "919 E 32nd St, Austin, TX 78705",
      dateOfService: "2026-03-05",
      diagnosis: "Severe anaphylaxis secondary to shellfish allergy (ICD-10: T78.2)",
      treatmentDescription: "Epinephrine 0.3mg IM, IV normal saline 1L, diphenhydramine 50mg IV, 6-hour observation, discharge with EpiPen prescription",
      preExistingCondition: true,
      referralFromPrimary: false
    },
    documents: [
      { fileName: "er_medical_bill.pdf", size: "1.8 MB", type: "Medical Bills/Invoices", confidence: 91 },
      { fileName: "diagnosis_report.pdf", size: "2.2 MB", type: "Diagnosis Report", confidence: 87 },
      { fileName: "rx_epipen.pdf", size: "0.5 MB", type: "Prescription Records", confidence: 85 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  },
  {
    id: "CLM-1039",
    name: "James Wilson",
    type: "Commercial Liability",
    date: "Mar 9, 2026",
    riskScore: 88,
    status: "Investigation",
    claimedAmount: 125000,
    policyNumber: "POL-2024-928374",
    claimantInfo: {
      firstName: "James", lastName: "Wilson",
      dateOfBirth: "11/03/1975", age: 50, gender: "Male",
      email: "james@wilsonco.com", phone: "5554567890",
      addressLine1: "101 Business Park Dr", addressLine2: "Suite 300",
      city: "Denver", state: "CO", zipCode: "80201", ssnLast4: "2291",
      policyNumber: "POL-2024-928374", policyType: "Commercial",
      policyStartDate: "2024-09-01"
    },
    incidentDetails: {
      incidentDate: "2026-02-20", incidentTime: "10:00",
      incidentLocation: "Wilson Construction, 101 Business Park Dr, Denver, CO",
      incidentDescription: "Client alleges defective construction work on a commercial building renovation project. Water damage discovered in the ceiling and walls of the renovated office space, allegedly due to improper waterproofing during renovation. Client demanding full refund of renovation costs plus remediation.",
      claimType: "Professional Liability",
      claimedAmount: "125000",
      businessName: "Wilson Construction LLC",
      businessLocation: "101 Business Park Dr, Suite 300, Denver, CO 80201",
      numberOfPeopleAffected: 15,
      businessOperationsImpacted: true, estimatedDailyRevenueLoss: "5000",
      thirdPartyClaim: true, thirdPartyName: "Apex Office Solutions",
      thirdPartyContact: "legal@apexoffice.com",
      policeInvolved: false
    },
    documents: [
      { fileName: "incident_report_construction.pdf", size: "3.5 MB", type: "Incident Report", confidence: 91 },
      { fileName: "financial_impact_statement.pdf", size: "2.8 MB", type: "Financial Impact Statement", confidence: 83 },
      { fileName: "building_photos.jpg", size: "6.1 MB", type: "Photos/Evidence", confidence: 77 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  },
  {
    id: "CLM-1038",
    name: "Priya Patel",
    type: "Medical Expense",
    date: "Mar 9, 2026",
    riskScore: 8,
    status: "Approved",
    claimedAmount: 3400,
    policyNumber: "POL-2025-847261",
    claimantInfo: {
      firstName: "Priya", lastName: "Patel",
      dateOfBirth: "08/25/1992", age: 33, gender: "Female",
      email: "priya@email.com", phone: "5555678901",
      addressLine1: "222 Maple Ln", addressLine2: "",
      city: "Chicago", state: "IL", zipCode: "60601", ssnLast4: "3347",
      policyNumber: "POL-2025-847261", policyType: "Health/Medical",
      policyStartDate: "2025-03-01"
    },
    incidentDetails: {
      incidentDate: "2026-03-01", incidentTime: "10:30",
      incidentLocation: "Northwestern Memorial Hospital, Chicago, IL",
      incidentDescription: "Outpatient surgery for torn meniscus in right knee. Surgery performed arthroscopically. Includes pre-op consultation, surgery, anesthesia, and 2 follow-up visits.",
      claimType: "Surgery",
      claimedAmount: "3400",
      healthcareProviderName: "Northwestern Memorial Hospital",
      dateOfService: "2026-03-01",
      diagnosis: "Torn medial meniscus, right knee (ICD-10: S83.211A)",
      treatmentDescription: "Arthroscopic partial meniscectomy under general anesthesia",
      preExistingCondition: false,
      referralFromPrimary: true
    },
    documents: [
      { fileName: "surgery_bill.pdf", size: "1.5 MB", type: "Medical Bills/Invoices", confidence: 91 },
      { fileName: "referral_letter.pdf", size: "0.8 MB", type: "Referral Letter", confidence: 82 },
      { fileName: "diagnosis_meniscus.pdf", size: "1.2 MB", type: "Diagnosis Report", confidence: 87 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  },
  {
    id: "CLM-1037",
    name: "Robert Kim",
    type: "Auto Collision",
    date: "Mar 8, 2026",
    riskScore: 55,
    status: "Partially Approved",
    claimedAmount: 42000,
    policyNumber: "POL-2023-618294",
    claimantInfo: {
      firstName: "Robert", lastName: "Kim",
      dateOfBirth: "02/14/1980", age: 46, gender: "Male",
      email: "robert@email.com", phone: "5556789012",
      addressLine1: "333 Cedar Blvd", addressLine2: "",
      city: "San Francisco", state: "CA", zipCode: "94102", ssnLast4: "9914",
      policyNumber: "POL-2023-618294", policyType: "Auto",
      policyStartDate: "2023-11-15"
    },
    incidentDetails: {
      incidentDate: "2026-03-06", incidentTime: "17:20",
      incidentLocation: "Highway 101 Northbound, San Francisco, CA",
      incidentDescription: "Multi-vehicle collision on Highway 101 during rush hour. BMW X5 sustained front-end and side damage. Other driver ran red light. Vehicle not drivable. Towed to dealership. Requesting repair costs, towing, and 21-day rental car.",
      incidentType: "Collision",
      claimedAmount: "42000",
      vehicleMake: "BMW", vehicleModel: "X5", vehicleYear: "2024",
      licensePlate: "CA-7XYZ999",
      vehicleDrivable: false,
      otherPartyInvolved: true, otherPartyName: "Lisa Park",
      otherPartyInsurance: "AllState",
      repairEstimateAvailable: true, estimatedRepairCost: "35000",
      policeInvolved: true, reportNumber: "SFPD-2026-14421"
    },
    documents: [
      { fileName: "sfpd_accident_report.pdf", size: "3.0 MB", type: "Accident Report/Police Report", confidence: 93 },
      { fileName: "bmw_dealer_estimate.pdf", size: "1.8 MB", type: "Repair Estimate", confidence: 88 },
      { fileName: "bmw_damage_front.jpg", size: "4.2 MB", type: "Photos of Damage", confidence: 79 },
      { fileName: "robert_license.pdf", size: "2.1 MB", type: "Driver's License", confidence: 94 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  },
  {
    id: "CLM-1036",
    name: "Amanda Foster",
    type: "Property Damage",
    date: "Mar 8, 2026",
    riskScore: 62,
    status: "Under Review",
    claimedAmount: 67000,
    policyNumber: "POL-2024-537182",
    claimantInfo: {
      firstName: "Amanda", lastName: "Foster",
      dateOfBirth: "07/19/1988", age: 37, gender: "Female",
      email: "amanda@email.com", phone: "5557890123",
      addressLine1: "444 Birch Way", addressLine2: "",
      city: "Miami", state: "FL", zipCode: "33101", ssnLast4: "6623",
      policyNumber: "POL-2024-537182", policyType: "Home/Property",
      policyStartDate: "2024-06-01"
    },
    incidentDetails: {
      incidentDate: "2026-03-03", incidentTime: "02:00",
      incidentLocation: "444 Birch Way, Miami, FL 33101",
      incidentDescription: "Severe water damage from burst pipe in the upstairs bathroom. Water leaked through floor into the living room and kitchen below. Extensive damage to hardwood floors, drywall, electrical wiring, and personal belongings including furniture and electronics.",
      incidentType: "Water Damage",
      claimedAmount: "67000",
      affectedAreas: ["Interior Walls", "Plumbing", "Electrical", "Personal Belongings"],
      isHabitable: false,
      emergencyRepairsDone: true, emergencyRepairCost: "3500",
      policeInvolved: false
    },
    documents: [
      { fileName: "plumber_incident_report.pdf", size: "2.5 MB", type: "Incident Report", confidence: 91 },
      { fileName: "water_damage_photos.jpg", size: "7.2 MB", type: "Photos of Damage", confidence: 79 },
      { fileName: "restoration_estimate.pdf", size: "2.0 MB", type: "Repair Estimate", confidence: 88 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  },
  {
    id: "CLM-1035",
    name: "David Thompson",
    type: "Life Insurance",
    date: "Mar 7, 2026",
    riskScore: 91,
    status: "Denied",
    claimedAmount: 500000,
    policyNumber: "POL-2022-294618",
    claimantInfo: {
      firstName: "Susan", lastName: "Thompson",
      dateOfBirth: "05/18/1958", age: 67, gender: "Female",
      email: "susan@email.com", phone: "5558901234",
      addressLine1: "555 Walnut Dr", addressLine2: "",
      city: "Phoenix", state: "AZ", zipCode: "85001", ssnLast4: "1178",
      policyNumber: "POL-2022-294618", policyType: "Life",
      policyStartDate: "2025-06-01",
      claimantRelationship: "Spouse",
      insuredPersonName: "David Thompson"
    },
    incidentDetails: {
      incidentDate: "2026-02-15", incidentTime: "",
      incidentLocation: "Phoenix, AZ",
      incidentDescription: "Death benefit claim for David Thompson. Insured passed away on February 15, 2026 due to cardiac arrest. Claimant is the spouse and named beneficiary.",
      claimType: "Death Benefit",
      claimedAmount: "500000",
      dateOfEvent: "2026-02-15",
      cause: "Natural causes — cardiac arrest. History of heart disease. Insured was under regular cardiologist care.",
      attendingPhysicianName: "Dr. Robert Anderson",
      policeInvolved: false
    },
    documents: [
      { fileName: "death_certificate.pdf", size: "1.2 MB", type: "Death Certificate", confidence: 96 },
      { fileName: "susan_id.pdf", size: "1.8 MB", type: "Beneficiary ID", confidence: 94 },
      { fileName: "life_policy_doc.pdf", size: "3.5 MB", type: "Policy Document", confidence: 90 }
    ],
    auditLog: [],
    documentProcessing: null, validationResults: null, externalData: null,
    fraudAnalysis: null, payoutEstimation: null, aiSummary: null,
    humanReview: null, settlement: null
  }
];

```

---

## MOCK POLICIES (for Policy Validation — Screen 4)

```javascript
// /src/data/mockPolicies.js

export const mockPolicies = {
  "POL-2024-482917": {
    holder: "Sarah Johnson",
    type: "Home/Property",
    status: "Active",
    startDate: "2024-01-15",
    endDate: "2027-01-15",
    coverageAmount: 500000,
    deductible: 5000,
    coveredIncidents: ["Fire", "Water Damage", "Storm/Wind", "Theft/Burglary", "Vandalism", "Natural Disaster", "Structural Damage"],
    exclusions: ["Intentional Damage", "War", "Nuclear", "Government Action", "Mold (pre-existing)"],
    waitingPeriodDays: 30,
    maxClaimsPerYear: 3,
    claimsThisYear: 0
  },
  "POL-2023-391826": {
    holder: "Michael Chen",
    type: "Auto",
    status: "Active",
    startDate: "2023-06-01",
    endDate: "2026-06-01",
    coverageAmount: 150000,
    deductible: 1000,
    coveredIncidents: ["Collision", "Theft", "Vandalism", "Hit and Run", "Natural Disaster"],
    exclusions: ["Racing", "Intentional Damage", "Driving Under Influence", "Mechanical Failure"],
    waitingPeriodDays: 0,
    maxClaimsPerYear: 2,
    claimsThisYear: 1
  },
  "POL-2025-173649": {
    holder: "Emily Rodriguez",
    type: "Health/Medical",
    status: "Active",
    startDate: "2025-01-01",
    endDate: "2026-12-31",
    coverageAmount: 250000,
    deductible: 2000,
    coveredIncidents: ["Hospitalization", "Surgery", "Emergency Room", "Outpatient Treatment", "Prescription", "Specialist Visit", "Diagnostic Tests", "Rehabilitation"],
    exclusions: ["Cosmetic Surgery", "Experimental Treatment", "Non-Emergency International"],
    waitingPeriodDays: 0,
    maxClaimsPerYear: 10,
    claimsThisYear: 2,
    coInsuranceRate: 20
  },
  "POL-2024-928374": {
    holder: "James Wilson",
    type: "Commercial",
    status: "Active",
    startDate: "2024-09-01",
    endDate: "2027-09-01",
    coverageAmount: 2000000,
    deductible: 10000,
    coveredIncidents: ["Property Damage", "Liability", "Business Interruption", "Professional Liability", "Product Liability"],
    exclusions: ["Intentional Acts", "War", "Nuclear", "Pollution (gradual)", "Employee Dishonesty"],
    waitingPeriodDays: 60,
    maxClaimsPerYear: 5,
    claimsThisYear: 0
  },
  "POL-2025-847261": {
    holder: "Priya Patel",
    type: "Health/Medical",
    status: "Active",
    startDate: "2025-03-01",
    endDate: "2027-03-01",
    coverageAmount: 500000,
    deductible: 1500,
    coveredIncidents: ["Hospitalization", "Surgery", "Emergency Room", "Outpatient Treatment", "Prescription", "Specialist Visit", "Diagnostic Tests", "Rehabilitation"],
    exclusions: ["Cosmetic Surgery", "Experimental Treatment"],
    waitingPeriodDays: 0,
    maxClaimsPerYear: 10,
    claimsThisYear: 0,
    coInsuranceRate: 20
  },
  "POL-2023-618294": {
    holder: "Robert Kim",
    type: "Auto",
    status: "Active",
    startDate: "2023-11-15",
    endDate: "2026-11-15",
    coverageAmount: 200000,
    deductible: 1500,
    coveredIncidents: ["Collision", "Theft", "Vandalism", "Hit and Run", "Natural Disaster"],
    exclusions: ["Racing", "Intentional Damage", "Driving Under Influence"],
    waitingPeriodDays: 0,
    maxClaimsPerYear: 3,
    claimsThisYear: 0
  },
  "POL-2024-537182": {
    holder: "Amanda Foster",
    type: "Home/Property",
    status: "Active",
    startDate: "2024-06-01",
    endDate: "2027-06-01",
    coverageAmount: 750000,
    deductible: 7500,
    coveredIncidents: ["Fire", "Water Damage", "Storm/Wind", "Theft/Burglary", "Vandalism", "Natural Disaster"],
    exclusions: ["Flood (separate policy required)", "Intentional Damage", "Mold (pre-existing)"],
    waitingPeriodDays: 30,
    maxClaimsPerYear: 3,
    claimsThisYear: 1
  },
  "POL-2022-294618": {
    holder: "David Thompson",
    type: "Life",
    status: "Active",
    startDate: "2025-06-01",
    endDate: "2055-06-01",
    coverageAmount: 500000,
    deductible: 0,
    coveredIncidents: ["Death Benefit", "Terminal Illness", "Accidental Death"],
    exclusions: ["Suicide (within 2 years)", "War", "Illegal Activity"],
    waitingPeriodDays: 0,
    maxClaimsPerYear: 1,
    claimsThisYear: 0,
    contestabilityPeriodYears: 2
  }
};

```

---

## SHARED UTILITIES

```javascript
// /src/utils/formatters.js

export const formatCurrency = (value) => {
  const num = typeof value === "string" ? parseInt(value.replace(/[^0-9]/g, "")) : value;
  return num ? "$" + num.toLocaleString() : "$0";
};

export const formatPhoneDisplay = (digits) => {
  const d = digits.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

export const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
};

export const getFraudRiskLabel = (score, settings) => {
  if (score <= (settings?.fraudScoreMediumThreshold || 40)) return { label: "Low Risk", color: "green" };
  if (score <= (settings?.fraudScoreHighThreshold || 70)) return { label: "Moderate Risk", color: "yellow" };
  return { label: "High Risk", color: "red" };
};

export const getStatusColor = (status) => {
  const colors = {
    "Open": "gray",
    "Under Review": "blue",
    "Approved": "green",
    "Partially Approved": "teal",
    "Denied": "red",
    "Investigation": "orange",
    "Awaiting Info": "purple"
  };
  return colors[status] || "gray";
};

export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

```

---

## GLOBAL CSS ANIMATIONS

```css
/* /src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@keyframes pulse-blue {
  0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
  50% { box-shadow: 0 0 0 12px rgba(59, 130, 246, 0); }
}
.animate-pulse-blue { animation: pulse-blue 2s ease-in-out infinite; }

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-slide-in { animation: fadeSlideIn 0.3s ease-out forwards; opacity: 0; }

@keyframes blink { 50% { opacity: 0; } }
.scanning-cursor::after { content: '|'; animation: blink 0.7s step-end infinite; }

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.animate-shimmer {
  background: linear-gradient(90deg, transparent 25%, rgba(255,255,255,0.3) 50%, transparent 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes countUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-count-up { animation: countUp 0.5s ease-out forwards; }

@media print {
  .no-print { display: none !important; }
  .print-only { display: block !important; }
  body { background: white; }
}

```

---

## CLAIMS PROCESSING PIPELINE ORDER

Each claim flows through this pipeline. Screens 3-8 are sequential per-claim. Screens 9-11 are the human decision flow.

* **Screen 2:** Claim Filed (status: "Open")
* ↓


* **Screen 3:** Document Intake & Classification
* ↓


* **Screen 4:** Policy Validation
* ↓


* **Screen 5:** External Data Enrichment
* ↓


* **Screen 6:** Fraud Detection & Analysis
* ↓


* **Screen 7:** Payout Estimation & Breakdown
* ↓


* **Screen 8:** AI Summary & Recommendation (status → "Under Review")
* ↓


* **Screen 9:** Claims Review Queue (human picks up the claim)
* ↓


* **Screen 10:** Human Review & Decision
* ↓
* **Decision Paths:**
* **Screen 11 (Approved):** Settlement Letter
* **Screen 11 (Denied):** Denial Notice Generated
* **Back to Queue:** Request Info / Investigate





---

## CRITICAL RULES

* **NEVER hardcode thresholds.** Always read from `useSettings()`.
* **NEVER use localStorage or sessionStorage.** All state in React Context.
* **ALWAYS clean up timeouts and intervals** in `useEffect` return functions.
* **ALWAYS log to audit trail** for significant actions via `addAuditLogEntry()`.
* **ALWAYS use shared formatters** from `/utils/formatters.js`.
* **ALWAYS use Lucide React** for icons.
* **The claim object shape is SACRED.** See `initialClaims` for the canonical shape.
* **Navigation follows the pipeline.** Back/Next buttons follow the flow above.
* **Handle revisiting screens.** Check for existing data before re-running animations.
* **The logged-in user is always "John Doe, Senior Claims Adjuster."**
* **Human ALWAYS decides.** Every claim goes to the Review Queue. AI only recommends.
* **App name is "ClaimsAI"** everywhere — sidebar, page title, branding.