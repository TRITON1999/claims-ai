
# Document Intake & Classification — Detailed Cursor Prompt

## PROJECT CONTEXT

This is **Screen 3** of an AI-driven Insurance Underwriting Demo Application. This screen SIMULATES the AI-powered document processing pipeline. After an application is submitted (Screen 2), this screen shows the system "processing" the uploaded documents — extracting data, classifying them, and validating them.

**CRITICAL:** There is NO real AI, OCR, or NLP happening here. Everything is FAKED with timers, animations, and hardcoded extraction results. The purpose is to create a visually impressive demo that LOOKS like AI is doing real work.

This screen is accessed by:

* Clicking "View" on an application from the Dashboard table
* Automatically redirected here after submitting a new application (optional)
* From the sidebar navigation under "Applications" → selecting an application

---

## TECH STACK

*(Same as previous screens)*

* **React** (functional components + hooks)
* **Tailwind CSS**
* **Lucide React** icons
* **React Router** (this screen takes an application ID as a URL param: `/applications/:appId/documents`)
* **Global state** (React Context or Zustand) to read application data

---

## SCREEN PURPOSE

This screen serves as a visual representation of the "AI Document Intake & Classification" step in the underwriting pipeline.

It shows:

* A processing pipeline visualization with animated stages
* Per-document processing status and extracted data
* Classification results and confidence scores
* An overall processing summary

---

## SCREEN LAYOUT — THREE MAIN SECTIONS

### TOP: Application Header Bar

A slim header/banner at the top showing:

* **Application ID** (e.g., "APP-1042") — pulled from URL param and global state
* **Applicant Name** (e.g., "Sarah Johnson")
* **Insurance Type badge** (e.g., blue pill: "Home")
* **Current Status badge** (e.g., "Processing Documents")
* **A breadcrumb:** Dashboard > Applications > APP-1042 > Document Processing

---

### SECTION 1: PROCESSING PIPELINE VISUALIZATION

This is a HORIZONTAL pipeline/flowchart showing the 5 stages of document processing. Think of it as a visual workflow tracker.

**The 5 Pipeline Stages (displayed left to right):**

| Stage # | Name | Icon | Description |
| --- | --- | --- | --- |
| 1 | **Document Receipt** | `Inbox` | Documents received from submission |
| 2 | **OCR Extraction** | `ScanLine` | Text extraction from documents |
| 3 | **NLP Classification** | `Brain` | AI classifies document types |
| 4 | **Data Validation** | `ShieldCheck` | Validates extracted data |
| 5 | **Processing Complete** | `CheckCircle2` | All documents processed |

**Visual Design of the Pipeline:**
Each stage is a rounded box/card (approx 150px wide) containing the icon, stage name, and a status indicator. Stages are connected by horizontal arrows/lines.

* **Completed:** Green background/border, white checkmark overlay on the icon, solid green connecting line to next stage.
* **Active/Processing:** Blue background/border with a PULSING animation (CSS pulse or a spinning loader), blue glow effect.
* **Upcoming:** Gray background/border, dimmed/muted appearance.
* **Failed:** Red background/border with an X icon (only if something fails).

**ANIMATION SEQUENCE (KEY FEATURE):**
When this screen loads (or when the user clicks a "Start Processing" button), the pipeline stages should animate sequentially with TIMED DELAYS to simulate real processing.

```javascript
// Animation timeline:
// T+0s:     Stage 1 becomes "Active" (pulsing blue)
// T+1.5s:   Stage 1 becomes "Completed" (green check), Stage 2 becomes "Active"
// T+4s:     Stage 2 becomes "Completed", Stage 3 becomes "Active"
// T+6.5s:   Stage 3 becomes "Completed", Stage 4 becomes "Active"
// T+9s:     Stage 4 becomes "Completed", Stage 5 becomes "Active"
// T+10s:    Stage 5 becomes "Completed" — entire pipeline done

const STAGE_TIMINGS = [0, 1500, 4000, 6500, 9000, 10000]; // milliseconds

const [activeStage, setActiveStage] = useState(0); // 0 = not started
const [completedStages, setCompletedStages] = useState([]);
const [processingStarted, setProcessingStarted] = useState(false);

useEffect(() => {
  if (!processingStarted) return;
  
  const timeouts = [];
  
  // For each stage, set a timeout to activate it
  for (let i = 1; i <= 5; i++) {
    // Activate stage i
    timeouts.push(setTimeout(() => {
      setActiveStage(i);
      // Mark previous stage as completed
      if (i > 1) {
        setCompletedStages(prev => [...prev, i - 1]);
      }
    }, STAGE_TIMINGS[i - 1]));
  }
  
  // Final completion
  timeouts.push(setTimeout(() => {
    setCompletedStages(prev => [...prev, 5]);
    setActiveStage(0); // no active stage, all done
  }, STAGE_TIMINGS[5]));
  
  // CLEANUP — very important to prevent memory leaks
  return () => timeouts.forEach(t => clearTimeout(t));
}, [processingStarted]);

```

> **CRITICAL:** DO NOT forget the cleanup function. If you skip `return () => timeouts.forEach(t => clearTimeout(t))`, you will get memory leaks and weird behavior if the user navigates away mid-processing.

**AUTO-START vs MANUAL START:**

* If the application status is "Pending", show a "Start Processing" button.
* If the application has already been processed, skip the animation and show all stages as completed immediately.
* Store the processing state in the application object so revisiting this screen shows completed state.

---

### SECTION 2: PER-DOCUMENT PROCESSING CARDS

Below the pipeline, show a card for EACH uploaded document. Each card represents one document being "processed by AI."

**Card Layout (for each document):**

```text
┌──────────────────────────────────────────────────────────────┐
│   driver_license_front.pdf                          2.4 MB   │
│  ─────────────────────────────────────────────────────────── │
│                                                              │
│  Processing Status: ████████████████░░░░ 78%                 │
│                                                              │
│  Classification: Driver's License          Confidence: 94%   │
│                                                              │
│  ┌─ Extracted Fields ─────────────────────────────────────┐  │
│  │ Full Name:      Sarah Johnson               Matched    │  │
│  │ License #:      D1234567                    Extracted  │  │
│  │ Date of Birth:  01/15/1990                  Matched    │  │
│  │ Address:        123 Main St, New York, NY   Matched    │  │
│  │ Expiry Date:    09/20/2027                  Valid      │  │
│  │ State:          New York                    Matched    │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  Status:  Classification Complete                            │
└──────────────────────────────────────────────────────────────┘

```

**DOCUMENT PROCESSING ANIMATION PER CARD (IMPORTANT):**
Each document card should animate independently with its own progress bar. The cards should start processing SEQUENTIALLY (not all at once).

```javascript
const DOCUMENT_PROCESS_DURATION = 2000; // 2 seconds per document
const DOCUMENT_START_DELAY = 1500; // first doc starts when OCR stage begins

// For each document, use an interval to smoothly animate progress
const [documentProgress, setDocumentProgress] = useState({}); 
// e.g., { "doc1": 0, "doc2": 0, "doc3": 0 }

// When a document starts processing:
const animateDocumentProgress = (docId) => {
  let progress = 0;
  const interval = setInterval(() => {
    progress += 2; // increment by 2% every 40ms → reaches 100% in 2 seconds
    setDocumentProgress(prev => ({ ...prev, [docId]: Math.min(progress, 100) }));
    if (progress >= 100) {
      clearInterval(interval);
    }
  }, 40);
  return interval; // store this for cleanup
};

```

**CONFIDENCE SCORE LOGIC:**
HARDCODE these values based on the document type that was matched during upload.

```javascript
const documentConfidenceMap = {
  "Driver's License": { confidence: 94, classification: "Identity Document - Driver's License" },
  "Vehicle Registration": { confidence: 91, classification: "Vehicle Document - Registration" },
  "Current Insurance Declaration": { confidence: 87, classification: "Insurance Document - Prior Declaration" },
  "Property Deed": { confidence: 92, classification: "Property Document - Title Deed" },
  "Home Inspection Report": { confidence: 89, classification: "Property Document - Inspection Report" },
  "Government-issued ID": { confidence: 96, classification: "Identity Document - Government ID" },
  "Medical Records": { confidence: 85, classification: "Medical Document - Health Records" },
  "Income Proof": { confidence: 88, classification: "Financial Document - Income Verification" },
  "Employment Verification": { confidence: 90, classification: "Employment Document - Verification Letter" },
  "Business License": { confidence: 93, classification: "Business Document - Operating License" },
  "Financial Statements": { confidence: 86, classification: "Financial Document - Business Financials" },
  "Other / Unclassified": { confidence: 45, classification: "Unclassified Document" }
};

```

**CONFIDENCE SCORE VISUAL:**

* **90-100%:** Green text + green progress ring/bar → "High Confidence"
* **70-89%:** Yellow/amber text + amber indicator → "Medium Confidence"
* **50-69%:** Orange text + orange indicator → "Low Confidence"
* **Below 50%:** Red text + red indicator → "Very Low Confidence — Requires Review"

**EXTRACTED FIELDS — SIMULATED DATA (CRITICAL SECTION):**
We display the applicant's form data as if the AI extracted it from the document, and show a "Matched" badge when the extracted value matches the form value.

```javascript
const getExtractedFields = (documentType, applicationData) => {
  switch (documentType) {
    case "Driver's License":
      return [
        { label: "Full Name", extractedValue: `${applicationData.firstName} ${applicationData.lastName}`, formValue: `${applicationData.firstName} ${applicationData.lastName}`, status: "matched" },
        { label: "Date of Birth", extractedValue: applicationData.dateOfBirth, formValue: applicationData.dateOfBirth, status: "matched" },
        { label: "Address", extractedValue: `${applicationData.addressLine1}, ${applicationData.city}, ${applicationData.state}`, formValue: `${applicationData.addressLine1}, ${applicationData.city}, ${applicationData.state}`, status: "matched" },
        { label: "License Number", extractedValue: "D" + Math.floor(1000000 + Math.random() * 9000000), formValue: null, status: "extracted" },
        { label: "Expiry Date", extractedValue: "09/20/2027", formValue: null, status: "valid" }
      ];
    // ... [Include all other cases as provided in the raw prompt]
    default:
      return [
        { label: "Document Type", extractedValue: "Unable to classify", formValue: null, status: "warning" },
        { label: "Text Extracted", extractedValue: "Partial text content detected", formValue: null, status: "warning" },
        { label: "Recommendation", extractedValue: "Manual review required", formValue: null, status: "warning" }
      ];
  }
};

```

**EXTRACTED FIELD STATUS BADGES:**

* `"matched"` → Green badge: "✓ Matched"
* `"extracted"` → Blue badge: "ℹ Extracted"
* `"valid"` → Green badge: "✓ Valid"
* `"mismatch"` → Red badge: "✗ Mismatch"
* `"warning"` → Yellow badge: "⚠ Review Needed"

**EXTRACTED FIELDS REVEAL ANIMATION:**
They should appear ONE BY ONE with a 300ms delay between each, using a fade-in + slide-down micro-animation.

```css
/* Use this CSS animation for each field row */
@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

.extracted-field-row {
  animation: fadeSlideIn 0.3s ease-out forwards;
  opacity: 0; /* start hidden */
}

/* Stagger each row with animation-delay */
.extracted-field-row:nth-child(1) { animation-delay: 0ms; }
.extracted-field-row:nth-child(2) { animation-delay: 300ms; }
.extracted-field-row:nth-child(3) { animation-delay: 600ms; }
.extracted-field-row:nth-child(4) { animation-delay: 900ms; }
.extracted-field-row:nth-child(5) { animation-delay: 1200ms; }
.extracted-field-row:nth-child(6) { animation-delay: 1500ms; }

```

---

### SECTION 3: PROCESSING SUMMARY PANEL

After ALL documents have been processed, show a summary panel at the bottom.

**Summary Panel Content:**

```text
┌─────────────────────────────────────────────────────────────────┐
│   PROCESSING SUMMARY                                            │
│  ────────────────────────────────────────────────────────────── │
│                                                                 │
│  Documents Processed:    3/3                                    │
│  Average Confidence:     91.3%          (calculated average)    │
│  Data Fields Extracted:  18             (total across all docs) │
│  Fields Matched:         12/18          (matched vs total)      │
│  Processing Time:        10.2 seconds   (simulated)             │
│                                                                 │
│  Overall Status:   All documents processed successfully         │
│                                                                 │
│  ┌─────────────────┐  ┌──────────────────────┐                  │
│  │ Proceed to      │  │ Flag for Manual      │                  │
│  │ Validation      │  │ Review               │                  │
│  └─────────────────┘  └──────────────────────┘                  │
└─────────────────────────────────────────────────────────────────┘

```

**SUMMARY CALCULATIONS:**
DO NOT hardcode the summary values. Calculate them from the actual document data.

```javascript
const calculateSummary = (processedDocuments) => {
  const totalDocs = processedDocuments.length;
  const processedDocs = processedDocuments.filter(d => d.progress === 100).length;
  
  const avgConfidence = (processedDocuments.reduce((sum, doc) => sum + doc.confidence, 0) / totalDocs).toFixed(1);
  const totalFields = processedDocuments.reduce((sum, doc) => sum + doc.extractedFields.length, 0);
  const matchedFields = processedDocuments.reduce((sum, doc) => sum + doc.extractedFields.filter(f => f.status === "matched").length, 0);
  const processingTime = (totalDocs * 2 + 1.5).toFixed(1); 
  
  return { totalDocs, processedDocs, avgConfidence, totalFields, matchedFields, processingTime };
};

```

**ACTION BUTTONS:**

* **"Proceed to Validation"** → Navigates to Screen 4 (primary action button, blue, filled).
* **"Flag for Manual Review"** → Sets status to "In Review" and navigates to the Human Review Queue (Screen 9) (secondary button, outlined, yellow/amber).

---

## HANDLING EDGE CASES

### Applications with No Documents

If submitted WITHOUT documents:

* Show pipeline stages, but Stage 2 (OCR) shows a yellow warning state.
* Message: *"No documents were uploaded with this application. Document processing cannot proceed."*
* Buttons: "Upload Documents Now" and "Skip to Manual Review".

### Mock/Existing Applications from Dashboard

For hardcoded mockData applications without real uploads, GENERATE FAKE DOCUMENT DATA:

```javascript
const generateMockDocuments = (application) => {
  const typeDocMap = {
    "Auto": [
      { fileName: "sarah_driver_license.pdf", size: "2.4 MB", type: "Driver's License" },
      { fileName: "vehicle_registration_2024.pdf", size: "1.1 MB", type: "Vehicle Registration" },
      { fileName: "prior_insurance_declaration.pdf", size: "890 KB", type: "Current Insurance Declaration" }
    ],
    // ... [Include Home, Life, Health, Commercial arrays as provided]
  };
  return typeDocMap[application.type] || typeDocMap["Auto"]; 
};

```

Generate fake applicant data to populate extracted fields:

```javascript
const mockApplicantData = {
  "APP-1042": { firstName: "Sarah", lastName: "Johnson", dateOfBirth: "01/15/1990", addressLine1: "123 Oak Street", city: "Portland", state: "OR", vehicleMake: "Toyota", vehicleModel: "Camry", vehicleYear: "2022", vinNumber: "1HGCM82633A004352", propertyType: "Single Family", yearBuilt: "2005", squareFootage: "2100" },
  // ... [Match with mockData.js]
};

```

---

## RESPONSIVE DESIGN & STYLING

* **Desktop:** Pipeline stages horizontal. Document cards in a 2-column grid.
* **Tablet:** Pipeline stages horizontal but smaller. Document cards stack to 1 column.
* **Mobile:** Pipeline stages VERTICAL. Document cards full width.
* **Document Cards:** White background, `rounded-lg`, `shadow-sm`, `border-l-4` with color based on status (`border-l-blue-500` for processing, green for completed, red for failed).
* **Progress Bars:** `bg-blue-500` with CSS transition, `h-2`, `rounded-full`.

**Pulsing Animation for Active Pipeline Stage:**

```css
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
  50% { box-shadow: 0 0 0 12px rgba(59, 130, 246, 0); }
}
.stage-active {
  animation: pulse 2s ease-in-out infinite;
}

```

---

## FILE STRUCTURE

```text
/src
  /components
    /DocumentIntake
      DocumentIntakePage.jsx          (main page wrapper)
      ProcessingPipeline.jsx          (the 5-stage horizontal pipeline)
      DocumentProcessingCard.jsx      (individual document card)
      ExtractedFieldsTable.jsx        (extracted fields with status badges)
      ProcessingSummary.jsx           (bottom summary panel)
  /utils
    documentExtractor.js              (getExtractedFields function)
    documentConfidence.js             (confidence map)
    mockDocumentGenerator.js          (generateMockDocuments for existing apps)

```

---

## WHAT NOT TO DO

* **DO NOT** use real OCR/NLP/AI — everything is simulated with timers and hardcoded data.
* **DO NOT** animate all document progress bars simultaneously — they must be SEQUENTIAL.
* **DO NOT** show extracted fields before the document's progress bar reaches 100%.
* **DO NOT** forget the cleanup function for timeouts in `useEffect`.
* **DO NOT** hardcode the processing summary values — calculate them from actual document data.
* **DO NOT** show the summary panel before all documents finish processing.
* **DO NOT** forget to handle mock/existing applications from the Dashboard.
* **DO NOT** make the pipeline stages clickable or interactive.
* **DO NOT** skip the staggered fade-in animation for extracted field rows.
* **DO NOT** forget the left colored border on document cards that changes based on processing status.