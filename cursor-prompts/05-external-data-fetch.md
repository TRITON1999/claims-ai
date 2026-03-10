
## PROJECT CONTEXT

This is **Screen 5** of an AI-driven Insurance Underwriting Demo Application. This screen simulates the system reaching out to EXTERNAL data sources (credit bureaus, regulatory databases, medical databases, property valuation services, motor vehicle databases, etc.) to ENRICH the application with additional data that the applicant didn't provide.

In a real system, this would involve API calls to third-party services. In our demo, **EVERYTHING IS FAKE** — we simulate API calls with `setTimeout` delays and return hardcoded mock data. The visual presentation must make it LOOK like real external APIs are being called.

This screen is accessed by navigating from Screen 4 (Validation) or directly via `/applications/:appId/external-data`.

---

## TECH STACK

*(Same as previous screens)*

* **React** (functional components + hooks)
* **Tailwind CSS**
* **Lucide React** icons
* **React Router** (URL param: `/applications/:appId/external-data`)
* **Global state** (React Context or Zustand)

---

## SCREEN PURPOSE

This screen shows:

* A list of external data sources being queried — each with its own connection animation.
* Real-time status updates as each "API" responds.
* The fetched data displayed in organized cards.
* A summary of all enriched data with a proceed action.

---

## SCREEN LAYOUT

### TOP: Application Header Bar

*(Same pattern as Screens 3 & 4)*

* Application ID, Applicant Name, Insurance Type badge, Status badge.
* Breadcrumb: Dashboard > Applications > APP-1042 > External Data.
* Pipeline progress indicator: `Document Intake` → `Validation` → **`External Data` (active)** → `Checklist` → `Risk Assessment` → `Decision`.

---

### SECTION 1: DATA SOURCE CONNECTION PANEL

This is the main visual feature of the screen — a list of "API connections" that animate one by one as the system "calls" each external source.

**WHICH DATA SOURCES TO SHOW (Depends on Insurance Type):**
Not all data sources are relevant to all insurance types. Show ONLY the relevant sources.

```javascript
const dataSourcesByInsuranceType = {
  "Auto": [
    { id: "credit", name: "Credit Bureau", icon: "CreditCard", provider: "TransUnion", endpoint: "api.transunion.com/credit-check" },
    { id: "mvr", name: "Motor Vehicle Records", icon: "Car", provider: "State DMV Database", endpoint: "dmv.state.gov/records/api" },
    { id: "claims", name: "Claims History Database", icon: "FileWarning", provider: "CLUE (LexisNexis)", endpoint: "api.lexisnexis.com/clue" },
    { id: "regulatory", name: "Regulatory Compliance", icon: "Scale", provider: "NAIC Database", endpoint: "api.naic.org/compliance" },
    { id: "fraud", name: "Fraud Detection Registry", icon: "ShieldAlert", provider: "NICB", endpoint: "api.nicb.org/fraud-check" }
  ],
  // ... [Include Home, Life, Health, Commercial configurations from raw prompt]
};

```

**EACH DATA SOURCE ROW/CARD LAYOUT:**

*While Connecting:*

```text
┌─────────────────────────────────────────────────────────────────────┐
│   Credit Bureau                                                     │
│  Provider: TransUnion   |   Endpoint: api.transunion.com/credit...  │
│                                                                     │
│  Status:  Connecting...     [████████░░░░░░░░░░░░]  40%             │
│                                                                     │
│  Request:  POST /credit-check  { ssn: "****1234", name: "Sarah.." } │
│  Response: Waiting...                                               │
│                                                                     │
│  Latency: 1.2s    |    Data Size: --                                │
└─────────────────────────────────────────────────────────────────────┘

```

*After Completion (Expanded):*

```text
┌─────────────────────────────────────────────────────────────────────┐
│   Credit Bureau                               200 OK   1.8s         │
│  Provider: TransUnion   |   Endpoint: api.transunion.com/credit...  │
│                                                                     │
│  ┌─ Fetched Data ──────────────────────────────────────────────┐    │
│  │  Credit Score:          742  (Good)                         │    │
│  │  Credit Grade:          B+                                  │    │
│  │  Open Accounts:         4                                   │    │
│  │  Total Debt:            $23,450                             │    │
│  │  Payment History:       98% on-time                         │    │
│  │  Bankruptcies:          0                                   │    │
│  │  Collections:           0                                   │    │
│  │  Oldest Account:        12 years                            │    │
│  │  Recent Inquiries:      2 (last 6 months)                   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                     │
│  Latency: 1.8s    |    Data Size: 2.3 KB    |    Cache: Miss        │
└─────────────────────────────────────────────────────────────────────┘

```

**DATA SOURCE CONNECTION ANIMATION SEQUENCE (CRITICAL):**
The data sources must connect SEQUENTIALLY with staggered timing, NOT all at once.

**States:**

1. **Idle** → Gray card, dimmed → "Waiting..."
2. **Connecting** → Blue pulsing border → "Connecting to {provider}..."
3. **Requesting** → Blue with animated progress bar → "Sending request..."
4. **Receiving** → Blue-green → "Receiving data..." (progress bar near 100%)
5. **Success** → Green border + green check → "200 OK" with response time
*OR* **Failed** → Red border + red X → "408 Timeout" or "503 Service Unavailable"

```javascript
const SOURCE_STATES = { IDLE: "idle", CONNECTING: "connecting", REQUESTING: "requesting", RECEIVING: "receiving", SUCCESS: "success", FAILED: "failed" };

// Each source has different timing to look realistic
const sourceTimings = {
  credit: { connectDelay: 800, requestDelay: 1200, receiveDelay: 1500, totalDuration: 3500 },
  mvr: { connectDelay: 600, requestDelay: 900, receiveDelay: 1100, totalDuration: 2600 },
  // ... [Include all timings from raw prompt]
};

```

**STAGGERED START TIMES:**
Each source starts 600ms after the previous one begins (NOT after it finishes).

```javascript
const [sourceStates, setSourceStates] = useState({});
const [sourceData, setSourceData] = useState({});
const [sourceLatency, setSourceLatency] = useState({});

useEffect(() => {
  if (!fetchStarted) return;
  
  const timeouts = [];
  const relevantSources = dataSourcesByInsuranceType[insuranceType] || [];
  
  relevantSources.forEach((source, index) => {
    const startOffset = index * 600; // stagger by 600ms
    const timing = sourceTimings[source.id];
    
    timeouts.push(setTimeout(() => { setSourceStates(prev => ({ ...prev, [source.id]: SOURCE_STATES.CONNECTING })); }, startOffset));
    timeouts.push(setTimeout(() => { setSourceStates(prev => ({ ...prev, [source.id]: SOURCE_STATES.REQUESTING })); }, startOffset + timing.connectDelay));
    timeouts.push(setTimeout(() => { setSourceStates(prev => ({ ...prev, [source.id]: SOURCE_STATES.RECEIVING })); }, startOffset + timing.connectDelay + timing.requestDelay));
    
    timeouts.push(setTimeout(() => {
      // Make ONE source fail deliberately for demo realism
      const shouldFail = shouldSourceFail(source.id, app);
      setSourceStates(prev => ({ ...prev, [source.id]: shouldFail ? SOURCE_STATES.FAILED : SOURCE_STATES.SUCCESS }));
      
      if (!shouldFail) {
        setSourceData(prev => ({ ...prev, [source.id]: getMockDataForSource(source.id, app) }));
      }
      setSourceLatency(prev => ({ ...prev, [source.id]: (timing.totalDuration / 1000).toFixed(1) + "s" }));
    }, startOffset + timing.totalDuration));
  });
  
  // ... [calculate total duration and mark complete]
  
  return () => timeouts.forEach(t => clearTimeout(t)); // CRITICAL CLEANUP
}, [fetchStarted]);

```

**DELIBERATE FAILURE LOGIC:**
For demo realism, ONE data source should occasionally fail.

```javascript
const shouldSourceFail = (sourceId, application) => {
  const failureMap = {
    "APP-1039": "litigation",     // James Wilson (Rejected)
    "APP-1041": "fraud",          // Michael Chen (In Review)
    "APP-1036": "hazard",         // Amanda Foster (Home)
  };
  return failureMap[application.id] === sourceId;
};

```

When a source FAILS, show a red border, an error message ("503" or "408"), and a **"Retry" button**. Clicking Retry replays the animation for just that source, and it always succeeds on retry.

---

### SECTION 2: MOCK DATA FOR EACH SOURCE

This is where we define ALL the fake data each source returns.

> **IMPORTANT:** Data generation uses the application's `riskScore` to determine the quality of the data returned (e.g., low risk = high credit score).

```javascript
// externalDataMocks.js
export const getMockDataForSource = (sourceId, application) => {
  const appData = application.personalInfo || application;
  const insuranceData = application.insuranceDetails || application;
  const riskScore = application.riskScore || 50;
  
  switch (sourceId) {
    case "credit":
      // ... [Include logic for generating credit score based on riskScore]
      return {
        title: "Credit Report",
        dataPoints: [
          { label: "Credit Score", value: creditScore, format: "score", indicator: getCreditIndicator(creditScore) },
          { label: "Credit Grade", value: creditGrade, format: "text" },
          // ... [Include remaining data points]
        ],
        responseCode: 200,
        dataSize: "2.3 KB"
      };
    
    // ... [Implement cases for mvr, property, claims, medical, prescription, hazard, identity, regulatory, fraud, business, litigation exactly as provided in the raw prompt]
    
    default:
      return { title: "Unknown Source", dataPoints: [{ label: "Status", value: "No data available", format: "text" }], responseCode: 200, dataSize: "0.1 KB" };
  }
};

```

**DATA POINT DISPLAY FORMATTING:**

```javascript
const formatDataPointValue = (value, format) => {
  switch (format) {
    case "currency": return typeof value === "number" ? `$${value.toLocaleString()}` : value;
    case "number": return typeof value === "number" ? value.toLocaleString() : value;
    case "score": return value; // handle in JSX with special component
    case "text":
    default: return value;
  }
};

```

**DATA POINT FLAG INDICATORS:**

* `indicator`: A small colored dot next to the value (green, yellow, orange, red, blue).
* `flag`: A badge/tag after the value (`none`, `info` (blue), `warning` (yellow), `critical` (red)).

---

### SECTION 3: REQUEST/RESPONSE LOG (Collapsible)

A collapsible "Technical Details" section that shows the simulated API request and response for each source.

```text
▼ Technical Details — Credit Bureau

  REQUEST:
  POST https://api.transunion.com/credit-check
  Headers: { Authorization: "Bearer ****", Content-Type: "application/json" }
  Body: {
    "ssn_last4": "****",
    "full_name": "Sarah Johnson",
    "dob": "01/15/1990",
    "address": "123 Oak St, Portland, OR 97201"
  }

  RESPONSE:
  Status: 200 OK
  Latency: 1.8s
  Body: { "credit_score": 742, "grade": "B+", ... }

```

> **IMPORTANT:** This section should be COLLAPSED by default. Use a monospace font (`font-mono`). Mask sensitive data (`****`). Truncate response body with `...`.

---

### SECTION 4: ENRICHMENT SUMMARY & ACTIONS

After all sources complete, show a summary panel at the bottom:

```text
┌──────────────────────────────────────────────────────────────────┐
│   EXTERNAL DATA ENRICHMENT SUMMARY                               │
│  ─────────────────────────────────────────────────────────────── │
│                                                                  │
│  Sources Queried:     5/5                                        │
│  Successful:          4                                          │
│  Failed:              1      (with retry option)                 │
│  Data Points Fetched: 47                                         │
│  Warnings Found:      3                                          │
│  Critical Flags:      1                                          │
│  Total Fetch Time:    8.4s                                       │
│                                                                  │
│  ┌──────────── Risk Impact Preview ─────────────────────┐        │
│  │  Credit Score Impact:    742 (Good) → Low Risk       │        │
│  │  Claims History Impact:  1 claim → Moderate Risk     │        │
│  │  Fraud Score Impact:     23/100 → Low Risk           │        │
│  │  Overall External Risk:  LOW ■■■■□□□□□□              │        │
│  └──────────────────────────────────────────────────────┘        │
│                                                                  │
│  [← Back to Validation]         [Proceed to Checklist →]         │
└──────────────────────────────────────────────────────────────────┘

```

**SUMMARY CALCULATIONS (Dynamic):**
*(See raw prompt for `calculateEnrichmentSummary` and `getRiskImpactPreview` implementations).*

**ACTION BUTTONS:**

* **"Back to Validation"** → Navigate to Screen 4.
* **"Proceed to Checklist"** → Navigate to Screen 6. If there are failed sources not retried, show a warning.

**STORE FETCHED DATA IN GLOBAL STATE:**

```javascript
application.externalData = sourceData;
application.externalDataTimestamp = new Date().toISOString();
application.externalDataSummary = calculateEnrichmentSummary(...);
application.riskImpactPreview = getRiskImpactPreview(sourceData);

application.auditLog.push({
  action: "external_data_fetched",
  timestamp: new Date().toISOString(),
  details: `Queried ${successful}/${total} sources. ${totalDataPoints} data points fetched. ${warnings} warnings, ${criticals} critical flags.`,
  actor: "System"
});

```

---

## RESPONSIVE DESIGN & STYLING

* **Desktop:** Data source cards in 2-column grid. Summary panel full width.
* **Tablet:** Data source cards single column. Summary full width.
* **Mobile:** Everything single column. Collapse data point lists by default (show first 3 + "Show X more"). Technical details hidden.
* **Cards:** White bg, `rounded-lg`, `shadow-sm`. Left border color changes with state.
* **Connecting state:** Add a subtle animated gradient sweep across the card (skeleton loader effect).
* **Progress bars:** `h-1.5`, `rounded-full`, `bg-blue-500` with transition.
* **Technical details:** `bg-gray-900 text-green-400 font-mono` (terminal/console look).
* Add a small blinking green dot next to "Live Connection" text somewhere at the top.

---

## FILE STRUCTURE

```text
/src
  /components
    /ExternalData
      ExternalDataPage.jsx            (main page wrapper)
      DataSourceCard.jsx              (individual source card with animation)
      DataPointRow.jsx                (single data point display row)
      TechnicalDetailsPanel.jsx       (collapsible request/response log)
      EnrichmentSummary.jsx           (bottom summary panel)
      RiskImpactPreview.jsx           (risk impact subsection)
  /data
    externalDataSources.js            (dataSourcesByInsuranceType config)
    externalDataMocks.js              (getMockDataForSource + all mock data)
  /utils
    enrichmentCalculations.js         (summary + risk impact calculations)

```

---

## WHAT NOT TO DO

* **DO NOT** start all data source connections simultaneously — stagger them with 600ms gaps.
* **DO NOT** forget timeout cleanup in `useEffect`.
* **DO NOT** show fetched data before the source reaches "success" state.
* **DO NOT** hardcode summary values — calculate dynamically.
* **DO NOT** forget to make ONE source fail deliberately for specific mock applications.
* **DO NOT** forget the retry mechanism on failed sources.
* **DO NOT** show the technical details expanded by default.
* **DO NOT** forget to store the external data in global state for later screens.
* **DO NOT** make all sources return perfect data — use the application's `riskScore` to vary results.
* **DO NOT** use real API endpoints — all URLs are fake.
* **DO NOT** forget the log entry to the audit trail.
* **DO NOT** render data sources that are irrelevant to the insurance type.