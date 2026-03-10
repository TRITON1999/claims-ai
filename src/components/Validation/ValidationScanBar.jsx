import { useEffect, useMemo } from "react";

const validationCategories = [
  {
    id: "personal",
    name: "Claimant Information",
    checks: [
      "First Name",
      "Last Name",
      "Date of Birth",
      "Email Address",
      "Phone Number",
      "Mailing Address",
      "SSN (Last 4)",
    ],
  },
  {
    id: "insurance",
    name: "Policy Verification",
    checks: [
      "Insurance Type",
      "Coverage Amount",
      "Policy Start Date",
      "Payment Frequency",
      "Type-Specific Fields",
    ],
  },
  {
    id: "documents",
    name: "Document Verification",
    checks: [
      "Required Documents Uploaded",
      "Document Classification Confidence",
      "Document Expiry Dates",
      "Document-Form Data Consistency",
    ],
  },
  {
    id: "crossReference",
    name: "Claim Consistency Checks",
    checks: [
      "Name Consistency Across Documents",
      "Address Consistency",
      "Date of Birth Consistency",
      "Insurance Type vs Document Match",
    ],
  },
  {
    id: "regulatory",
    name: "Regulatory & Compliance",
    checks: [
      "Minimum Age Requirement",
      "Coverage Limits Within Range",
      "Required Disclosures Present",
      "State-Specific Requirements",
    ],
  },
];

export const VALIDATION_CATEGORIES = validationCategories;

const ValidationScanBar = ({
  scanStarted,
  setScanStarted,
  scanProgress,
  setScanProgress,
  currentCategory,
  setCurrentCategory,
  currentCheck,
  setCurrentCheck,
  scanComplete,
  setScanComplete,
  revealedCategories,
  setRevealedCategories,
  isRevisit,
  onReRun,
}) => {
  const allChecks = useMemo(
    () =>
      validationCategories.flatMap((cat) =>
        cat.checks.map((check) => ({ category: cat.name, check }))
      ),
    []
  );

  useEffect(() => {
    if (!scanStarted) return;

    const timeouts = [];
    const CHECK_INTERVAL = 350;
    const totalChecks = allChecks.length;

    allChecks.forEach((item, index) => {
      timeouts.push(
        setTimeout(() => {
          const progress = Math.round(((index + 1) / totalChecks) * 100);
          setScanProgress(progress);
          setCurrentCategory(item.category);
          setCurrentCheck(item.check);

          const categoryObj = validationCategories.find(
            (c) => c.name === item.category
          );
          const isLastInCategory =
            item.check ===
            categoryObj.checks[categoryObj.checks.length - 1];
          if (isLastInCategory) {
            setRevealedCategories((prev) =>
              prev.includes(categoryObj.id) ? prev : [...prev, categoryObj.id]
            );
          }
        }, index * CHECK_INTERVAL)
      );
    });

    timeouts.push(
      setTimeout(() => {
        setScanComplete(true);
      }, totalChecks * CHECK_INTERVAL + 500)
    );

    return () => {
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, [
    scanStarted,
    allChecks,
    setScanProgress,
    setCurrentCategory,
    setCurrentCheck,
    setRevealedCategories,
    setScanComplete,
  ]);

  return (
    <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white rounded-xl shadow-md p-4 mb-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30 animate-shimmer pointer-events-none" />
      <div className="relative flex items-center justify-between mb-2">
        <div className="font-semibold tracking-wide text-sm">
          RUNNING VALIDATION SCAN...
        </div>
        <div className="text-xs font-mono">
          {scanComplete ? "Complete" : "In Progress"}
        </div>
      </div>
      <div className="relative h-3 bg-blue-400/40 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-blue-100 rounded-full transition-all duration-300"
          style={{ width: `${scanProgress}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs">
        <div className="flex-1 min-w-0 mr-3">
          <div className="text-blue-100 uppercase tracking-wide mb-1">
            Currently checking
          </div>
          <div className="font-mono text-sm scanning-cursor">
            {currentCategory && currentCheck
              ? `${currentCategory} — ${currentCheck}...`
              : "Waiting to start scan..."}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isRevisit && (
            <button
              type="button"
              onClick={onReRun}
              className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 transition-colors"
            >
              Re-run Validation
            </button>
          )}
          {!scanStarted && !isRevisit && (
            <button
              type="button"
              onClick={() => setScanStarted(true)}
              className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 transition-colors"
            >
              Run Validation
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ValidationScanBar;

