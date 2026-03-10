
# Application Submission Portal — Detailed Cursor Prompt

## PROJECT CONTEXT

This is **Screen 2** of an AI-driven Insurance Underwriting Demo Application. This screen is where an applicant or an agent submits a new insurance application. It is a MULTI-STEP FORM (wizard/stepper) with document upload capability.

This screen is accessed by clicking "New Application" from the Dashboard quick actions or from the sidebar navigation under "Applications".

**CRITICAL:** For this demo, we are NOT using any real AI, backend, or database. All validation is done on the frontend using simple string matching, regex, and basic JavaScript logic. Form data should be stored in React state/context so other screens can access it.

---

## TECH STACK

*(Same as Dashboard)*

* **React** (functional components + hooks)
* **Tailwind CSS**
* **React Router**
* **Lucide React** for icons
* **Global state** (React Context or Zustand) — form submissions must be accessible from other screens (Dashboard table, Document Intake screen, etc.)

---

## SCREEN PURPOSE

This is a multi-step wizard form that collects:

1. Applicant personal information
2. Insurance-specific details (changes based on insurance type)
3. Document uploads
4. Review & Submit

---

## MULTI-STEP WIZARD ARCHITECTURE

### Stepper/Progress Bar at the Top

Display a horizontal stepper showing all 4 steps with:

* Step number (1, 2, 3, 4)
* Step label
* Visual states: Completed (green checkmark), Active/Current (blue filled circle), Upcoming (gray empty circle)
* A connecting line between steps that fills with color as you progress

**The 4 steps are:**

1. Personal Information
2. Insurance Details
3. Document Upload
4. Review & Submit

**STEPPER BEHAVIOR RULES:**

* User can click on a COMPLETED step to go back and edit it.
* User CANNOT click on a future/upcoming step to skip ahead.
* User can only proceed forward by clicking the "Next" button after passing validation.
* When navigating back to a completed step, all previously entered data must be PRESERVED (do NOT clear form data when going back).

---

## STEP 1: PERSONAL INFORMATION

| Field | Type | Required | Validation Rules |
| --- | --- | --- | --- |
| **First Name** | Text input | Yes | Min 2 chars, max 50 chars, letters and hyphens only. Trim whitespace. |
| **Last Name** | Text input | Yes | Same rules as First Name. |
| **Date of Birth** | Date picker | Yes | Must be a valid date. Applicant must be at least 18 years old. Not a future date. Calculate age from this and store in state (needed for Step 2). |
| **Gender** | Select dropdown | Yes | Options: "Male", "Female", "Non-Binary", "Prefer Not to Say". |
| **Email Address** | Text input | Yes | Must match standard email regex pattern. Error: "Please enter a valid email address". |
| **Phone Number** | Text input | Yes | Exactly 10 digits (US format). Accept only numbers. Auto-format display as `(XXX) XXX-XXXX`. Store raw 10-digit number. |
| **Address Line 1** | Text input | Yes | Min 5 chars, max 100 chars. |
| **Address Line 2** | Text input | No | Max 100 chars. |
| **City** | Text input | Yes | Min 2 chars, max 50 chars, letters and spaces only. |
| **State** | Select dropdown | Yes | Dropdown with all 50 US states (use abbreviations: AL, AK, ... WY). |
| **ZIP Code** | Text input | Yes | Exactly 5 digits. Numbers only. |
| **SSN (Last 4)** | Text input | Yes | Exactly 4 digits. Numbers only. Mask input (show dots/asterisks). Show a small lock icon next to label. |

### Validation Timing Rules (VERY IMPORTANT)

* **DO NOT** validate on every keystroke initially.
* **DO** validate on BLUR (when user clicks/tabs away from a field). Show the error for the previous field when the user moves to the next.
* **ALSO** validate ALL fields when user clicks the "Next" button.
* Error messages should appear directly below the corresponding field in red text (`text-red-500`, `text-sm`).
* Fields with errors should have a red border (`border-red-500`).
* Once a field has been validated and has an error, re-validate on every change (keystroke) to remove the error as soon as the user fixes it.

**IMPLEMENTATION DETAIL FOR TOUCHED STATE:**

```javascript
// You need a state object tracking which fields have been "touched" (blurred at least once)
const [touched, setTouched] = useState({});

// On blur:
const handleBlur = (fieldName) => {
  setTouched(prev => ({ ...prev, [fieldName]: true }));
  validateField(fieldName);
};

// In JSX, only show error if field is touched:
{touched.firstName && errors.firstName && (
  <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
)}

```

### Date of Birth — Age Calculation Logic

```javascript
// Calculate age from DOB — you need this for Step 2 conditional logic
const calculateAge = (dob) => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

```

### Phone Number Auto-Format Logic

```javascript
// As user types, format the display as (XXX) XXX-XXXX
// But store raw digits only
const formatPhoneNumber = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

```

---

## STEP 2: INSURANCE DETAILS

### Insurance Type Selection (CRITICAL)

First field is a SELECT dropdown: **Insurance Type** (Options: "Auto", "Home", "Life", "Health", "Commercial").
**WHEN THE USER SELECTS AN INSURANCE TYPE, THE REMAINING FIELDS MUST DYNAMICALLY CHANGE.** Conditionally render the correct field set based on this selection.

### Common Fields (Shown for ALL types)

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| **Coverage Amount ($)** | Number input | Yes | Min: $10,000, Max: $10,000,000. Format with commas. Store raw number. |
| **Policy Start Date** | Date picker | Yes | Must be today or future. Cannot be >90 days in the future. |
| **Payment Frequency** | Select | Yes | Options: "Monthly", "Quarterly", "Semi-Annual", "Annual". |
| **Previous Insurance** | Radio buttons | Yes | "Yes" / "No". If "Yes", show "Previous Insurer Name" text input (required, min 2 chars). |

### Conditional Fields by Insurance Type

#### IF Insurance Type = "Auto"

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| **Vehicle Make** | Text input | Yes | Min 2 chars |
| **Vehicle Model** | Text input | Yes | Min 1 char |
| **Vehicle Year** | Number input | Yes | Between 1990 and current year + 1 (2027) |
| **VIN Number** | Text input | Yes | Exactly 17 alphanumeric chars (no I, O, or Q). Convert to uppercase. |
| **Current Mileage** | Number input | Yes | Positive number, max 500,000 |
| **Driving Record** | Select | Yes | "Clean", "1-2 Minor", "3+ Minor", "Major (DUI)", "Suspended" |

> **VIN VALIDATION:**

```javascript
const validateVIN = (vin) => {
  // VIN must be exactly 17 characters. Only letters (except I, O, Q) and numbers.
  const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/;
  return vinRegex.test(vin.toUpperCase());
};

```

#### IF Insurance Type = "Home"

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| **Property Type** | Select | Yes | "Single Family", "Condo", "Townhouse", "Multi-Family", "Mobile Home" |
| **Year Built** | Number input | Yes | Between 1800 and current year (2026) |
| **Square Footage** | Number input | Yes | Between 200 and 50,000 |
| **Number of Stories** | Select | Yes | "1", "2", "3", "4+" |
| **Construction Type** | Select | Yes | "Wood Frame", "Masonry", "Steel Frame", "Concrete", "Mixed" |
| **Has Security System** | Radio | Yes | "Yes" / "No" |
| **Has Fire Alarm** | Radio | Yes | "Yes" / "No" |
| **Swimming Pool** | Radio | Yes | "Yes" / "No" |

#### IF Insurance Type = "Life"

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| **Beneficiary Name** | Text input | Yes | Min 2 chars, letters and spaces only |
| **Beneficiary Relationship** | Select | Yes | "Spouse", "Child", "Parent", "Sibling", "Other" |
| **Smoker Status** | Radio | Yes | "Yes" / "No" |
| **Annual Income ($)** | Number input | Yes | Positive, max $50,000,000 |
| **Existing Medical Conditions** | Multi-select | No | "Diabetes", "Heart Disease", "Cancer", "Hypertension", "Respiratory", "None" |
| **Policy Term (Years)** | Select | Yes | "10", "15", "20", "25", "30" |

> **LIFE INSURANCE AGE VALIDATION:** If age > 65, show a yellow warning banner at the top of this section: *"Applicant is over 65 years old. This application will require additional medical review."* This is a WARNING, not a blocking error.

#### IF Insurance Type = "Health"

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| **Plan Type** | Select | Yes | "Individual", "Family", "Group" |
| **Number of Dependents** | Number input | Yes (If Family/Group) | 1-20. Hide for "Individual". |
| **Pre-existing Conditions** | Multi-select | No | Same as Life insurance |
| **Primary Care Physician** | Text input | No | Min 2 chars if provided |
| **Preferred Hospital/Network** | Text input | No | Min 2 chars if provided |
| **Tobacco Use** | Radio | Yes | "Yes" / "No" |

#### IF Insurance Type = "Commercial"

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| **Business Name** | Text input | Yes | Min 2 chars, max 100 chars |
| **Business Type** | Select | Yes | "Sole Proprietorship", "Partnership", "LLC", "Corporation", "Non-Profit" |
| **Industry** | Select | Yes | "Technology", "Healthcare", "Manufacturing", "Retail", etc. |
| **Years in Operation** | Number input | Yes | 0-200 |
| **Number of Employees** | Number input | Yes | 1-100,000 |
| **Annual Revenue ($)** | Number input | Yes | Positive, max $10,000,000,000 |
| **Business Address Same as Personal** | Checkbox | No | If checked, auto-fill. If not, show full address fields. |

---

## STEP 3: DOCUMENT UPLOAD

### Upload Section Layout

Display a large drag-and-drop zone at the top with:

* Dashed border (`border-dashed border-2 border-gray-300`)
* Upload cloud icon (`Lucide: UploadCloud`) centered
* Text: "Drag and drop files here, or click to browse"
* Subtext: "Supported formats: PDF, JPG, PNG, JPEG. Max file size: 10MB per file."
* Entire zone is clickable and opens a file picker.

### Required Documents Checklist

Show a checklist BELOW the upload zone. Items turn green with a checkmark when uploaded.

| Insurance Type | Required Documents |
| --- | --- |
| **Auto** | Driver's License, Vehicle Registration, Current Insurance Declaration (if applicable) |
| **Home** | Property Deed, Home Inspection Report, Current Insurance Declaration (if applicable) |
| **Life** | Government-issued ID, Medical Records, Income Proof |
| **Health** | Government-issued ID, Medical Records, Employment Verification |
| **Commercial** | Business License, Financial Statements, Government-issued ID |

### Document Matching Logic (CRITICAL)

We will use simple file name string matching.

```javascript
const documentKeywordMap = {
  "Driver's License": ["driver", "license", "dl", "driving"],
  "Vehicle Registration": ["registration", "vehicle_reg", "vreg"],
  "Current Insurance Declaration": ["declaration", "insurance_dec", "current_insurance", "prior_insurance"],
  "Property Deed": ["deed", "property_deed", "title"],
  "Home Inspection Report": ["inspection", "home_inspection"],
  "Government-issued ID": ["id", "passport", "government_id", "gov_id", "national_id", "identity"],
  "Medical Records": ["medical", "health_record", "med_record", "doctor"],
  "Income Proof": ["income", "salary", "pay_stub", "paystub", "w2", "tax_return"],
  "Employment Verification": ["employment", "employer", "job_verification", "work_letter"],
  "Business License": ["business_license", "biz_license", "trade_license"],
  "Financial Statements": ["financial", "balance_sheet", "income_statement", "profit_loss", "p&l"]
};

// Matching function:
const matchDocumentType = (fileName) => {
  const lowerName = fileName.toLowerCase();
  for (const [docType, keywords] of Object.entries(documentKeywordMap)) {
    if (keywords.some(keyword => lowerName.includes(keyword))) {
      return docType;
    }
  }
  return "Other / Unclassified";
};

```

**Upload Flow:**

1. Check file type (PDF, JPG, PNG, JPEG). Show error if invalid.
2. Check file size (≤ 10MB). Show error if invalid.
3. Run `matchDocumentType()`. Mark corresponding checklist item as complete if it matches.

### Uploaded Files List

Below drag-drop zone, show:

* File icon
* File name (truncated)
* File size
* Matched document type tag/badge
* Delete button (removes file and unchecks checklist)

**Missing Documents:** User CAN proceed without all documents, but show a yellow warning modal on "Next": *"The following required documents are missing: [list]. You can still submit... Continue anyway?"*

---

## STEP 4: REVIEW & SUBMIT

Read-only summary of Steps 1-3. No editing, but provide "Edit" buttons linking back to respective steps.

### Layout

**Section 1: Personal Information** (2-column grid)

* **SSN MASKING:** Always display SSN as "****". NEVER show actual digits here.

**Section 2: Insurance Details**

* Display type prominently, then common fields, then type-specific.

**Section 3: Uploaded Documents**

* List of documents with matched types. Show missing documents in red/warning text.

### Submit Button Behavior

1. Generate random Application ID (`APP-XXXX`).
2. Create application object with all form data.
3. Set status to "Pending", date to today.
4. Generate random risk score (10-95).
5. Add to global state.
6. Show SUCCESS modal/screen (Green checkmark, Application ID, tracking message, "Go to Dashboard" button).

```javascript
// New application object structure:
const newApplication = {
  id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
  name: `${formData.firstName} ${formData.lastName}`,
  type: formData.insuranceType,
  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  riskScore: Math.floor(Math.random() * 86) + 10, // 10-95
  status: "Pending",
  personalInfo: { ...step1Data },
  insuranceDetails: { ...step2Data },
  documents: [...uploadedFiles]
};

```

---

## FORM STATE MANAGEMENT

Use a single state object for the entire form:

```javascript
const [formData, setFormData] = useState({
  // Step 1
  firstName: '',
  lastName: '',
  // ... all step 1 fields ...
  
  // Step 2
  insuranceType: '',
  coverageAmount: '',
  // ... all step 2 common and specific fields ...

  // Step 3
  uploadedDocuments: []
});

```

> **IMPORTANT:** When changing insurance type in Step 2, DO NOT clear fields of other types. Just render different fields.

---

## FILE STRUCTURE SUGGESTION

```text
/src
  /components
    /ApplicationForm
      ApplicationFormPage.jsx     (main wrapper with stepper)
      StepPersonalInfo.jsx        (Step 1)
      StepInsuranceDetails.jsx    (Step 2)
      StepDocumentUpload.jsx      (Step 3)
      StepReviewSubmit.jsx        (Step 4)
      FormStepper.jsx             (stepper/progress bar component)
      SuccessModal.jsx            (submission success overlay)
    /shared
      TextInput.jsx               (reusable input component)
      SelectInput.jsx             (reusable select component)
      RadioGroup.jsx              (reusable radio component)
      FileUploadZone.jsx          (drag-drop upload component)

```

---

## STYLING & RESPONSIVE DESIGN

* **Form container:** White card with shadow, max-width 900px, centered.
* **Field labels:** `text-sm font-medium text-gray-700`, above input.
* **Inputs:** Standard height (`h-10`), rounded border, `focus:ring-2 focus:ring-blue-500`.
* **Required indicator:** Red asterisk (*) next to label.
* **Desktop:** 2-column grid.
* **Tablet:** Narrower 2-column grid.
* **Mobile:** Single column stack.

---

## WHAT NOT TO DO

* **DO NOT** validate on every keystroke from the start.
* **DO NOT** show all insurance type fields at once.
* **DO NOT** allow skipping steps by clicking future stepper steps.
* **DO NOT** clear form data when navigating back.
* **DO NOT** show raw SSN digits on the review screen.
* **DO NOT** forget the file name → document type matching logic.
* **DO NOT** block submission when optional documents are missing.
* **DO NOT** hardcode the application ID.
* **DO NOT** forget to add the new application to the global state.
* **DO NOT** make the drag-drop zone non-functional.