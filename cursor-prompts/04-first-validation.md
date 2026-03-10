
# First Validation Layer — Detailed Cursor Prompt

## PROJECT CONTEXT

This is **Screen 4** of an AI-driven Insurance Underwriting Demo Application. This screen represents the "First Validation Layer" — an automated completeness check that the AI runs on the application data AFTER documents have been processed (Screen 3).

The system checks whether ALL required fields are present, whether the extracted document data is consistent with the application form data, and whether any critical information is missing. If something is missing or inconsistent, the system flags it and provides an option to request info from the applicant.

**CRITICAL:** There is NO real AI. All validation is done using simple JavaScript comparisons, string matching, and if/else logic. We are simulating what an AI validation engine would do.

This screen is accessed by clicking "Proceed to Validation" from Screen 3 (Document Intake), or by navigating to `/applications/:appId/validation`.

---

## TECH STACK

*(Same as previous screens)*

* **React** (functional components + hooks)
* **Tailwind CSS**
* **Lucide React** icons
* **React Router** (URL param: `/applications/:appId/validation`)
* **Global state** (React Context or Zustand) to read application data

---

## SCREEN PURPOSE

This screen shows:

* An animated validation scan that runs through all application data.
* A categorized list of validation checks with pass/fail/warning results.
* Missing field details with severity levels.
* A summary with actions: proceed, request missing info, or flag for review.

---

## SCREEN LAYOUT

### TOP: Application Header Bar

*(Same as Screen 3)*

* Application ID, Applicant Name, Insurance Type badge, Status badge.
* Breadcrumb: Dashboard > Applications > APP-1042 > Validation.
* A small "pipeline progress" indicator showing: `Document Intake` → **`Validation` (active)** → `Checklist` → `Risk Assessment` → `Decision`.

---

### SECTION 1: VALIDATION SCAN ANIMATION

When the screen loads (or when user clicks "Run Validation"), show a full-width animated scan bar that simulates the system scanning through the application.

**Scan Animation Design:**

```text
┌─────────────────────────────────────────────────────────────────┐
│   RUNNING VALIDATION SCAN...                                    │
│                                                                 │
│  ████████████████████████████░░░░░░░░░░░░░  64%                 │
│                                                                 │
│  Currently checking: Insurance Details — Coverage Amount...     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

```

**SCAN ANIMATION LOGIC (VERY IMPORTANT):**
The scan should cycle through validation categories one by one, showing what it's currently checking. This is a VISUAL-ONLY animation — all validation results are pre-calculated, but we display them as if the system is discovering them in real-time.

```javascript
// Define all validation categories and their individual checks
const validationCategories = [
  {
    id: "personal",
    name: "Personal Information",
    icon: "User",
    checks: ["First Name", "Last Name", "Date of Birth", "Email Address", "Phone Number", "Mailing Address", "SSN (Last 4)"]
  },
  {
    id: "insurance",
    name: "Insurance Details",
    icon: "Shield",
    checks: ["Insurance Type", "Coverage Amount", "Policy Start Date", "Payment Frequency", "Type-Specific Fields"]
  },
  {
    id: "documents",
    name: "Document Verification",
    icon: "FileCheck",
    checks: ["Required Documents Uploaded", "Document Classification Confidence", "Document Expiry Dates", "Document-Form Data Consistency"]
  },
  {
    id: "crossReference",
    name: "Cross-Reference Checks",
    icon: "GitCompare",
    checks: ["Name Consistency Across Documents", "Address Consistency", "Date of Birth Consistency", "Insurance Type vs Document Match"]
  },
  {
    id: "regulatory",
    name: "Basic Regulatory Checks",
    icon: "Scale",
    checks: ["Minimum Age Requirement", "Coverage Limits Within Range", "Required Disclosures Present", "State-Specific Requirements"]
  }
];

```

**SCAN ANIMATION TIMING:**

```javascript
const [scanProgress, setScanProgress] = useState(0);
const [currentCategory, setCurrentCategory] = useState(null);
const [currentCheck, setCurrentCheck] = useState("");
const [scanComplete, setScanComplete] = useState(false);
const [revealedCategories, setRevealedCategories] = useState([]);

// Total checks across all categories
const allChecks = validationCategories.flatMap(cat => 
  cat.checks.map(check => ({ category: cat.name, check }))
);
const totalChecks = allChecks.length;

useEffect(() => {
  if (!scanStarted) return;
  
  const timeouts = [];
  const CHECK_INTERVAL = 350; // 350ms per individual check
  
  allChecks.forEach((item, index) => {
    timeouts.push(setTimeout(() => {
      // Update progress bar
      setScanProgress(Math.round(((index + 1) / totalChecks) * 100));
      // Update "currently checking" text
      setCurrentCategory(item.category);
      setCurrentCheck(item.check);
      
      // When a category is complete (last check in category), reveal its results
      const categoryObj = validationCategories.find(c => c.name === item.category);
      const isLastInCategory = item.check === categoryObj.checks[categoryObj.checks.length - 1];
      if (isLastInCategory) {
        setRevealedCategories(prev => [...prev, categoryObj.id]);
      }
    }, index * CHECK_INTERVAL));
  });
  
  // Mark scan as complete after all checks
  timeouts.push(setTimeout(() => {
    setScanComplete(true);
  }, totalChecks * CHECK_INTERVAL + 500));
  
  return () => timeouts.forEach(t => clearTimeout(t));
}, [scanStarted]);

```

> **KEY BEHAVIOR:** As each CATEGORY finishes scanning, its results card (in Section 2 below) should FADE IN and SLIDE DOWN. Do NOT show all results at once after the scan completes. Reveal them progressively. The "Currently checking" text must update rapidly to simulate real-time scanning.

---

### SECTION 2: VALIDATION RESULTS BY CATEGORY

Below the scan bar, show one card per validation category. Each card appears (animates in) only when its category finishes scanning.

**Card Structure:**

```text
┌─────────────────────────────────────────────────────────────────┐
│   Personal Information                    6/7 Passed            │
│  ────────────────────────────────────────────────────────────── │
│                                                                 │
│   First Name ............... Sarah              PASSED          │
│   Last Name ................ Johnson            PASSED          │
│   Date of Birth ............ 01/15/1990         PASSED          │
│   Email Address ............ sarah@email.com    PASSED          │
│   Phone Number ............. (555) 123-4567     PASSED          │
│   Mailing Address .......... 123 Oak St, ...    PASSED          │
│   SSN (Last 4) ............. **** MISSING         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

```

**VALIDATION CHECK RESULT STATES:**
Each individual check can have one of 4 states:

| State | Icon | Badge Color | Meaning |
| --- | --- | --- | --- |
| **PASSED** | `CheckCircle` (green) | Green pill: "Passed" | Field present and valid |
| **MISSING** | `XCircle` (red) | Red pill: "Missing" | Required field is empty/absent |
| **WARNING** | `AlertTriangle` (yellow) | Yellow pill: "Warning" | Field present but has potential issues |
| **MISMATCH** | `RefreshCw` (orange) | Orange pill: "Mismatch" | Extracted doc data doesn't match form |

**CATEGORY HEADER STATES:**

* **All Passed:** Green left border + green header icon + "All Checks Passed ✓"
* **Has Warnings (no failures):** Yellow left border + yellow header icon + "X/Y Passed ⚠"
* **Has Failures:** Red left border + red header icon + "X/Y Passed ✗"

---

## THE ACTUAL VALIDATION LOGIC (CORE ENGINE)

Since we have NO real AI, we need to BUILD a validation engine using simple JavaScript logic.
**THE VALIDATION ENGINE MUST BE A SEPARATE UTILITY FILE:** `validationEngine.js`
Do NOT put this logic inline in the component.

### `validationEngine.js` Architecture

```javascript
// validationEngine.js

/**
 * Runs all validation checks on an application and returns structured results.
 * * @param {Object} application - The full application object from global state
 * @returns {Object} - Categorized validation results
 */
export const runValidation = (application) => {
  const results = {
    personal: validatePersonalInfo(application),
    insurance: validateInsuranceDetails(application),
    documents: validateDocuments(application),
    crossReference: validateCrossReferences(application),
    regulatory: validateRegulatory(application)
  };
  
  // Calculate overall summary
  const allChecks = Object.values(results).flatMap(cat => cat.checks);
  const passed = allChecks.filter(c => c.status === "passed").length;
  const failed = allChecks.filter(c => c.status === "missing").length;
  const warnings = allChecks.filter(c => c.status === "warning").length;
  const mismatches = allChecks.filter(c => c.status === "mismatch").length;
  
  results.summary = {
    totalChecks: allChecks.length,
    passed,
    failed,
    warnings,
    mismatches,
    overallStatus: failed > 0 ? "action_required" : warnings > 0 ? "review_recommended" : "all_clear",
    completenessScore: Math.round((passed / allChecks.length) * 100)
  };
  
  return results;
};

```

### 1. Personal Info Validation

*(See raw prompt for full implementation details for First Name, Last Name, DOB, Email, Phone, Address, SSN)*

### 2. Insurance Details Validation

*(See raw prompt for full implementation details for Common fields and Type-Specific fields like Auto, Home, Life, Health, Commercial)*

### 3. Document Validation

*(See raw prompt for full implementation details checking required documents, classification confidence, expiry, and consistency)*

### 4. Cross-Reference Validation

*(See raw prompt for simulated logic checking name/address/DOB consistency across docs)*

### 5. Regulatory Validation

*(See raw prompt for logic checking age limits, coverage limits, and state requirements)*

> **CRITICAL RULE ON BOOLEANS:** DO NOT use `!data.smokerStatus` or `!data.hasSecuritySystem` for null checks. Use `!= null` because `false` is a valid answer. Using `!` will treat a valid `false` as missing data.

---

### DELIBERATE FAILURES FOR MOCK DATA

For mock applications from the Dashboard (hardcoded in `mockData.js`), we want SOME validations to deliberately FAIL or show WARNINGS to make the demo realistic.

Add this logic to handle mock applications:

```javascript
// In mockData.js or a separate mockValidationOverrides.js
export const mockApplicationOverrides = {
  "APP-1041": {
    ssnLast4: "", // missing SSN
    vinNumber: "INVALID123", // invalid VIN
  },
  "APP-1039": {
    businessName: "", annualRevenue: "", ssnLast4: "", numberOfEmployees: "", // missing multiple
  },
  "APP-1040": {
    smokerStatus: true, // will trigger smoking warning
    dateOfBirth: "03/10/1958", // age > 65 scenario
  },
  "APP-1036": {
    yearBuilt: "1942", // old property warning
    hasSecuritySystem: null, // missing
  }
};

```

When loading a mock application, merge these overrides BEFORE running validation:

```javascript
const appData = { ...baseApplicationData, ...(mockApplicationOverrides[appId] || {}) };
const validationResults = runValidation(appData);

```

---

### SECTION 3: MISSING INFORMATION REQUEST PANEL

Below the validation results, if ANY checks have status "missing", show a panel for requesting info from the applicant.

**Panel Layout:**

```text
┌─────────────────────────────────────────────────────────────────┐
│   REQUEST MISSING INFORMATION                                   │
│  ────────────────────────────────────────────────────────────── │
│                                                                 │
│  The following required fields are missing or invalid:          │
│                                                                 │
│  ☐  SSN (Last 4 digits)                         Critical        │
│  ☐  VIN Number                                  Critical        │
│  ☐  Vehicle Registration (document)             High            │
│                                                                 │
│  Select items to include in the information request.            │
│                                                                 │
│  Recipient Email: sarah@email.com  (pre-filled from app)        │
│                                                                 │
│  Custom Message (optional):                                     │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  (textarea for additional notes)                        │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│  [Select All]   [Send Information Request]   [Skip & Continue]  │
└─────────────────────────────────────────────────────────────────┘

```

**REQUEST PANEL LOGIC:**

* Auto-populate the list with ALL checks that have status "missing" or "mismatch".
* Each item has a checkbox. "Select All" toggles all checkboxes.
* Email field is pre-filled from applicant data. Custom message is optional.
* **"Send Information Request" Button:**
* Validate ≥1 item is selected and email is not empty.
* On click, show SUCCESS toast: *"Information request sent to sarah@email.com for 3 items"*.
* Update application status to "Awaiting Info".
* Log action to audit trail: `application.auditLog.push({ action: "info_requested", timestamp: new Date().toISOString(), details: "Requested: [items]", actor: "System / John Doe" });`
* **DO NOT** actually send an email.


* **"Skip & Continue" Button:** Proceeds to the next screen (Checklist Validation).

**SEVERITY BADGES:**

* **Critical** → Red badge ("Critical: Required for processing")
* **High** → Orange badge ("High: Strongly recommended")
* **Medium** → Yellow badge ("Medium: Recommended")

---

### SECTION 4: VALIDATION SUMMARY & ACTIONS (Bottom)

A sticky or prominent summary bar at the bottom:

```text
┌─────────────────────────────────────────────────────────────────┐
│  VALIDATION COMPLETENESS: 87%     ████████████████░░░  87%      │
│                                                                 │
│   22 Passed   3 Warnings   2 Missing   0 Mismatches             │
│                                                                 │
│  [← Back to Documents]     [Proceed to Checklist →]             │
└─────────────────────────────────────────────────────────────────┘

```

**COMPLETENESS SCORE VISUAL:**
Displayed as a circular progress ring AND a horizontal bar.

* **90-100%:** Green ring/bar → "Excellent"
* **70-89%:** Yellow ring/bar → "Good — Minor items missing"
* **50-69%:** Orange ring/bar → "Fair — Several items need attention"
* **Below 50%:** Red ring/bar → "Poor — Significant information missing"

**ACTION BUTTONS:**

* **"Back to Documents"** → Navigates to Screen 3.
* **"Proceed to Checklist"** → Navigates to Screen 5. If completeness is < 50%, show a confirmation dialog first: *"Completeness score is very low (X%). Proceeding may result in application rejection. Continue anyway?"*

---

## HANDLING APPLICATIONS ALREADY VALIDATED

If a user revisits this screen for an already validated application:

1. Skip the scan animation.
2. Show all results and summary panel immediately.
3. Add a "Re-run Validation" button at the top that replays the scan animation.

**Store state in the application object:**

```javascript
application.validationResults = results;
application.validationTimestamp = new Date().toISOString();
application.validationStatus = results.summary.overallStatus;

```

---

## RESPONSIVE DESIGN & STYLING

* **Desktop:** Validation category cards in a single column, full width. Missing info panel beside summary (2-column layout).
* **Tablet:** Everything single column. Scan bar full width.
* **Mobile:** Everything stacked. Check items compact (hide messages, show only field name and status icon, expandable for details).
* **Scan bar:** Blue gradient background, white text, shimmer/shine animation moving left to right.
* **Category cards:** White background, colored left border, `shadow-sm`, `rounded-lg`.
* **Check rows:** Hover effect (`bg-gray-50`), dotted leader line.

**Blinking cursor animation for scanning text:**

```css
/* Blinking cursor after the "currently checking" text */
.scanning-text::after {
  content: '|';
  animation: blink 0.7s step-end infinite;
}
@keyframes blink {
  50% { opacity: 0; }
}

```

---

## FILE STRUCTURE

```text
/src
  /components
    /Validation
      ValidationPage.jsx              (main page wrapper)
      ValidationScanBar.jsx           (the animated scan progress bar)
      ValidationCategoryCard.jsx      (single category results card)
      ValidationCheckRow.jsx          (individual check row)
      MissingInfoRequestPanel.jsx     (request missing info section)
      ValidationSummary.jsx           (bottom summary bar)
  /utils
    validationEngine.js               (ALL validation logic)
  /data
    mockValidationOverrides.js        (deliberate failures for mock apps)

```

---

## WHAT NOT TO DO

* **DO NOT** put validation logic inside React components — it MUST be in `validationEngine.js`.
* **DO NOT** show all category results immediately — reveal them ONE BY ONE.
* **DO NOT** make every check pass — use `mockApplicationOverrides` for realistic failures.
* **DO NOT** forget the "touched" concept — the "Currently checking" text must update rapidly.
* **DO NOT** skip the blinking cursor animation on the scanning text.
* **DO NOT** actually send emails.
* **DO NOT** allow proceeding without a confirmation dialog when completeness is < 50%.
* **DO NOT** forget to handle the revisit case (skip animation, show cached results).
* **DO NOT** hardcode the validation results.
* **DO NOT** forget to log actions to the application's audit log array.
* **DO NOT** use `!data.booleanField` for null checks (use `!= null`).