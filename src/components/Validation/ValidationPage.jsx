import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useApplications } from "../../context/ApplicationContext";
import { runValidation } from "../../utils/validationEngine";
import { mockApplicationOverrides } from "../../data/mockValidationOverrides";
import ValidationScanBar, {
  VALIDATION_CATEGORIES,
} from "./ValidationScanBar";
import ValidationCategoryCard from "./ValidationCategoryCard";
import MissingInfoRequestPanel from "./MissingInfoRequestPanel";
import ValidationSummary from "./ValidationSummary";

const ValidationPage = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const {
    getApplication,
    updateApplication,
    addAuditLogEntry,
  } = useApplications();

  const [application, setApplication] = useState(null);
  const [validationResults, setValidationResults] = useState(null);
  const [scanStarted, setScanStarted] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [currentCheck, setCurrentCheck] = useState("");
  const [scanComplete, setScanComplete] = useState(false);
  const [revealedCategories, setRevealedCategories] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const app = getApplication(appId);
    if (!app) return;

    // Merge mock overrides before validation
    const overrides = mockApplicationOverrides[appId] || {};
    const mergedApp = { ...app, ...overrides };
    setApplication(mergedApp);

    if (app.validationResults) {
      // Revisit: use cached results and skip animation
      setValidationResults(app.validationResults);
      setScanProgress(100);
      setScanComplete(true);
      setRevealedCategories(VALIDATION_CATEGORIES.map((c) => c.id));
    } else {
      const results = runValidation(mergedApp);
      setValidationResults(results);

      updateApplication(appId, {
        validationResults: results,
        validationTimestamp: new Date().toISOString(),
        validationStatus: results.summary.overallStatus,
      });

      addAuditLogEntry(appId, {
        action: "validation_run",
        details: `First validation layer completed. Completeness: ${results.summary.completenessScore}%`,
        actor: "System / John Doe",
      });

      setScanStarted(true);
    }
  }, [appId, getApplication, updateApplication, addAuditLogEntry]);

  const isRevisit = useMemo(
    () => !!getApplication(appId)?.validationResults,
    [appId, getApplication]
  );

  const handleReRun = () => {
    if (!application) return;
    const results = runValidation(application);
    setValidationResults(results);
    setScanProgress(0);
    setScanComplete(false);
    setRevealedCategories([]);
    setScanStarted(true);

    updateApplication(appId, {
      validationResults: results,
      validationTimestamp: new Date().toISOString(),
      validationStatus: results.summary.overallStatus,
    });

    addAuditLogEntry(appId, {
      action: "validation_rerun",
      details: `Validation re-run. Completeness: ${results.summary.completenessScore}%`,
      actor: "System / John Doe",
    });
  };

  const handleSendInfoRequest = ({ email, customMessage, items }) => {
    const count = items.length;
    setToastMessage(
      `Information request sent to ${email} for ${count} item${count === 1 ? "" : "s"}.`
    );
    setTimeout(() => setToastMessage(""), 3500);

    updateApplication(appId, { status: "Awaiting Info" });
    addAuditLogEntry(appId, {
      action: "info_requested",
      details: `Requested additional information for: ${items
        .map((i) => i.fieldLabel)
        .join(", ")}`,
      actor: "System / John Doe",
    });
  };

  const handleSkipMissingInfo = () => {
    handleProceedToChecklist();
  };

  const handleBackToDocuments = () => {
    navigate(`/applications/${appId}/documents`);
  };

  const handleProceedToChecklist = () => {
    const score = validationResults?.summary?.completenessScore ?? 0;
    if (score < 50) {
      const confirmed = window.confirm(
        `Completeness score is very low (${score}%). Proceeding may result in application rejection. Continue anyway?`
      );
      if (!confirmed) return;
    }
    navigate(`/applications/${appId}/checklist`);
  };

  if (!application || !validationResults) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">First Validation Layer</h2>
        <p className="text-sm text-gray-600">
          Loading application data and validation results...
        </p>
      </div>
    );
  }

  const summary = validationResults.summary;

  return (
    <div className="text-gray-900">
      {/* Top: Application header / breadcrumb */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Applications &gt; {application.id} &gt; Validation
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              First Validation Layer
            </h2>
            <p className="text-xs text-gray-600">
              Automated completeness and consistency checks across the
              application and documents.
            </p>
          </div>
          <div className="flex flex-col items-end text-xs text-gray-600">
            <div>
              <span className="font-semibold text-gray-900 mr-1">
                {application.id}
              </span>
              • {application.name || application.personalInfo?.firstName} •{" "}
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                {application.type || application.insuranceDetails?.insuranceType}{" "}
                Application
              </span>
            </div>
            <div className="mt-1 text-[11px] text-gray-500">
              Document Intake →{" "}
              <span className="font-semibold text-blue-600">Validation</span> →
              Checklist → Risk Assessment → Decision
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

      {/* Section 2: Validation results by category */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2">
          {VALIDATION_CATEGORIES.map((cat) => (
            <ValidationCategoryCard
              key={cat.id}
              categoryId={cat.id}
              categoryResult={validationResults[cat.id]}
              isRevealed={revealedCategories.includes(cat.id) || scanComplete}
            />
          ))}
        </div>

        {/* Section 3: Missing information request panel */}
        <div className="lg:col-span-1">
          <MissingInfoRequestPanel
            application={application}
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
        onProceedToChecklist={handleProceedToChecklist}
      />
    </div>
  );
};

export default ValidationPage;


