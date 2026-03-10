
# Dashboard / Home Screen — Detailed Cursor Prompt

## PROJECT CONTEXT

We are building an AI-driven Insurance Underwriting Demo Application. This is the **MAIN DASHBOARD** screen — the first screen a user (underwriter/admin) sees after logging in. This is NOT a landing page or marketing page. It is an internal operational dashboard.

**CRITICAL:** For this demo, we are NOT using any real AI, RAG, or ML models. All data is mock/hardcoded or simulated using simple string matching and static JSON data.

---

## TECH STACK

* **React** (with functional components and hooks)
* **Tailwind CSS** for styling
* **React Router** for navigation
* **Recharts** or **Chart.js** for charts (pick one, stay consistent)
* **Lucide React** for icons
* **Global State Management:** React Context or Zustand for sharing application data across screens

---

## SCREEN PURPOSE

The Dashboard provides a bird's-eye view of the entire underwriting pipeline. It shows:

* Summary statistics (KPI cards)
* A list/table of recent applications
* Visual charts for trends
* Quick-action navigation to other screens

---

## DETAILED LAYOUT & COMPONENTS

### A. TOP NAVIGATION BAR

*(Persistent across all screens)*

* **Left side:** App logo/name → "UnderwriteAI" (or similar)
* **Right side:**
* Notification bell icon with a red badge count (hardcode to "3")
* User avatar (placeholder circle with initials "JD")
* Username displayed: "John Doe"
* Role displayed below name in smaller text: "Senior Underwriter"


* **Sidebar OR Top Nav links** (active/highlighted on this screen):
* Dashboard
* Applications
* Human Review Queue
* Policy Issuance
* Audit Log
* Feedback & Analytics
* Settings



### B. KPI SUMMARY CARDS

*(Row of cards at the top of the main content area)*

Display exactly 5 cards in a single horizontal row. Each card has an icon (Lucide), a label, a large number value, and a small percentage change indicator with an up/down arrow and color.

| Card Label | Icon | Value | Change |
| --- | --- | --- | --- |
| **Total Applications** | `FileText` | 1,247 | +12% ↑ (green) |
| **Pending Review** | `Clock` | 83 | +5% ↑ (red, because more pending is bad) |
| **Auto-Approved (STP)** | `CheckCircle` | 948 | +18% ↑ (green) |
| **Flagged for Human Review** | `AlertTriangle` | 156 | -8% ↓ (green, because fewer flags is good) |
| **Rejected** | `XCircle` | 60 | -3% ↓ (green) |

> **IMPORTANT LOGIC NOTE:** The percentage change colors are NOT simply "up = green, down = red". The color depends on whether the direction is GOOD or BAD for that specific metric. Total Applications UP = green. Pending Review UP = red. Flagged DOWN = green. **DO NOT** just make all "up" arrows green and all "down" arrows red.

### C. CHARTS SECTION

*(Below the KPI cards)*

Display 2 charts side by side in a row (50/50 split on desktop, stack on mobile).

**Chart 1: "Applications Over Time" (Line Chart)**

* **X-axis:** Last 7 days (show dates like "Mar 4", "Mar 5", ... "Mar 10")
* **Y-axis:** Number of applications
* **Lines (3 on the same chart):**
* *Blue line:* "Submitted" → values: `[45, 52, 38, 65, 70, 55, 62]`
* *Green line:* "Auto-Approved" → values: `[30, 40, 28, 50, 55, 42, 48]`
* *Orange line:* "Flagged" → values: `[10, 8, 7, 12, 11, 9, 10]`


* Include a legend at the top or bottom of the chart.
* Include a card/container wrapper with title "Applications Over Time" and a subtle border/shadow.

**Chart 2: "Risk Distribution" (Donut/Pie Chart)**

* **Segments:**
* *Low Risk:* 58% (Green - `#22C55E`)
* *Medium Risk:* 27% (Yellow/Amber - `#F59E0B`)
* *High Risk:* 12% (Orange - `#F97316`)
* *Critical:* 3% (Red - `#EF4444`)


* Show percentage labels on or next to each segment.
* Include a legend.
* Wrapper card with title "Risk Distribution".

### D. RECENT APPLICATIONS TABLE

*(Below the charts)*

A table showing the most recent 8 applications. This is a crucial component.

**Table Columns:**

| Column | Description |
| --- | --- |
| **Application ID** | Format: "APP-XXXX" (e.g., APP-1042) |
| **Applicant Name** | Full name string |
| **Insurance Type** | One of: "Auto", "Home", "Life", "Health", "Commercial" |
| **Submission Date** | Format: "Mar 10, 2026" |
| **Risk Score** | A number from 0-100 with a colored badge |
| **Status** | One of: "Pending", "In Review", "Auto-Approved", "Manually Approved", "Rejected" |
| **Action** | A "View" button that navigates to the application detail |

**RISK SCORE BADGE COLORING LOGIC (VERY IMPORTANT):**
The risk score number (0-100) must be displayed inside a small colored badge/pill.

* **0-30:** Green badge with green text → "Low Risk"
* **31-55:** Yellow/Amber badge with amber text → "Medium Risk"
* **56-75:** Orange badge with orange text → "High Risk"
* **76-100:** Red badge with red text → "Critical"

> **Rule:** Display BOTH the number AND the risk label. Example: a green badge showing **"25 - Low Risk"**. DO NOT just show the number, and DO NOT just show the label.

**STATUS BADGE COLORING LOGIC:**
Each status gets a distinct colored pill/badge using soft/light backgrounds (e.g., `bg-green-100 text-green-700`):

* **Pending:** Gray background, gray text
* **In Review:** Blue background, blue text
* **Auto-Approved:** Green background, green text
* **Manually Approved:** Teal/Cyan background, teal text
* **Rejected:** Red background, red text

**TABLE FEATURES:**

* Hoverable rows (subtle background change on hover).
* The "View" button in the Action column should be a small outlined button.
* Add a "View All Applications" link/button below the table that navigates to the full Applications list screen.
* The table should be responsive: on small screens, allow horizontal scroll.

### E. QUICK ACTIONS PANEL

*(Optional — right sidebar or below table)*

A small section with 3-4 quick action buttons styled as cards with an icon and label (arranged in a 2x2 grid or horizontal row):

* **"New Application"** → navigates to Application Submission screen
* **"Review Queue (3)"** → navigates to Human Review Queue screen
* **"View Audit Log"** → navigates to Audit Log screen
* **"Configure Rules"** → navigates to Settings screen

---

## RESPONSIVE DESIGN REQUIREMENTS

* **Desktop (1024px+):** Full layout as described above. Sidebar navigation visible.
* **Tablet (768px-1023px):** KPI cards wrap to 3+2 or 2+2+1 layout. Charts stack vertically. Sidebar collapses to hamburger menu.
* **Mobile (<768px):** KPI cards stack vertically (1 per row). Charts stack vertically and take full width. Table scrolls horizontally. Sidebar becomes a slide-out drawer.

---

## GLOBAL STYLING GUIDELINES

* **Background color:** Light gray (`#F9FAFB` or Tailwind's `gray-50`)
* **Cards/containers:** White background, subtle shadow (`shadow-sm`), rounded corners (`rounded-lg`), padding (`p-4` or `p-6`)
* **Primary accent color:** Blue (`#3B82F6` or Tailwind `blue-500`)
* **Font:** Use system font stack or Inter if available
* **Typography:** All numbers in KPI cards should use `font-semibold` or `font-bold` and be noticeably larger than labels (`text-2xl` or `text-3xl`)
* **Spacing:** Maintain consistent spacing between sections (use `gap-6` or `space-y-6`)

---

## DATA ARCHITECTURE NOTE

Create a separate file called `mockData.js` (or `mockData.ts` if using TypeScript) and put ALL hardcoded data there. Import this data into the Dashboard component. **DO NOT hardcode data directly inside JSX.**

```javascript
// mockData.js

export const kpiData = {
  totalApplications: { value: 1247, change: 12, direction: "up", isPositive: true },
  pendingReview: { value: 83, change: 5, direction: "up", isPositive: false },
  autoApproved: { value: 948, change: 18, direction: "up", isPositive: true },
  flaggedForReview: { value: 156, change: 8, direction: "down", isPositive: true },
  rejected: { value: 60, change: 3, direction: "down", isPositive: true }
};

export const applicationsTrendData = [
  { date: "Mar 4", submitted: 45, autoApproved: 30, flagged: 10 },
  { date: "Mar 5", submitted: 52, autoApproved: 40, flagged: 8 },
  // ... etc
];

export const riskDistributionData = [
  { name: "Low Risk", value: 58, color: "#22C55E" },
  { name: "Medium Risk", value: 27, color: "#F59E0B" },
  { name: "High Risk", value: 12, color: "#F97316" },
  { name: "Critical", value: 3, color: "#EF4444" }
];

export const recentApplications = [
  {
    "id": "APP-1042",
    "name": "Sarah Johnson",
    "type": "Home",
    "date": "Mar 10, 2026",
    "riskScore": 25,
    "status": "Auto-Approved"
  },
  {
    "id": "APP-1041",
    "name": "Michael Chen",
    "type": "Auto",
    "date": "Mar 10, 2026",
    "riskScore": 72,
    "status": "In Review"
  },
  {
    "id": "APP-1040",
    "name": "Emily Rodriguez",
    "type": "Life",
    "date": "Mar 9, 2026",
    "riskScore": 45,
    "status": "Pending"
  },
  {
    "id": "APP-1039",
    "name": "James Wilson",
    "type": "Commercial",
    "date": "Mar 9, 2026",
    "riskScore": 88,
    "status": "Rejected"
  },
  {
    "id": "APP-1038",
    "name": "Priya Patel",
    "type": "Health",
    "date": "Mar 9, 2026",
    "riskScore": 15,
    "status": "Auto-Approved"
  },
  {
    "id": "APP-1037",
    "name": "Robert Kim",
    "type": "Auto",
    "date": "Mar 8, 2026",
    "riskScore": 67,
    "status": "Manually Approved"
  },
  {
    "id": "APP-1036",
    "name": "Amanda Foster",
    "type": "Home",
    "date": "Mar 8, 2026",
    "riskScore": 52,
    "status": "In Review"
  },
  {
    "id": "APP-1035",
    "name": "David Thompson",
    "type": "Life",
    "date": "Mar 7, 2026",
    "riskScore": 91,
    "status": "Rejected"
  }
];

```

---

## WHAT NOT TO DO

* **DO NOT** use any API calls — everything is mock data.
* **DO NOT** add a login/authentication screen — assume user is already logged in.
* **DO NOT** make the KPI change colors simply based on up/down arrows — follow the `isPositive` logic explained above.
* **DO NOT** forget to make risk score badges show both the number AND the label text.
* **DO NOT** put mock data directly in components — always import from the `mockData` file.
* **DO NOT** skip the navigation bar/sidebar — it must be present and show navigation links to all other screens (even if those screens don't exist yet, the links should be there).
* **DO NOT** use any real AI/ML — this is a pure frontend demo with hardcoded data.
