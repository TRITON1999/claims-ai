
# Screens 6–9: Checklist Validation, Risk Assessment, STP, Human Review Queue

## SCREEN 6: CHECKLIST VALIDATION

**Route:** `/applications/:appId/checklist`

### PURPOSE

This screen shows an automated checklist that verifies documentation completeness, applicant eligibility, and regulatory compliance. The checklist is **CONFIGURABLE** (items can be toggled on/off in Settings — Screen 14). Each item is evaluated and shown with a pass/fail/warning/NA status.

This screen comes AFTER External Data Fetch (Screen 5). It uses data from ALL previous steps: form data, document extraction, validation results, and external data.

---

### LAYOUT

#### TOP: Application Header + Pipeline Progress

* Same pattern as previous screens.
* Pipeline shows: `Document Intake` → `Validation` → `External Data` → **`Checklist` (active)** → `Risk Assessment` → `Decision`

#### MAIN: Three Checklist Sections as Expandable Accordion Cards

Each section is an accordion card. All 3 are **EXPANDED by default** on page load.

---

### CHECKLIST SECTION 1: DOCUMENTATION CHECKLIST

```javascript
const getDocumentationChecklist = (application) => {
  const insuranceType = application.insuranceType || (application.insuranceDetails || {}).insuranceType;
  const docs = application.documents || application.uploadedDocuments || [];
  const uploadedTypes = docs.map(d => d.type || d.matchedType);
  const externalData = application.externalData || {};
  
  const requiredDocsMap = {
    "Auto": ["Driver's License", "Vehicle Registration", "Current Insurance Declaration"],
    "Home": ["Property Deed", "Home Inspection Report", "Current Insurance Declaration"],
    "Life": ["Government-issued ID", "Medical Records", "Income Proof"],
    "Health": ["Government-issued ID", "Medical Records", "Employment Verification"],
    "Commercial": ["Business License", "Financial Statements", "Government-issued ID"]
  };
  
  const requiredDocs = requiredDocsMap[insuranceType] || [];
  const items = [];
  
  // Check each required document
  requiredDocs.forEach(doc => {
    const uploaded = uploadedTypes.includes(doc);
    items.push({
      id: `doc_${doc.replace(/\s/g, '_').toLowerCase()}`,
      label: `${doc} — Uploaded & Classified`,
      status: uploaded ? "pass" : "fail",
      detail: uploaded ? "Document uploaded, classified with high confidence" : `${doc} has not been uploaded`,
      severity: "required",
      configurable: false // cannot disable this check
    });
  });
  
  // Document classification confidence check
  const avgConfidence = docs.length > 0 ? docs.reduce((sum, d) => sum + (d.confidence || 85), 0) / docs.length : 0;
  items.push({
    id: "doc_confidence",
    label: "Document Classification Confidence ≥ 80%",
    status: avgConfidence >= 80 ? "pass" : avgConfidence >= 60 ? "warning" : "fail",
    detail: `Average confidence: ${avgConfidence.toFixed(1)}%`,
    severity: "recommended",
    configurable: true
  });
  
  // Document expiry check
  items.push({
    id: "doc_expiry",
    label: "All Documents Within Validity Period",
    status: "pass", // always pass in demo
    detail: "No expired documents detected",
    severity: "required",
    configurable: false
  });
  
  // Document-form consistency
  items.push({
    id: "doc_consistency",
    label: "Document Data Matches Application Form",
    status: docs.length > 0 ? "pass" : "warning",
    detail: docs.length > 0 ? "All extracted fields match form data" : "No documents to cross-reference",
    severity: "required",
    configurable: false
  });
  
  // External data received
  const externalSourceCount = Object.keys(externalData).length;
  items.push({
    id: "doc_external_data",
    label: "External Data Sources Successfully Queried",
    status: externalSourceCount >= 3 ? "pass" : externalSourceCount >= 1 ? "warning" : "fail",
    detail: `${externalSourceCount} external source(s) returned data`,
    severity: "recommended",
    configurable: true
  });
  
  return {
    sectionTitle: "Documentation Checklist",
    sectionIcon: "FileCheck",
    items,
    passCount: items.filter(i => i.status === "pass").length,
    totalCount: items.length
  };
};

```

---

### CHECKLIST SECTION 2: ELIGIBILITY CHECKLIST

*(See raw prompt for the full `getEligibilityChecklist` implementation details, which cover Age, Credit Score, Fraud Flags, Bankruptcies, Identity Verification, Coverage Amount, and Type-Specific checks).*

---

### CHECKLIST SECTION 3: REGULATORY COMPLIANCE CHECKLIST

*(See raw prompt for the full `getRegulatoryChecklist` implementation details, which cover KYC, AML, OFAC, PEP, State Requirements, Disclosures, Rate Filing, and Data Privacy).*

---

### CHECKLIST ITEM ROW UI

Each checklist item row displays:

```text
┌──────────────────────────────────────────────────────────────────────┐
│  ✓ KYC Verification Complete                           [ PASS ]      │
│      AML/KYC screening passed                                        │
└──────────────────────────────────────────────────────────────────────┘

```

* **Left:** Status icon (Green check = pass, Red X = fail, Yellow triangle = warning, Gray dash = N/A).
* **Middle:** Label (bold) + detail text below (`text-sm text-gray-500`).
* **Right:** Status badge ("Pass" green pill, "Fail" red pill, "Warning" yellow pill, "N/A" gray pill).
* **Far right:** If `configurable: true`, show a small gear icon (⚙️) that links to the Settings screen.

---

### CHECKLIST SCAN ANIMATION

When the page loads, animate through each checklist item sequentially:

1. Each item starts hidden/grayed out.
2. Items reveal one by one with a 200ms delay.
3. Show a progress bar at top: *"Evaluating checklist... 14/23 items"*.
4. When all items are revealed, show the overall summary.

---

### OVERALL CHECKLIST SUMMARY (Bottom)

```text
┌──────────────────────────────────────────────────────────────────┐
│   CHECKLIST SUMMARY                                              │
│                                                                  │
│  Documentation:    6/7 passed                                    │
│  Eligibility:      8/9 passed                                    │
│  Regulatory:       8/8 passed                                    │
│                                                                  │
│  Overall: 22/24 Passed (91.7%)     ██████████████████░░  92%     │
│                                                                  │
│  Recommendation:  ELIGIBLE FOR PROCESSING                        │
│                                                                  │
│  [← Back to External Data]        [Proceed to Risk Assessment →] │
└──────────────────────────────────────────────────────────────────┘

```

**RECOMMENDATION LOGIC:**

```javascript
const getRecommendation = (passRate, hasRequiredFailures) => {
  if (hasRequiredFailures) {
    return { text: "ACTION REQUIRED — Required checks failed", color: "red", icon: "XCircle" };
  }
  if (passRate >= 90) {
    return { text: "ELIGIBLE FOR PROCESSING", color: "green", icon: "CheckCircle" };
  }
  if (passRate >= 70) {
    return { text: "ELIGIBLE WITH REVIEW RECOMMENDED", color: "yellow", icon: "AlertTriangle" };
  }
  return { text: "NOT ELIGIBLE — Multiple failures detected", color: "red", icon: "XCircle" };
};

// hasRequiredFailures = any item with severity "required" AND status "fail"
const hasRequiredFailures = allItems.some(i => i.severity === "required" && i.status === "fail");

```

**STORE AND LOG:**

```javascript
application.checklistResults = { documentation, eligibility, regulatory, summary, recommendation };
application.checklistTimestamp = new Date().toISOString();
application.auditLog.push({
  action: "checklist_completed",
  timestamp: new Date().toISOString(),
  details: `${passCount}/${totalCount} checks passed. Recommendation: ${recommendation.text}`,
  actor: "System"
});

```

---

## SCREEN 7: RISK ASSESSMENT

**Route:** `/applications/:appId/risk-assessment`

### PURPOSE

This screen displays the final risk assessment — combining ALL data gathered so far (form data, documents, external data, checklist results) into a comprehensive risk profile with multiple scoring models.
This is the **DECISION-MAKING** screen. The output determines whether the application goes to Straight-Through Processing (auto-approval) or Human Review.

---

### SECTION 1: RISK SCORE DASHBOARD (Top — Full Width)

Display 4 major risk score gauges/meters in a row.

**THE 4 RISK MODELS:**
*(See raw prompt for the full `calculateRiskScores` implementation for Fraud, Claims, Actuarial, and Overall Confidence).*

**GAUGE/METER VISUAL FOR EACH SCORE:**
Each score should be displayed as a SEMI-CIRCULAR GAUGE (like a speedometer).

* The gauge arc goes from 0 (left) to 100 (right).
* Color gradient: Green → Yellow → Red.
* A needle/pointer indicates the score value.
* Large number in the center of the gauge.
* Label and interpretation below.

> **IMPORTANT COLOR DIRECTION:**
> * **Fraud & Claims:** LOW score = GOOD (green on left, red on right).
> * **Actuarial & Confidence:** HIGH score = GOOD (red on left, green on right).
> **DO NOT** make all gauges the same color direction.
> 
> 

```javascript
const SemiCircleGauge = ({ score, maxScore = 100, color, invertColors = false }) => {
  // invertColors = true for Fraud & Claims (low = good)
  // invertColors = false for Actuarial & Confidence (high = good)
  const percentage = score / maxScore;
  const angle = percentage * 180; // 0-180 degrees
  
  let gaugeColor;
  if (invertColors) {
    gaugeColor = score < 30 ? "#22C55E" : score < 60 ? "#F59E0B" : "#EF4444";
  } else {
    gaugeColor = score >= 70 ? "#22C55E" : score >= 40 ? "#F59E0B" : "#EF4444";
  }
  // ... render SVG arc and needle
};

```

---

### SECTION 2: RISK FACTORS BREAKDOWN (Below gauges)

A detailed table showing all factors that contributed to the risk scores. Two columns layout on desktop.

* **Left Column:** "Risk Increasing Factors" (Red-tinted card)
* **Right Column:** "Risk Mitigating Factors" (Green-tinted card)

Each factor row: `Factor name | Value | Impact badge (High/Medium/Low) | Source`

*(See raw prompt for `getRiskIncreasingFactors` and `getRiskMitigatingFactors` implementations).*

---

### SECTION 3: CONFIDENCE SCORE DECISION BANNER (Critical UI)

A large, prominent banner below the risk factors showing the system's decision based on the **Confidence Score**. The threshold (`STP_THRESHOLD`) should be read from settings (default: 75).

**IF confidence score ≥ 75 (`STP_THRESHOLD`):**

```text
┌──────────────────────────────────────────────────────────────────┐
│   STRAIGHT-THROUGH PROCESSING ELIGIBLE                           │
│                                                                  │
│  Confidence Score: 82/100 — HIGH CONFIDENCE                      │
│  All required checks passed. This application qualifies for      │
│  automated processing.                                           │
│                                                                  │
│  [Proceed to Auto-Approval →]    [Override: Send to Review]      │
└──────────────────────────────────────────────────────────────────┘

```

*(Green background: `bg-green-50 border-green-500`)*

**IF confidence score 50-74:**

```text
┌──────────────────────────────────────────────────────────────────┐
│   HUMAN REVIEW RECOMMENDED                                       │
│                                                                  │
│  Confidence Score: 58/100 — MODERATE CONFIDENCE                  │
│  Some risk factors require human judgment. Routing to review.    │
│                                                                  │
│  [Route to Human Review →]    [Override: Force Auto-Approval]    │
└──────────────────────────────────────────────────────────────────┘

```

*(Yellow background)*

**IF confidence score < 50:**

```text
┌──────────────────────────────────────────────────────────────────┐
│   HUMAN REVIEW REQUIRED                                          │
│                                                                  │
│  Confidence Score: 32/100 — LOW CONFIDENCE                       │
│  Multiple risk factors detected. Manual underwriting required.   │
│                                                                  │
│  [Route to Human Review →]                                       │
└──────────────────────────────────────────────────────────────────┘

```

*(Red background. No override option).*

---

### SECTION 4: AI RECOMMENDATION (Bottom)

A card showing the "AI's recommendation" — simulated text.

*(See raw prompt for `generateRecommendation` implementation).*

**STORE AND NAVIGATE:**

```javascript
application.riskAssessment = {
  scores: riskScores,
  riskIncreasingFactors,
  riskMitigatingFactors,
  recommendation: generateRecommendation(riskScores, application),
  timestamp: new Date().toISOString()
};

// Update status
if (riskScores.confidence.stpEligible) {
  application.status = "Auto-Approved"; // pending final confirmation
} else {
  application.status = "In Review";
}

// Audit log
application.auditLog.push({
  action: "risk_assessment_completed",
  timestamp: new Date().toISOString(),
  details: `Confidence: ${riskScores.confidence.score}. Decision: ${recommendation.decision}. STP Eligible: ${riskScores.confidence.stpEligible}`,
  actor: "AI System"
});

```

**Navigation:**

* "Proceed to Auto-Approval" → Screen 8 (STP)
* "Route to Human Review" → Screen 9 (Review Queue)
* "Override: Send to Review" → Screen 9 (log manual override)
* "Override: Force Auto-Approval" → Screen 8 (log manual override)

---

## SCREEN 8: STRAIGHT-THROUGH PROCESSING (STP) / AUTO-APPROVAL

**Route:** `/applications/:appId/stp`

### PURPOSE

This screen handles high-confidence cases that qualify for automatic processing. It shows a visual "approval in progress" animation, the auto-generated policy terms, and a final human confirmation step.

---

### SECTION 1: STP APPROVAL ANIMATION

A large, centered animation sequence:

* **Phase 1 (0-2s):** Spinning circle with text *"Processing Application..."*
* **Phase 2 (2-4s):** Circle morphs into a checkmark. Text: *"All Checks Passed"*
* **Phase 3 (4-6s):** Green confetti/particle effect. Text: *"Application Auto-Approved!"*
* **Phase 4 (6s+):** Animation settles. Show details below.

```javascript
const [phase, setPhase] = useState(0);

useEffect(() => {
  const timers = [
    setTimeout(() => setPhase(1), 0),
    setTimeout(() => setPhase(2), 2000),
    setTimeout(() => setPhase(3), 4000),
    setTimeout(() => setPhase(4), 6000),
  ];
  return () => timers.forEach(t => clearTimeout(t));
}, []);

```

> **NOTE:** Use CSS animations for the morph and a simple CSS particle effect for confetti. DO NOT import a confetti library.

---

### SECTION 2: AUTO-GENERATED POLICY SUMMARY

After the animation, show a card with the generated policy.

*(See raw prompt for `generatePolicyTerms` calculation details).*

**Policy Summary Card UI:**

```text
┌──────────────────────────────────────────────────────────────────┐
│   POLICY SUMMARY                            POL-2026-482917      │
│  ─────────────────────────────────────────────────────────────── │
│                                                                  │
│  Policyholder:        Sarah Johnson                              │
│  Insurance Type:      Home Insurance                             │
│  Coverage Amount:     $500,000                                   │
│  Annual Premium:      $2,500                                     │
│  Payment:             $208/month (Monthly)                       │
│  Deductible:          $5,000                                     │
│  Policy Period:       Apr 1, 2026 — Mar 31, 2027                 │
│  Risk Modifier:       1.0x (Standard Rate)                       │
│  Confidence Score:    82/100                                     │
│                                                                  │
│  Conditions:                                                     │
│  • Standard policy terms apply                                   │
│  • Annual review scheduled                                       │
│                                                                  │
│  Underwriting Decision: AUTO-APPROVED                            │
└──────────────────────────────────────────────────────────────────┘

```

---

### SECTION 3: FINAL HUMAN CONFIRMATION

Show a confirmation panel at the bottom:

```text
┌──────────────────────────────────────────────────────────────────┐
│   FINAL CONFIRMATION REQUIRED                                    │
│                                                                  │
│  This application has been auto-approved by the AI system.       │
│  As a final step, please review the policy summary above and     │
│  confirm or reject.                                              │
│                                                                  │
│  Reviewer: John Doe (Senior Underwriter)                         │
│                                                                  │
│  Notes (optional):                                               │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                                                            │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  [ Confirm & Issue Policy]  [ Reject]  [ Send to Review]         │
└──────────────────────────────────────────────────────────────────┘

```

**Button Actions:**

* **Confirm & Issue Policy:** Status = "Auto-Approved" → Screen 11 (Policy Issuance). Audit: *"Policy confirmed by John Doe."*
* **Reject:** Show modal for reason → Status = "Rejected" → Dashboard. Audit: *"Application rejected by John Doe. Reason: {reason}"*
* **Send to Review:** Status = "In Review" → Screen 9 (Review Queue). Audit: *"Auto-approval overridden..."*

---

## SCREEN 9: HUMAN REVIEW QUEUE

**Route:** `/review-queue`

### PURPOSE

This screen shows ALL applications that have been routed for human review. It's a list/table view where underwriters can see their queue, prioritize work, and click into individual cases.

---

### LAYOUT

#### TOP: Queue Statistics Bar

```text
┌──────────────────────────────────────────────────────────────────┐
│   Human Review Queue                                             │
│                                                                  │
│  Total in Queue: 12   │ High Priority: 3   │ Avg Wait: 2.4 hrs   │
│  Assigned to Me: 5    │ Unassigned: 7      │ Oldest: 14 hrs      │
└──────────────────────────────────────────────────────────────────┘

```

#### FILTER BAR

* **Priority:** All | High | Medium | Low
* **Insurance Type:** All | Auto | Home | Life | Health | Commercial
* **Assigned To:** All | Me | Unassigned
* **Sort By:** Priority | Wait Time | Risk Score | Submission Date
* **Search:** Application ID or Applicant Name

#### REVIEW QUEUE TABLE

| Column | Description |
| --- | --- |
| **Priority** | Red/Yellow/Green dot + "High"/"Medium"/"Low" badge |
| **Application ID** | "APP-XXXX" — clickable link to Screen 10 |
| **Applicant Name** | Full name |
| **Insurance Type** | Type badge |
| **Confidence Score** | Number with colored bar |
| **Key Flag** | The #1 reason it was flagged (short text) |
| **Wait Time** | How long it's been in queue (e.g., "2h 15m") |
| **Assigned To** | Underwriter name or "Unassigned" |
| **Action** | "Review" button → navigates to Screen 10 |

**PRIORITY DETERMINATION LOGIC:**

```javascript
const determinePriority = (application) => {
  const confidence = application.riskAssessment?.scores?.confidence?.score || 50;
  const hasCriticalFlags = (application.externalData ? 
    Object.values(application.externalData).flatMap(d => d?.dataPoints || []).some(dp => dp.flag === "critical") 
    : false);
  
  if (confidence < 30 || hasCriticalFlags) return "high";
  if (confidence < 50) return "medium";
  return "low";
};

```

**MOCK QUEUE DATA:**
*(Generate queue items from existing mock applications with status "In Review" plus generated ones. See raw prompt for data list).*

**TABLE ROW STYLING:**

* **High priority:** Subtle red-tinted left border (`border-l-4 border-red-500`) + light red bg on hover.
* **Medium priority:** Yellow left border + light yellow bg on hover.
* **Low priority:** Green left border + standard hover.
* Clicking the row or "Review" button navigates to `/review/:appId` (Screen 10).

**QUEUE ASSIGNMENT:**
Add an "Assign to Me" quick action on unassigned rows. On click:

* Set `assignedTo` to "John Doe".
* Show toast: *"APP-XXXX assigned to you"*.
* Log to audit: *"Application assigned to John Doe"*.

---

## FILE STRUCTURE FOR SCREENS 6-9

```text
/src
  /components
    /Checklist
      ChecklistPage.jsx
      ChecklistSection.jsx
      ChecklistItem.jsx
      ChecklistSummary.jsx
    /RiskAssessment
      RiskAssessmentPage.jsx
      RiskGauge.jsx               (semi-circle SVG gauge)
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
      QueueTableRow.jsx
  /utils
    checklistEngine.js
    riskCalculations.js
    policyGenerator.js
    priorityEngine.js

```