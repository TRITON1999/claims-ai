import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import { runValidation } from "../../utils/validationEngine";
import ValidationScanBar, {
  VALIDATION_CATEGORIES,
} from "./ValidationScanBar";
import ValidationCategoryCard from "./ValidationCategoryCard";
import MissingInfoRequestPanel from "./MissingInfoRequestPanel";
import ValidationSummary from "./ValidationSummary";

const ValidationPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();
  const { settings } = useSettings();

  const [claim, setClaim] = useState(null);
  const [validationResults, setValidationResults] = useState(null);
  const [scanStarted, setScanStarted] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [currentCheck, setCurrentCheck] = useState("");
  const [scanComplete, setScanComplete] = useState(false);
  const [revealedCategories, setRevealedCategories] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const currentClaim = getClaim(claimId);
    if (!currentClaim) return;

    setClaim(currentClaim);

    if (currentClaim.validationResults) {
      // Revisit: use cached results and skip animation
      setValidationResults(currentClaim.validationResults);
      setScanProgress(100);
      setScanComplete(true);
      setRevealedCategories(VALIDATION_CATEGORIES.map((c) => c.id));
    } else {
      const results = runValidation(currentClaim, settings);
      setValidationResults(results);

      updateClaim(claimId, {
        validationResults: results,
        validationTimestamp: new Date().toISOString(),
        validationStatus: results.summary.overallStatus,
      });

      addAuditLogEntry(claimId, {
        action: "validation_run",
        details: `Policy & claim validation completed. Completeness: ${results.summary.completenessScore}%`,
        actor: "System / John Doe",
      });

      setScanStarted(true);
    }
  }, [claimId, getClaim, updateClaim, addAuditLogEntry, settings]);

  const isRevisit = useMemo(
    () => !!getClaim(claimId)?.validationResults,
    [claimId, getClaim]
  );

  const handleReRun = () => {
    if (!claim) return;
    const results = runValidation(claim, settings);
    setValidationResults(results);
    setScanProgress(0);
    setScanComplete(false);
    setRevealedCategories([]);
    setScanStarted(true);

    updateClaim(claimId, {
      validationResults: results,
      validationTimestamp: new Date().toISOString(),
      validationStatus: results.summary.overallStatus,
    });

    addAuditLogEntry(claimId, {
      action: "validation_rerun",
      details: `Policy & claim validation re-run. Completeness: ${results.summary.completenessScore}%`,
      actor: "System / John Doe",
    });
  };

  const handleSendInfoRequest = ({ email, customMessage, items }) => {
    const count = items.length;
    setToastMessage(
      `Information request sent to ${email} for ${count} item${count === 1 ? "" : "s"}.`
    );
    setTimeout(() => setToastMessage(""), 3500);

    updateClaim(claimId, { status: "Awaiting Info" });
    addAuditLogEntry(claimId, {
      action: "info_requested",
      details: `Requested additional information for: ${items
        .map((i) => i.fieldLabel)
        .join(", ")}`,
      actor: "System / John Doe",
    });
  };

  const handleSkipMissingInfo = () => {
    handleProceedToFraudDetection();
  };

  const handleBackToDocuments = () => {
    navigate(`/claims/${claimId}/documents`);
  };

  const handleProceedToFraudDetection = () => {
    const score = validationResults?.summary?.completenessScore ?? 0;
    if (score < 50) {
      const confirmed = window.confirm(
        `Completeness score is very low (${score}%). Proceeding may result in application rejection. Continue anyway?`
      );
      if (!confirmed) return;
    }
    navigate(`/claims/${claimId}/risk-assessment`);
  };

  if (!claim || !validationResults) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">
          Policy &amp; Claim Validation
        </h2>
        <p className="text-sm text-gray-600">
          Loading application data and validation results...
        </p>
      </div>
    );
  }

  const summary = validationResults.summary;
  // Treat "scanning" as any time the scan is not yet marked complete.
  const isScanning = !scanComplete;

  return (
    <div className="text-gray-900">
      {/* Top: Application header / breadcrumb */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Claims &gt; {claim.id} &gt; Policy &amp; Claim
              Validation
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              Policy &amp; Claim Validation
            </h2>
            <p className="text-xs text-gray-600">
              Automated policy-level and claim-level checks across the claim,
              documents, and coverage rules.
            </p>
          </div>
          <div className="flex flex-col items-end text-xs text-gray-600">
            <div>
              <span className="font-semibold text-gray-900 mr-1">
                {claim.id}
              </span>
              • {claim.name || claim.claimantInfo?.firstName} •{" "}
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                {claim.type} Claim
              </span>
            </div>
            <div className="mt-1 text-[11px] text-gray-500">
              Document Intake →{" "}
              <span className="font-semibold text-blue-600">
                Policy &amp; Claim Validation
              </span>{" "}
              → Fraud Detection → Payout &amp; Decision
            </div>
          </div>
        </div>
        {summary && summary.failed > 0 && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-2 py-1">
            <AlertCircle size={14} />
            <span>
              {summary.failed} missing and {summary.mismatches} mismatching
              items detected. Consider requesting additional information.
            </span>
          </div>
        )}
      </div>

      {/* Section 1: Scan animation */}
      <ValidationScanBar
        scanStarted={scanStarted}
        setScanStarted={setScanStarted}
        scanProgress={scanProgress}
        setScanProgress={setScanProgress}
        currentCategory={currentCategory}
        setCurrentCategory={setCurrentCategory}
        currentCheck={currentCheck}
        setCurrentCheck={setCurrentCheck}
        scanComplete={scanComplete}
        setScanComplete={setScanComplete}
        revealedCategories={revealedCategories}
        setRevealedCategories={setRevealedCategories}
        isRevisit={isRevisit}
        onReRun={handleReRun}
      />

      {/* Section 2–4: Only show once the scan has completed */}
      {!isScanning && (
        <>
          {/* Section 2: Validation results by category */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
            <div className="lg:col-span-2">
              {VALIDATION_CATEGORIES.map((cat) => (
                <ValidationCategoryCard
                  key={cat.id}
                  categoryId={cat.id}
                  categoryResult={validationResults[cat.id]}
                  isRevealed={
                    revealedCategories.includes(cat.id) || scanComplete
                  }
                />
              ))}
            </div>

            {/* Section 3: Missing information request panel */}
            <div className="lg:col-span-1">
              <MissingInfoRequestPanel
                application={claim}
                validationResults={validationResults}
                onSendRequest={handleSendInfoRequest}
                onSkip={handleSkipMissingInfo}
                toastMessage={toastMessage}
              />
            </div>
          </div>

          {/* Section 4: Summary & actions */}
          <ValidationSummary
            summary={summary}
            onBackToDocuments={handleBackToDocuments}
            onProceedToFraudDetection={handleProceedToFraudDetection}
          />
        </>
      )}
    </div>
  );
};

export default ValidationPage;


