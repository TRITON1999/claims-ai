
---

# PROJECT_SPEC.md — AI-Driven Insurance Underwriting Demo

## PROJECT OVERVIEW

This is a **frontend-only demo application** that simulates an AI-driven insurance underwriting pipeline. The application demonstrates an "AI + Human in the Loop" workflow where AI handles routine processing and humans intervene for edge cases.

**CRITICAL:** There is NO real AI, ML, OCR, NLP, or backend. Everything is simulated using:

* Hardcoded mock data
* Simple string matching for document classification
* JavaScript if/else logic for validations
* `setTimeout` timers for processing animations
* Math formulas for risk score calculations

The goal is to make the demo LOOK like a real AI system with impressive animations, realistic data, and a believable workflow.

---

## TECH STACK

| Technology | Purpose |
| --- | --- |
| **React 18+** | UI framework (functional components + hooks ONLY, no class components) |
| **React Router v6** | Client-side routing |
| **Tailwind CSS** | Styling (utility-first, no custom CSS files unless absolutely necessary) |
| **Recharts** | Charts and data visualization |
| **Lucide React** | Icon library (import icons like `import { Home } from "lucide-react"`) |
| **React Context API** | Global state management (`ApplicationContext` + `SettingsContext`) |

> **DO NOT** install or use any libraries not listed above. No Redux, no Axios, no Material UI, no Ant Design, no Chart.js, no external animation libraries, no form libraries like Formik or React Hook Form.

---

## ALL SCREENS (14 Total)

| # | Screen Name | Route | Description |
| --- | --- | --- | --- |
| 1 | Dashboard/Overview | `/` | KPI cards, charts, recent applications table |
| 2 | Application Submission | `/applications/new` | Multi-step wizard form (4 steps) with document upload |
| 3 | Document Intake & Classification | `/applications/:appId/documents` | Simulated AI document processing with animations |
| 4 | First Validation Layer | `/applications/:appId/validation` | Automated completeness check with scan animation |
| 5 | External Data Fetch | `/applications/:appId/external-data` | Simulated API calls to external data sources |
| 6 | Checklist Validation | `/applications/:appId/checklist` | Configurable checklist (documentation, eligibility, compliance) |
| 7 | Risk Assessment | `/applications/:appId/risk-assessment` | Multi-model risk scoring with gauges and decision |
| 8 | STP / Auto-Approval | `/applications/:appId/stp` | Auto-approval flow with animation and human confirmation |
| 9 | Human Review Queue | `/review-queue` | Table of all flagged applications for review |
| 10 | Human Review Detail | `/review/:appId` | Full case view with AI recommendations + decision panel |
| 11 | Policy Issuance & Binding | `/applications/:appId/policy-issuance` | Policy document generation and binding confirmation |
| 12 | Audit Log | `/audit-log` or `/applications/:appId/audit` | Comprehensive decision log (global or per-application) |
| 13 | Feedback Loop | `/feedback` | AI model performance metrics and human correction tracking |
| 14 | Settings | `/settings` | Configurable thresholds, checklist toggles, system preferences |

---

## FOLDER STRUCTURE

```text
/src
  /components
    /Layout
      Layout.jsx                    # Main layout wrapper (sidebar + top nav + content area)
      Sidebar.jsx                   # Left sidebar navigation
      TopNav.jsx                    # Top navigation bar
    /Dashboard
      DashboardPage.jsx
      KPICard.jsx
      ApplicationsChart.jsx
      RiskDistributionChart.jsx
      RecentApplicationsTable.jsx
      QuickActions.jsx
    /ApplicationForm
      ApplicationFormPage.jsx
      FormStepper.jsx
      StepPersonalInfo.jsx
      StepInsuranceDetails.jsx
      StepDocumentUpload.jsx
      StepReviewSubmit.jsx
      SuccessModal.jsx
    /DocumentIntake
      DocumentIntakePage.jsx
      ProcessingPipeline.jsx
      DocumentProcessingCard.jsx
      ExtractedFieldsTable.jsx
      ProcessingSummary.jsx
    /Validation
      ValidationPage.jsx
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
    /Checklist
      ChecklistPage.jsx
      ChecklistSection.jsx
      ChecklistItem.jsx
      ChecklistSummary.jsx
    /RiskAssessment
      RiskAssessmentPage.jsx
      RiskGauge.jsx
      RiskFactorsPanel.jsx
      ConfidenceDecisionBanner.jsx
      AIRecommendation.jsx
    /STP
      STPPage.jsx
      ApprovalAnimation.jsx
      PolicySummaryCard.jsx
      FinalConfirmation.jsx
    /ReviewQueue
      ReviewQueuePage.jsx
      QueueStatsBar.jsx
      QueueFilterBar.jsx
      QueueTable.jsx
    /HumanReview
      HumanReviewDetailPage.jsx
      ApplicantSummary.jsx
      AIRiskSummaryBar.jsx
      AIRecommendationCard.jsx
      FlaggedFactorsPanel.jsx
      DecisionPanel.jsx
    /PolicyIssuance
      PolicyIssuancePage.jsx
      PolicyDocument.jsx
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
      CorrectionsTable.jsx
      RetrainingStatusCard.jsx
    /Settings
      SettingsPage.jsx
      RiskThresholdsTab.jsx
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
  /context
    ApplicationContext.jsx
    SettingsContext.jsx
  /data
    mockData.js
    mockApplicantData.js
    externalDataSources.js
    externalDataMocks.js
    mockAuditData.js
    mockFeedbackData.js
    reviewQueueData.js
    defaultSettings.js
  /utils
    validationEngine.js
    documentExtractor.js
    documentConfidence.js
    mockDocumentGenerator.js
    riskCalculations.js
    checklistEngine.js
    policyGenerator.js
    priorityEngine.js
    enrichmentCalculations.js
    formatters.js                  # Currency, phone, date formatting utilities
  /constants
    usStates.js
    documentKeywordMap.js
    insuranceFieldConfig.js
  /cursor-prompts                  # Spec files for each screen (not part of the app)
    01-dashboard.md
    02-application-form.md
    03-document-intake.md
    04-first-validation.md
    05-external-data-fetch.md
    06-09-checklist-risk-stp-queue.md
    10-14-review-policy-audit-feedback-settings.md
  App.jsx
  index.jsx
  index.css                        # Tailwind imports + any global CSS animations

```

---

## GLOBAL STATE ARCHITECTURE

### 1. ApplicationContext — The Single Source of Truth for ALL Application Data

```jsx
// /src/context/ApplicationContext.jsx

import { createContext, useContext, useState } from "react";
import { initialApplications } from "../data/mockData";

const ApplicationContext = createContext();

export const ApplicationProvider = ({ children }) => {
  const [applications, setApplications] = useState(initialApplications);

  // Add a brand new application (from Screen 2 submission)
  const addApplication = (newApp) => {
    setApplications((prev) => [newApp, ...prev]);
  };

  // Update an existing application by ID
  // Use this for EVERYTHING: status changes, adding audit logs, storing risk scores, etc.
  const updateApplication = (appId, updates) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        // If updates is a function, call it with the current app
        if (typeof updates === "function") {
          return { ...app, ...updates(app) };
        }
        return { ...app, ...updates };
      })
    );
  };

  // Get a single application by ID
  const getApplication = (appId) => {
    return applications.find((app) => app.id === appId) || null;
  };

  // Add an entry to an application's audit log
  // This is used by EVERY screen — call it whenever a significant action happens
  const addAuditLogEntry = (appId, entry) => {
    updateApplication(appId, (app) => ({
      auditLog: [
        ...(app.auditLog || []),
        {
          ...entry,
          timestamp: entry.timestamp || new Date().toISOString(),
        },
      ],
    }));
  };

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        addApplication,
        updateApplication,
        getApplication,
        addAuditLogEntry,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplications = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplications must be used within ApplicationProvider");
  }
  return context;
};

```

**HOW OTHER SCREENS USE THIS:**

```jsx
// Reading an application:
const { getApplication } = useApplications();
const app = getApplication("APP-1042");

// Updating an application's status:
const { updateApplication } = useApplications();
updateApplication("APP-1042", { status: "In Review" });

// Adding complex nested data:
updateApplication("APP-1042", {
  riskAssessment: { scores: {...}, recommendation: {...} }
});

// Adding audit log:
const { addAuditLogEntry } = useApplications();
addAuditLogEntry("APP-1042", {
  action: "risk_assessment_completed",
  details: "Confidence: 82. STP Eligible: true",
  actor: "AI System"
});

// Adding a new application (from Screen 2):
const { addApplication } = useApplications();
addApplication({
  id: "APP-1050",
  name: "Sarah Johnson",
  type: "Home",
  date: "Mar 10, 2026",
  riskScore: 25,
  status: "Pending",
  personalInfo: {...},
  insuranceDetails: {...},
  documents: [...],
  auditLog: [{ action: "application_submitted", ... }]
});

```

### 2. SettingsContext — Configurable Thresholds Read by Multiple Screens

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
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
};

```

```javascript
// /src/data/defaultSettings.js

export const defaultSettings = {
  // ── Risk Thresholds ──
  stpThreshold: 75,             // Confidence score >= this → eligible for auto-approval
  lowRiskMax: 30,               // Risk score 0-30 = Low Risk (green)
  mediumRiskMax: 55,            // Risk score 31-55 = Medium Risk (yellow)
  highRiskMax: 75,              // Risk score 56-75 = High Risk (orange)
                                 // Risk score 76-100 = Critical (red)
  minCreditScore: 580,          // Minimum credit score for eligibility
  maxFraudScore: 70,            // Above this → auto-flag for review
  maxClaimsPredictionForSTP: 40,// Claims prediction must be below this for STP
  maxCoverageAutoApproval: 5000000, // $5M max for auto-approval

  // ── Checklist Toggles (configurable items only) ──
  checklistToggles: {
    doc_confidence: true,        // Document Classification Confidence ≥ 80%
    doc_external_data: true,     // External Data Sources Successfully Queried
    elig_credit: true,           // Credit Score ≥ minimum
    elig_bankruptcy: true,       // No Recent Bankruptcies
    elig_driving: true,          // No Major Driving Violations (Auto)
    elig_vehicle_age: true,      // Vehicle Year ≥ 1990 (Auto)
    elig_flood: true,            // Not in High-Risk Flood Zone (Home)
    elig_property_age: true,     // Property Built After 1950 (Home)
    elig_age_life: true,         // Applicant Under 70 (Life)
    elig_liens: true,            // No Outstanding Liens (Commercial)
    elig_coverage: true,         // Coverage Amount Within Range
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
  maxConcurrentReviews: 5,
};

```

**HOW OTHER SCREENS USE SETTINGS (THIS IS CRITICAL):**

```javascript
// Screen 7 — Risk Assessment: Reading STP threshold
const { settings } = useSettings();
const stpEligible = confidenceScore >= settings.stpThreshold;
// WRONG: const stpEligible = confidenceScore >= 75;  ← DO NOT HARDCODE

// Screen 6 — Checklist: Checking if an item is enabled
const { settings } = useSettings();
if (settings.checklistToggles.elig_credit) {
  // Run the credit score check
} else {
  // Mark as "N/A" (skipped)
}

// Screen 4 — Validation: Reading credit minimum
const { settings } = useSettings();
const creditPassed = creditScore >= settings.minCreditScore;
// WRONG: const creditPassed = creditScore >= 580;  ← DO NOT HARDCODE

```

### 3. Toast Notification System

Create a simple toast system that any screen can call:

```jsx
// /src/context/ToastContext.jsx (optional — or just use a shared component)

// Simple approach: create a Toast component in /shared/Toast.jsx
// and manage toast state in a context or use a simple event emitter

// Minimum implementation:
export const useToast = () => {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type }); // type: "success" | "error" | "warning" | "info"
    setTimeout(() => setToast(null), 3000); // auto-dismiss after 3 seconds
  };

  return { toast, showToast };
};

```

---

## APP ENTRY POINT

```jsx
// /src/App.jsx

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ApplicationProvider } from "./context/ApplicationContext";
import { SettingsProvider } from "./context/SettingsContext";
import Layout from "./components/Layout/Layout";
import DashboardPage from "./components/Dashboard/DashboardPage";
import ApplicationFormPage from "./components/ApplicationForm/ApplicationFormPage";
import DocumentIntakePage from "./components/DocumentIntake/DocumentIntakePage";
import ValidationPage from "./components/Validation/ValidationPage";
import ExternalDataPage from "./components/ExternalData/ExternalDataPage";
import ChecklistPage from "./components/Checklist/ChecklistPage";
import RiskAssessmentPage from "./components/RiskAssessment/RiskAssessmentPage";
import STPPage from "./components/STP/STPPage";
import ReviewQueuePage from "./components/ReviewQueue/ReviewQueuePage";
import HumanReviewDetailPage from "./components/HumanReview/HumanReviewDetailPage";
import PolicyIssuancePage from "./components/PolicyIssuance/PolicyIssuancePage";
import AuditLogPage from "./components/AuditLog/AuditLogPage";
import FeedbackPage from "./components/Feedback/FeedbackPage";
import SettingsPage from "./components/Settings/SettingsPage";

function App() {
  return (
    <SettingsProvider>
      <ApplicationProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/applications/new" element={<ApplicationFormPage />} />
              <Route path="/applications/:appId/documents" element={<DocumentIntakePage />} />
              <Route path="/applications/:appId/validation" element={<ValidationPage />} />
              <Route path="/applications/:appId/external-data" element={<ExternalDataPage />} />
              <Route path="/applications/:appId/checklist" element={<ChecklistPage />} />
              <Route path="/applications/:appId/risk-assessment" element={<RiskAssessmentPage />} />
              <Route path="/applications/:appId/stp" element={<STPPage />} />
              <Route path="/review-queue" element={<ReviewQueuePage />} />
              <Route path="/review/:appId" element={<HumanReviewDetailPage />} />
              <Route path="/applications/:appId/policy-issuance" element={<PolicyIssuancePage />} />
              <Route path="/audit-log" element={<AuditLogPage />} />
              <Route path="/applications/:appId/audit" element={<AuditLogPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </Layout>
        </Router>
      </ApplicationProvider>
    </SettingsProvider>
  );
}

export default App;

```

> **NOTE:** `SettingsProvider` wraps `ApplicationProvider` because ApplicationContext might need to read settings. Both wrap the Router.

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
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <TopNav onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

```

---

## SIDEBAR COMPONENT

```jsx
// /src/components/Layout/Sidebar.jsx

import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  UserCheck,
  FileText,
  BarChart3,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "New Application", icon: FilePlus, path: "/applications/new" },
  { label: "Review Queue", icon: ClipboardList, path: "/review-queue" },
  { label: "Audit Log", icon: FileText, path: "/audit-log" },
  { label: "Feedback & Analytics", icon: BarChart3, path: "/feedback" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

const Sidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine which nav item is active
  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`${
        isOpen ? "w-64" : "w-20"
      } bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}
    >
      {/* Logo / App Name */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {isOpen && (
          <h1 className="text-xl font-bold text-blue-600">UnderwriteAI</h1>
        )}
        {!isOpen && (
          <h1 className="text-xl font-bold text-blue-600 mx-auto">UA</h1>
        )}
        <button
          onClick={onToggle}
          className="p-1 rounded-md hover:bg-gray-100 text-gray-500"
        >
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700 border-r-3 border-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon size={20} />
              {isOpen && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom: Collapsed info */}
      {isOpen && (
        <div className="p-4 border-t border-gray-200">
          <p className="text-xs text-gray-400">AI Underwriting Demo v1.0</p>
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
      {/* Left: Mobile menu button */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 rounded-md hover:bg-gray-100"
      >
        <Menu size={20} />
      </button>

      {/* Right: Notifications + User */}
      <div className="flex items-center gap-4 ml-auto">
        {/* Notification Bell */}
        <button className="relative p-2 rounded-full hover:bg-gray-100">
          <Bell size={20} className="text-gray-600" />
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
            3
          </span>
        </button>

        {/* User Avatar + Name */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
            JD
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-900">John Doe</p>
            <p className="text-xs text-gray-500">Senior Underwriter</p>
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
  totalApplications: { value: 1247, change: 12, direction: "up", isPositive: true },
  pendingReview: { value: 83, change: 5, direction: "up", isPositive: false },
  autoApproved: { value: 948, change: 18, direction: "up", isPositive: true },
  flaggedForReview: { value: 156, change: 8, direction: "down", isPositive: true },
  rejected: { value: 60, change: 3, direction: "down", isPositive: true },
};

// ── Chart Data (Dashboard) ──
export const applicationsTrendData = [
  { date: "Mar 4", submitted: 45, autoApproved: 30, flagged: 10 },
  { date: "Mar 5", submitted: 52, autoApproved: 40, flagged: 8 },
  { date: "Mar 6", submitted: 38, autoApproved: 28, flagged: 7 },
  { date: "Mar 7", submitted: 65, autoApproved: 50, flagged: 12 },
  { date: "Mar 8", submitted: 70, autoApproved: 55, flagged: 11 },
  { date: "Mar 9", submitted: 55, autoApproved: 42, flagged: 9 },
  { date: "Mar 10", submitted: 62, autoApproved: 48, flagged: 10 },
];

export const riskDistributionData = [
  { name: "Low Risk", value: 58, color: "#22C55E" },
  { name: "Medium Risk", value: 27, color: "#F59E0B" },
  { name: "High Risk", value: 12, color: "#F97316" },
  { name: "Critical", value: 3, color: "#EF4444" },
];

// ── Initial Applications (shown in Dashboard table + used across the app) ──
// EVERY application object follows this shape.
// New applications created in Screen 2 will also follow this shape.
export const initialApplications = [
  {
    id: "APP-1042",
    name: "Sarah Johnson",
    type: "Home",
    date: "Mar 10, 2026",
    riskScore: 25,
    status: "Auto-Approved",
    personalInfo: {
      firstName: "Sarah", lastName: "Johnson",
      dateOfBirth: "01/15/1990", age: 36, gender: "Female",
      email: "sarah@email.com", phone: "5551234567",
      addressLine1: "123 Oak Street", addressLine2: "",
      city: "Portland", state: "OR", zipCode: "97201", ssnLast4: "4521"
    },
    insuranceDetails: {
      insuranceType: "Home", coverageAmount: "500000",
      policyStartDate: "2026-04-01", paymentFrequency: "Monthly",
      hasPreviousInsurance: true, previousInsurerName: "StateFarm",
      propertyType: "Single Family", yearBuilt: "2005",
      squareFootage: "2100", numberOfStories: "2",
      constructionType: "Wood Frame",
      hasSecuritySystem: true, hasFireAlarm: true, hasSwimmingPool: false
    },
    documents: [
      { fileName: "property_deed_main_st.pdf", size: "3.2 MB", type: "Property Deed", confidence: 92 },
      { fileName: "home_inspection_feb2026.pdf", size: "5.7 MB", type: "Home Inspection Report", confidence: 89 },
      { fileName: "homeowners_insurance_dec.pdf", size: "1.3 MB", type: "Current Insurance Declaration", confidence: 87 }
    ],
    auditLog: [],
    // These get populated as the application moves through the pipeline:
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
    status: "In Review",
    personalInfo: {
      firstName: "Michael", lastName: "Chen",
      dateOfBirth: "06/22/1985", age: 40, gender: "Male",
      email: "michael@email.com", phone: "5552345678",
      addressLine1: "456 Elm Ave", addressLine2: "Unit 12",
      city: "Seattle", state: "WA", zipCode: "98101", ssnLast4: ""
    },
    insuranceDetails: {
      insuranceType: "Auto", coverageAmount: "150000",
      policyStartDate: "2026-04-15", paymentFrequency: "Quarterly",
      hasPreviousInsurance: true, previousInsurerName: "Geico",
      vehicleMake: "Honda", vehicleModel: "Civic", vehicleYear: "2023",
      vinNumber: "INVALID123", currentMileage: "28000",
      drivingRecord: "1-2 Minor Violations"
    },
    documents: [
      { fileName: "michael_driver_license.pdf", size: "2.1 MB", type: "Driver's License", confidence: 94 },
      { fileName: "vehicle_reg_honda.pdf", size: "1.0 MB", type: "Vehicle Registration", confidence: 91 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  },
  {
    id: "APP-1040",
    name: "Emily Rodriguez",
    type: "Life",
    date: "Mar 9, 2026",
    riskScore: 45,
    status: "Pending",
    personalInfo: {
      firstName: "Emily", lastName: "Rodriguez",
      dateOfBirth: "03/10/1958", age: 67, gender: "Female",
      email: "emily@email.com", phone: "5553456789",
      addressLine1: "789 Pine Rd", addressLine2: "",
      city: "Austin", state: "TX", zipCode: "73301", ssnLast4: "8832"
    },
    insuranceDetails: {
      insuranceType: "Life", coverageAmount: "1000000",
      policyStartDate: "2026-05-01", paymentFrequency: "Annual",
      hasPreviousInsurance: false, previousInsurerName: "",
      beneficiaryName: "Carlos Rodriguez", beneficiaryRelationship: "Spouse",
      smokerStatus: true, annualIncome: "95000",
      existingMedicalConditions: ["Hypertension"], policyTerm: "20"
    },
    documents: [
      { fileName: "emily_passport.pdf", size: "1.8 MB", type: "Government-issued ID", confidence: 96 },
      { fileName: "medical_records_2025.pdf", size: "4.5 MB", type: "Medical Records", confidence: 85 },
      { fileName: "w2_2025.pdf", size: "2.1 MB", type: "Income Proof", confidence: 88 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  },
  {
    id: "APP-1039",
    name: "James Wilson",
    type: "Commercial",
    date: "Mar 9, 2026",
    riskScore: 88,
    status: "Rejected",
    personalInfo: {
      firstName: "James", lastName: "Wilson",
      dateOfBirth: "11/03/1975", age: 50, gender: "Male",
      email: "james@wilsonco.com", phone: "5554567890",
      addressLine1: "101 Business Park Dr", addressLine2: "Suite 300",
      city: "Denver", state: "CO", zipCode: "80201", ssnLast4: ""
    },
    insuranceDetails: {
      insuranceType: "Commercial", coverageAmount: "5000000",
      policyStartDate: "2026-04-01", paymentFrequency: "Quarterly",
      hasPreviousInsurance: true, previousInsurerName: "Hartford",
      businessName: "", businessType: "LLC", industry: "Construction",
      yearsInOperation: "1", numberOfEmployees: "", annualRevenue: "",
      businessAddressSameAsPersonal: true
    },
    documents: [
      { fileName: "business_license.pdf", size: "1.5 MB", type: "Business License", confidence: 93 },
      { fileName: "financial_docs.pdf", size: "3.8 MB", type: "Financial Statements", confidence: 86 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  },
  {
    id: "APP-1038",
    name: "Priya Patel",
    type: "Health",
    date: "Mar 9, 2026",
    riskScore: 15,
    status: "Auto-Approved",
    personalInfo: {
      firstName: "Priya", lastName: "Patel",
      dateOfBirth: "08/25/1992", age: 33, gender: "Female",
      email: "priya@email.com", phone: "5555678901",
      addressLine1: "222 Maple Ln", addressLine2: "",
      city: "Chicago", state: "IL", zipCode: "60601", ssnLast4: "3347"
    },
    insuranceDetails: {
      insuranceType: "Health", coverageAmount: "250000",
      policyStartDate: "2026-04-01", paymentFrequency: "Monthly",
      hasPreviousInsurance: true, previousInsurerName: "Blue Cross",
      planType: "Individual", numberOfDependents: "",
      preExistingConditions: [], primaryCarePhysician: "Dr. Smith",
      preferredHospital: "Northwestern Memorial", tobaccoUse: false
    },
    documents: [
      { fileName: "priya_id.pdf", size: "2.0 MB", type: "Government-issued ID", confidence: 96 },
      { fileName: "health_records.pdf", size: "6.2 MB", type: "Medical Records", confidence: 85 },
      { fileName: "employment_letter.pdf", size: "780 KB", type: "Employment Verification", confidence: 90 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  },
  {
    id: "APP-1037",
    name: "Robert Kim",
    type: "Auto",
    date: "Mar 8, 2026",
    riskScore: 67,
    status: "Manually Approved",
    personalInfo: {
      firstName: "Robert", lastName: "Kim",
      dateOfBirth: "02/14/1980", age: 46, gender: "Male",
      email: "robert@email.com", phone: "5556789012",
      addressLine1: "333 Cedar Blvd", addressLine2: "",
      city: "San Francisco", state: "CA", zipCode: "94102", ssnLast4: "9914"
    },
    insuranceDetails: {
      insuranceType: "Auto", coverageAmount: "200000",
      policyStartDate: "2026-03-15", paymentFrequency: "Semi-Annual",
      hasPreviousInsurance: true, previousInsurerName: "Progressive",
      vehicleMake: "BMW", vehicleModel: "X5", vehicleYear: "2024",
      vinNumber: "5UXCR6C05N9K73421", currentMileage: "12000",
      drivingRecord: "Clean"
    },
    documents: [
      { fileName: "robert_dl.pdf", size: "2.4 MB", type: "Driver's License", confidence: 94 },
      { fileName: "bmw_registration.pdf", size: "1.1 MB", type: "Vehicle Registration", confidence: 91 },
      { fileName: "progressive_declaration.pdf", size: "890 KB", type: "Current Insurance Declaration", confidence: 87 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  },
  {
    id: "APP-1036",
    name: "Amanda Foster",
    type: "Home",
    date: "Mar 8, 2026",
    riskScore: 52,
    status: "In Review",
    personalInfo: {
      firstName: "Amanda", lastName: "Foster",
      dateOfBirth: "07/19/1988", age: 37, gender: "Female",
      email: "amanda@email.com", phone: "5557890123",
      addressLine1: "444 Birch Way", addressLine2: "",
      city: "Miami", state: "FL", zipCode: "33101", ssnLast4: "6623"
    },
    insuranceDetails: {
      insuranceType: "Home", coverageAmount: "750000",
      policyStartDate: "2026-04-15", paymentFrequency: "Monthly",
      hasPreviousInsurance: false, previousInsurerName: "",
      propertyType: "Condo", yearBuilt: "1942",
      squareFootage: "1800", numberOfStories: "1",
      constructionType: "Masonry",
      hasSecuritySystem: null, hasFireAlarm: null, hasSwimmingPool: false
    },
    documents: [
      { fileName: "condo_deed.pdf", size: "3.2 MB", type: "Property Deed", confidence: 92 },
      { fileName: "inspection_report.pdf", size: "5.7 MB", type: "Home Inspection Report", confidence: 89 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  },
  {
    id: "APP-1035",
    name: "David Thompson",
    type: "Life",
    date: "Mar 7, 2026",
    riskScore: 91,
    status: "Rejected",
    personalInfo: {
      firstName: "David", lastName: "Thompson",
      dateOfBirth: "12/05/1955", age: 70, gender: "Male",
      email: "david@email.com", phone: "5558901234",
      addressLine1: "555 Walnut Dr", addressLine2: "",
      city: "Phoenix", state: "AZ", zipCode: "85001", ssnLast4: "1178"
    },
    insuranceDetails: {
      insuranceType: "Life", coverageAmount: "2000000",
      policyStartDate: "2026-05-01", paymentFrequency: "Annual",
      hasPreviousInsurance: true, previousInsurerName: "MetLife",
      beneficiaryName: "Susan Thompson", beneficiaryRelationship: "Spouse",
      smokerStatus: false, annualIncome: "120000",
      existingMedicalConditions: ["Heart Disease", "Hypertension"], policyTerm: "15"
    },
    documents: [
      { fileName: "david_passport.pdf", size: "1.8 MB", type: "Government-issued ID", confidence: 96 },
      { fileName: "david_medical.pdf", size: "4.5 MB", type: "Medical Records", confidence: 85 },
      { fileName: "david_tax_return.pdf", size: "2.1 MB", type: "Income Proof", confidence: 88 }
    ],
    auditLog: [],
    validationResults: null, externalData: null, checklistResults: null,
    riskAssessment: null, humanReview: null, policy: null
  }
];

```

---

## SHARED UTILITY: FORMATTERS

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
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

export const getRiskLabel = (score, settings) => {
  if (score <= (settings?.lowRiskMax || 30)) return { label: "Low Risk", color: "green" };
  if (score <= (settings?.mediumRiskMax || 55)) return { label: "Medium Risk", color: "yellow" };
  if (score <= (settings?.highRiskMax || 75)) return { label: "High Risk", color: "orange" };
  return { label: "Critical", color: "red" };
};

export const getStatusColor = (status) => {
  const colors = {
    "Pending": "gray",
    "In Review": "blue",
    "Auto-Approved": "green",
    "Manually Approved": "teal",
    "Rejected": "red",
    "Awaiting Info": "purple"
  };
  return colors[status] || "gray";
};

```

---

## GLOBAL CSS ANIMATIONS

Add the following to your `index.css`:

```css
/* /src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Pulse animation for active processing stages */
@keyframes pulse-blue {
  0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
  50% { box-shadow: 0 0 0 12px rgba(59, 130, 246, 0); }
}
.animate-pulse-blue {
  animation: pulse-blue 2s ease-in-out infinite;
}

/* Fade-in slide-down for revealing elements */
@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-slide-in {
  animation: fadeSlideIn 0.3s ease-out forwards;
  opacity: 0;
}

/* Blinking cursor for scan text */
@keyframes blink {
  50% { opacity: 0; }
}
.scanning-cursor::after {
  content: '|';
  animation: blink 0.7s step-end infinite;
}

/* Shimmer effect for loading states */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.animate-shimmer {
  background: linear-gradient(90deg, transparent 25%, rgba(255,255,255,0.3) 50%, transparent 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

/* Print styles for Policy Issuance */
@media print {
  .no-print { display: none !important; }
  .print-only { display: block !important; }
  body { background: white; }
}

```

---

## CRITICAL RULES — READ BEFORE BUILDING ANY SCREEN

* **NEVER hardcode thresholds.** Always read from `useSettings()`. If you write `>= 75` anywhere instead of `>= settings.stpThreshold`, you are doing it wrong.
* **NEVER use localStorage or sessionStorage.** All state lives in React Context (`ApplicationContext` and `SettingsContext`). Data resets on page refresh — that's fine for a demo.
* **ALWAYS clean up timeouts and intervals** in `useEffect` return functions. Every screen with animations has timers that MUST be cleaned up.
* **ALWAYS log to audit trail** when a significant action happens. Use `addAuditLogEntry(appId, { action, details, actor })`.
* **ALWAYS use the shared formatters** from `/utils/formatters.js` for currency, phone numbers, dates, and risk labels. Don't write inline formatting logic in components.
* **ALWAYS use Lucide React for icons.** Don't use emoji in production components (emoji is fine in this spec document for illustration). Import icons: `import { CheckCircle } from "lucide-react"`.
* **The application object shape is SACRED.** Every screen reads from and writes to the same fields. See the `initialApplications` array above for the canonical shape. When adding data (`riskAssessment`, `externalData`, etc.), nest it properly.
* **Navigation between screens follows the pipeline.** Each application-specific screen has "Back" and "Next" buttons that follow this flow:
* `Documents` → `Validation` → `External Data` → `Checklist` → `Risk Assessment` → `STP or Human Review` → `Policy Issuance`


* **Revisiting screens must be handled.** If a user navigates back to a screen that already completed its process (e.g., validation already ran), show the cached results immediately without re-running the animation. Check for existing data: `if (app.validationResults) { showCachedResults(); } else { runAnimation(); }`.
* **The logged-in user is always "John Doe, Senior Underwriter".** No login screen. Hardcode this everywhere a reviewer/actor name is needed.

---
