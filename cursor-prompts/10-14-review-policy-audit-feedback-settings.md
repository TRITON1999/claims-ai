
# Screens 10–14: Human Review Detail, Policy Issuance, Audit Log, Feedback Loop, Settings

## SCREEN 10: HUMAN REVIEW DETAIL

**Route:** `/review/:appId`

### PURPOSE

This is the MOST IMPORTANT screen for the "Human in the Loop" concept. When an underwriter clicks into a case from the Review Queue (Screen 9), they see this comprehensive detail view with ALL gathered data, AI-generated insights, and action buttons to make a decision.

---

### LAYOUT — 2-COLUMN LAYOUT (Desktop)

#### LEFT COLUMN (65% width): Case Information

**Panel A: Applicant Summary (Collapsible, expanded by default)**

```text
┌──────────────────────────────────────────────────────────────┐
│   APPLICANT INFORMATION                                      │
│                                                              │
│  Name:          Michael Chen            Age: 40              │
│  DOB:           06/22/1985              Gender: Male         │
│  Email:         michael@email.com       Phone: (555) 234-5678│
│  Address:       456 Elm Ave, Seattle, WA 98101               │
│  Insurance:     Auto                    Coverage: $150,000   │
│  Submitted:     Mar 10, 2026            Status: In Review    │
└──────────────────────────────────────────────────────────────┘

```

**Panel B: AI Risk Summary (Collapsible, expanded by default)**
Show the 4 risk scores in a compact horizontal bar format (not full gauges like Screen 7):

* **Fraud:** `████████████████░░░░ 67 (Moderate Risk)`
* **Claims:** `██████████░░░░░░░░░░ 48 (Moderate)`
* **Actuarial:** `████████████████░░░░ 65 (Standard)`
* **Confidence:** `██████████████░░░░░░ 58 (Moderate — Below STP Threshold)`
*Each bar is colored by its score range (green/yellow/red).*

**Panel C: AI RECOMMENDATION (Prominent — highlighted card)**

```text
┌──────────────────────────────────────────────────────────────┐
│ 🤖 AI RECOMMENDATION                                         │
│  ──────────────────────────────────────────────────────────  │
│                                                              │
│  Decision: REVIEW                                            │
│                                                              │
│  "This application presents moderate risk factors that       │
│  require human evaluation. Key concerns include: elevated    │
│  fraud indicators and borderline actuarial metrics.          │
│  Recommend underwriter review with focus on flagged areas."  │
│                                                              │
│  Suggested Premium: Surcharge 1.15x - 1.35x                  │
│  Suggested Conditions:                                       │
│  • Additional documentation may be required                  │
│  • Quarterly review recommended                              │
│  • Higher deductible option should be considered             │
└──────────────────────────────────────────────────────────────┘

```

*(Use a blue-tinted card to make this clearly identifiable as "AI generated.")*

**Panel D: Flagged Risk Factors (Collapsible, expanded by default)**
Show ONLY the risk-increasing factors in a table:

| Factor | Value | Impact | Source |
| --- | --- | --- | --- |
| Elevated fraud score | 67/100 | High | Fraud Registry |
| Prior claims | 1 claim | Medium | Claims DB |
| ... | ... | ... | ... |

**Panel E: External Data Summary (Collapsible, COLLAPSED by default)**
Compact summary. Source name + status badge. 3-4 key data points. "View Full Data" link expands it.

**Panel F: Document Summary (Collapsible, COLLAPSED by default)**
List of uploaded documents with classification confidence.

**Panel G: Validation & Checklist Summary (Collapsible, COLLAPSED by default)**
Compact view: "22/24 checks passed (91.7%)" with expandable detail.

---

#### RIGHT COLUMN (35% width): Decision Panel (STICKY)

This panel is the action center for the underwriter. It stays visible on scroll.

```text
┌──────────────────────────────────────────────────────────────┐
│   UNDERWRITER DECISION                                       │
│  ────────────────────────────────────────────────────────────│
│                                                              │
│  Reviewer: John Doe                                          │
│  Case Time: 0:00  (timer starts when page opens)             │
│                                                              │
│  ── Decision ──────────────────────────────                  │
│  ( ) Approve                                                 │
│  ( ) Approve with Conditions                                 │
│  ( ) Request More Information                                │
│  ( ) Reject                                                  │
│                                                              │
│  ── Premium Adjustment ────────────────                      │
│  [ Modifier: 1.0x  ▼ ]                                       │
│                                                              │
│  ── Conditions (if "Approve with Conditions") ──             │
│  ☐ Additional documentation required                         │
│  ☐ Higher deductible                                         │
│  [ Custom condition: _____________ ]                         │
│                                                              │
│  ── Reviewer Notes ────────────────                          │
│  ┌──────────────────────────────────────────────────────┐    │
│  │ (required for all decisions except "Approve")        │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                              │
│  [Submit Decision]                                           │
│                                                              │
│  ── AI Assistance ─────────────────                          │
│  [ Accept AI Recommendation]                                 │
└──────────────────────────────────────────────────────────────┘

```

**DECISION PANEL LOGIC (VERY IMPORTANT):**
Radio Button Selection Changes What's Visible:

* **If "Approve":** Hide conditions. Notes optional. Show premium adjustment.
* **If "Approve with Conditions":** Show conditions checkboxes + custom input. Notes optional (but 1 condition required). Show premium adjustment.
* **If "Request More Information":** Hide premium/conditions. Show a different checklist of info needed. Notes REQUIRED (min 10 chars) AND 1 info item checked.
* **If "Reject":** Hide premium/conditions. Notes REQUIRED (min 20 chars). Show rejection reason dropdown.

**"Accept AI Recommendation" BUTTON:**
Auto-fills the decision panel based on the AI recommendation from Screen 7.

```javascript
const acceptAIRecommendation = () => {
  const rec = application.riskAssessment?.recommendation;
  if (rec.decision === "APPROVE") {
    setDecision("approve");
    setPremiumModifier("1.0");
  } else if (rec.decision === "REVIEW") {
    setDecision("approve_conditions");
    setPremiumModifier("1.25");
    setConditions(["quarterly_review", "higher_deductible"]);
  } else {
    setDecision("reject");
  }
  setReviewerNotes(`AI recommendation accepted. Original confidence: ${application.riskAssessment?.scores?.confidence?.score}/100`);
};

```

**CASE TIMER:**
Display an active timer showing how long the reviewer has been on this case.

```javascript
const [elapsedTime, setElapsedTime] = useState(0);
useEffect(() => {
  const interval = setInterval(() => {
    setElapsedTime(Math.floor((Date.now() - reviewStartTime) / 1000));
  }, 1000);
  return () => clearInterval(interval);
}, []);

```

**SUBMIT DECISION:**
*(See raw prompt for the full `handleSubmitDecision` logic, including validation, state updates, audit logging, and routing).*

---

## SCREEN 11: POLICY ISSUANCE & BINDING

**Route:** `/applications/:appId/policy-issuance`

### PURPOSE

Final screen in the approval flow. Shows the generated policy document, binding confirmation, and options to download/print.

---

### LAYOUT

**SECTION 1: Policy Issuance Animation**
A brief 2-3s animation: "Generating Policy..." → "Binding Policy..." → "Policy Issued Successfully! ✓"

**SECTION 2: Policy Document Card (Formal Layout)**
Style this to look like an official document — centered, max-width 800px, formal border, subtle background pattern.

```text
╔══════════════════════════════════════════════════════════════╗
║                    INSURANCE POLICY                          ║
║                    ════════════════                          ║
║                                                              ║
║  Policy Number:     POL-2026-482917                          ║
║  Issue Date:        March 10, 2026                           ║
║  Effective Date:    April 1, 2026                            ║
║  Expiration Date:   March 31, 2027                           ║
║                                                              ║
║  ── POLICYHOLDER ──────────────────────────────────────────  ║
║  Name:              Sarah Johnson                            ║
║  Address:           123 Oak St, Portland, OR 97201           ║
║                                                              ║
║  ── COVERAGE DETAILS ──────────────────────────────────────  ║
║  Type:              Home Insurance                           ║
║  Coverage Amount:   $500,000                                 ║
║  Premium (Annual):  $2,500                                   ║
║                                                              ║
║  ── SPECIAL CONDITIONS ────────────────────────────────────  ║
║  • Standard policy terms apply                               ║
║                                                              ║
║  ── UNDERWRITING ──────────────────────────────────────────  ║
║  Decision:          Auto-Approved                            ║
║  Confidence Score:  82/100                                   ║
║                                                              ║
║  ── BINDING STATUS ────────────────────────────────────────  ║
║  Status:            BOUND                                    ║
║  Binding Date:      March 10, 2026 14:32:17 EST              ║
║  Binding Reference: BND-2026-938271                          ║
╚══════════════════════════════════════════════════════════════╝

```

**SECTION 3: Action Buttons**
`[ Download Policy PDF ]` `[ Print Policy ]` `[ Email to Applicant ]` `[ ← Back to Dashboard ]`

* **Download PDF:** Generate a simple text/HTML file download using `Blob` and `URL.createObjectURL`.
* **Print:** `window.print()` — ensure the policy card has `@media print` styles.
* **Email:** Show a toast: *"Policy emailed to sarah@email.com"* (don't actually send).

*(Store policy data in `application.policy` and log to audit trail).*

---

## SCREEN 12: AUDIT LOG

**Route:** `/audit-log` (global) or `/applications/:appId/audit` (per-application)

### PURPOSE

A comprehensive, searchable log of ALL actions taken by both the AI system and human users across all applications.

---

### LAYOUT

**TWO MODES:** Toggle between Global (all apps) and Per-Application via tabs.

**FILTER BAR:**

* **Date Range:** Start/end pickers.
* **Action Type:** Multi-select dropdown (e.g., "Documents Processed", "Human Review").
* **Actor:** "AI System", "John Doe", etc.
* **Application ID:** Text search.
* **Severity/Importance:** "Info", "Action", "Decision", "Override".

**AUDIT LOG TABLE:**
| Timestamp | Application ID | Action | Details | Actor |
| :--- | :--- | :--- | :--- | :--- |
| Mar 10, 14:32 | APP-1042 | 🤖 Risk Assessment | Confidence: 82/100. STP eligible. | AI System |
| Mar 10, 14:40 | APP-1042 | 👤 Policy Issued | Policy POL-2026-1234 bound. | John Doe |

**AUDIT LOG TIMELINE VIEW (Alternative to table):**
Add a toggle to switch to a vertical timeline view with nodes (Colored dot: blue for AI, green for human approval, red for rejection).

**MOCK DATA GENERATION:**
*(See raw prompt for `generateMockAuditLog` to create fake logs for dashboard mock applications).*

**EXPORT:**
Add an "Export to CSV" button that generates a CSV download of the current filtered audit log using `Blob`.

---

## SCREEN 13: FEEDBACK LOOP / MODEL PERFORMANCE

**Route:** `/feedback`

### PURPOSE

Dashboard showing how human decisions feed back into the AI system. Displays model accuracy metrics, human override patterns, and simulated retraining status.

---

### LAYOUT

**SECTION 1: KEY PERFORMANCE METRICS (Top Row)**
4 KPI Cards (Same pattern as Screen 1):

* **AI Decision Accuracy:** 87.3% (+2.1)
* **Human Override Rate:** 12.7% (-2.1) *(lower = better)*
* **Avg Review Time:** 4.2 min (-0.8) *(lower = better)*
* **STP Rate:** 76.0% (+3.5)

**SECTION 2: MODEL ACCURACY TREND (Line Chart)**
Chart showing AI accuracy over the last 6 months. Two lines: Blue = "AI Accuracy" (trending up), Red = "Override Rate" (trending down).

**SECTION 3: HUMAN CORRECTION BREAKDOWN**

* **Chart A:** "Override Types" (Pie/Donut Chart — e.g., AI said Approve → Human Rejected).
* **Chart B:** "Override Reasons" (Horizontal Bar Chart — e.g., "Local market knowledge").

**SECTION 4: RECENT HUMAN CORRECTIONS TABLE**
Show the last 10 cases where human decision differed from AI recommendation using the `aiRecommendationFollowed` field from Screen 10.

**SECTION 5: MODEL RETRAINING STATUS (Simulated)**
A card showing the "AI model retraining pipeline" with current version, last retrained date, next scheduled date, and a "Trigger Manual Retraining" button (shows toast).

---

## SCREEN 14: SETTINGS / CONFIGURATION

**Route:** `/settings`

### PURPOSE

Configuration screen where admins can adjust system parameters that affect the entire pipeline.

---

### LAYOUT — Tabbed Interface (4 tabs)

**TAB 1: RISK THRESHOLDS**

* `stpThreshold` (Default 75)
* Risk Score Ranges (`lowRiskMax`, `mediumRiskMax`, `highRiskMax`)
* `minCreditScore`
* `maxFraudScore`
* Each setting has a current value, range slider, description, and "Reset" button.

> **CRITICAL:** These must be stored in global state/context and READ by other screens (e.g., Screen 7 must use `settings.stpThreshold`, not `75`).

**TAB 2: CHECKLIST CONFIGURATION**
Show all configurable checklist items (from Screen 6) as toggle switches. If toggled OFF, it appears as "N/A" on Screen 6 and is excluded from pass rate math.

**TAB 3: NOTIFICATION SETTINGS**
Toggle switches for emails, escalations, etc. (Non-functional, just stores in state).

**TAB 4: SYSTEM PREFERENCES**
Default assignee, auto-start processing, show technical details, dark mode, audit log retention days.

**SAVE SETTINGS:**
Prominent "Save Changes" button on each tab. Updates global context, shows toast, logs to audit trail.

---

## GLOBAL ARCHITECTURE NOTES (APPLIES TO ALL SCREENS)

1. **SETTINGS MUST BE GLOBAL:** Create a `SettingsContext` wrapping the app.
2. **APPLICATION DATA MUST BE GLOBAL:** Create an `ApplicationContext`. Every screen reads from and writes to this context.
3. **AUDIT LOG MUST BE ACCUMULATED:** Every action pushes to the application's `auditLog` array.
4. **NAVIGATION MUST BE CONSISTENT:** The sidebar/top nav must appear on EVERY screen. Use a shared `<Layout>` component wrapping `<Routes>`.

## WHAT NOT TO DO (APPLIES TO ALL SCREENS)

* **DO NOT** hardcode thresholds anywhere — always read from `SettingsContext`.
* **DO NOT** forget to push audit log entries for every significant action.
* **DO NOT** store application state locally in components — always use `ApplicationContext`.
* **DO NOT** skip animations/transitions.
* **DO NOT** make the sidebar/nav different between screens.
* **DO NOT** forget timeout/interval cleanup in `useEffect`.
* **DO NOT** use `localStorage` — use React state/context only.
* **DO NOT** make the Review Detail decision panel scrollable WITH the page — it must be **STICKY**.
* **DO NOT** skip the AI recommendation acceptance feature in Screen 10.
* **DO NOT** make Settings purely cosmetic — the values MUST affect how other screens behave.
* **DO NOT** skip the CSV export in Audit Log.
* **DO NOT** forget the print styles for Policy Issuance — add `@media print` CSS.