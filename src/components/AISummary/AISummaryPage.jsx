import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bot, ChevronDown, ChevronUp } from "lucide-react";
import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import { formatCurrency } from "../../utils/formatters";

const CollapseSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-2 text-sm font-semibold text-gray-900"
      >
        <span>{title}</span>
        {open ? (
          <ChevronUp size={16} className="text-gray-500" />
        ) : (
          <ChevronDown size={16} className="text-gray-500" />
        )}
      </button>
      {open && <div className="border-t border-gray-100 px-4 py-3 text-xs text-gray-700">{children}</div>}
    </div>
  );
};

const AISummaryPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();
  const { settings } = useSettings();

  const [claim, setClaim] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    const current = getClaim(claimId);
    if (!current) return;
    setClaim(current);

    if (current.aiSummary) {
      setAiSummary(current.aiSummary);
      return;
    }

    const fraudScore =
      current.fraudAnalysis?.fraudScore ?? current.riskScore ?? 0;
    const claimedAmount =
      current.claimedAmount ||
      Number(current.incidentDetails?.claimedAmount || 0) ||
      0;
    const recommended = current.payoutEstimation?.recommendedPayout ?? claimedAmount;

    // Confidence derived directly from fraud score and keyword rules:
    // - Low fraud score (e.g. "valid" docs)  → high confidence
    // - High fraud score (e.g. "unwell" docs) → low confidence
    // - Otherwise → moderate confidence
    let confidence;
    if (fraudScore <= 30) {
      confidence = 90;
    } else if (fraudScore >= 70) {
      confidence = 30;
    } else {
      confidence = 60;
    }

    let recommendation = "Needs Human Review";
    if (confidence >= settings.highConfidenceThreshold && fraudScore <= settings.fraudScoreMediumThreshold) {
      recommendation = "Approve";
    } else if (confidence <= settings.lowConfidenceThreshold || fraudScore >= settings.fraudScoreHighThreshold) {
      recommendation = "Deny or Investigate";
    }

    const summary = {
      recommendation,
      confidence,
      fraudScore,
      claimedAmount,
      recommendedPayout: recommended,
      timestamp: new Date().toISOString(),
    };

    setAiSummary(summary);
    updateClaim(claimId, { aiSummary: summary });

    addAuditLogEntry(claimId, {
      action: "ai_summary_generated",
      details: `AI recommendation: ${recommendation} (confidence ${confidence}/100, fraud score ${fraudScore}/100).`,
      actor: "AI System",
    });
  }, [claimId, getClaim, updateClaim, addAuditLogEntry, settings]);

  const incidentDateStr = useMemo(() => {
    if (!claim?.incidentDetails?.incidentDate) return "";
    return new Date(claim.incidentDetails.incidentDate).toLocaleDateString();
  }, [claim]);

  const filedDateStr = useMemo(() => {
    if (!claim?.date) return "";
    return claim.date;
  }, [claim]);

  if (!claim || !aiSummary) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">
          AI Summary &amp; Recommendation
        </h2>
        <p className="text-sm text-gray-600">
          Aggregating results from all prior steps...
        </p>
      </div>
    );
  }

  const { recommendation, confidence, fraudScore, claimedAmount, recommendedPayout } =
    aiSummary;

  const fraudRiskLabel =
    fraudScore <= settings.fraudScoreMediumThreshold
      ? "LOW"
      : fraudScore <= settings.fraudScoreHighThreshold
      ? "MODERATE"
      : "HIGH";

  const recBadgeColor =
    recommendation === "Approve"
      ? "bg-emerald-100 text-emerald-700"
      : recommendation.startsWith("Deny")
      ? "bg-red-100 text-red-700"
      : "bg-amber-100 text-amber-700";

  const handleSendToQueue = () => {
    updateClaim(claimId, {
      status: "Under Review",
    });
    addAuditLogEntry(claimId, {
      action: "sent_to_review_queue",
      details: `Claim sent to human review queue with AI recommendation: ${recommendation} (confidence ${confidence}/100).`,
      actor: "AI System",
    });
    navigate("/review-queue");
  };

  const docs = claim.documents || [];
  const fraudRedFlags = Array.isArray(claim.fraudAnalysis?.redFlags)
    ? claim.fraudAnalysis.redFlags
    : [];

  return (
    <div className="text-gray-900">
      {/* Header / pipeline */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Claims &gt; {claim.id} &gt; AI Summary
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              AI Summary &amp; Recommendation
            </h2>
            <p className="text-xs text-gray-600">
              Consolidated view of policy validation, fraud analysis, and payout
              estimation before human review.
            </p>
          </div>
          <div className="flex flex-col items-end text-xs text-gray-600">
            <div>
              <span className="font-semibold text-gray-900 mr-1">
                {claim.id}
              </span>
              • {claim.name} •{" "}
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                {claim.type} Claim
              </span>
            </div>
            <div className="mt-1 text-[11px] text-gray-500">
              ... → Payout Estimation →{" "}
              <span className="font-semibold text-blue-600">AI Summary</span> → Human
              Review
            </div>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="text-xs font-semibold text-gray-500 mb-1">
          AI CASE SUMMARY — {claim.id}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-700 mb-3">
          <div>
            <div>
              Claimant:{" "}
              <span className="font-medium">
                {claim.claimantInfo?.firstName} {claim.claimantInfo?.lastName}
              </span>
            </div>
            <div>
              Claim Type: <span className="font-medium">{claim.type}</span>
            </div>
            <div>
              Filed: <span className="font-medium">{filedDateStr}</span>
            </div>
          </div>
          <div>
            <div>
              Policy:{" "}
              <span className="font-medium">{claim.policyNumber || "N/A"}</span>
            </div>
            <div>
              Incident:{" "}
              <span className="font-medium">
                {claim.incidentDetails?.incidentType ||
                  claim.incidentDetails?.claimType ||
                  "N/A"}
              </span>
            </div>
            <div>
              Incident Date:{" "}
              <span className="font-medium">{incidentDateStr || "N/A"}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3 text-xs">
          <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
            <div className="text-[11px] text-gray-500 mb-0.5">CLAIMED</div>
            <div className="text-lg font-bold">
              {formatCurrency(claimedAmount)}
            </div>
          </div>
          <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
            <div className="text-[11px] text-gray-500 mb-0.5">RECOMMENDED</div>
            <div className="text-lg font-bold text-green-600">
              {formatCurrency(recommendedPayout)}
            </div>
            {claimedAmount > 0 && (
              <div className="text-[11px] text-gray-600">
                ({((recommendedPayout / claimedAmount) * 100).toFixed(1)}%)
              </div>
            )}
          </div>
          <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
            <div className="text-[11px] text-gray-500 mb-0.5">FRAUD RISK</div>
            <div className="text-lg font-bold">{fraudScore}/100</div>
            <div className="text-[11px] text-gray-600">{fraudRiskLabel}</div>
          </div>
        </div>

        <div className="mt-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="font-semibold text-gray-900">
            AI RECOMMENDATION:{" "}
            <span className={`inline-flex px-1.5 py-0.5 rounded ${recBadgeColor}`}>
              {recommendation}
            </span>
          </div>
          <div className="text-[11px] text-gray-700">
            Confidence:{" "}
            <span className="font-semibold">
              {confidence}/100 —{" "}
              {confidence >= settings.highConfidenceThreshold
                ? "HIGH"
                : confidence <= settings.lowConfidenceThreshold
                ? "LOW"
                : "MEDIUM"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Left: pipeline summary + AI reasoning */}
        <div className="lg:col-span-2 space-y-3">
          {/* Pipeline summary collapsibles */}
          <CollapseSection title="Document Processing Summary">
            <p>
              {claim.documentProcessing
                ? "Documents processed and classified; key fields extracted for policy validation and fraud checks."
                : "Documents will be processed in the Document Intake step. For this demo, document classification is assumed complete."}
            </p>
          </CollapseSection>
          <CollapseSection title="Policy Validation Summary">
            {claim.validationResults?.summary ? (
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  Overall Status:{" "}
                  <span className="font-medium">
                    {claim.validationResults.summary.overallStatus}
                  </span>
                </li>
                <li>
                  Completeness Score:{" "}
                  <span className="font-medium">
                    {claim.validationResults.summary.completenessScore}%
                  </span>
                </li>
                <li>
                  Missing Items:{" "}
                  <span className="font-medium">
                    {claim.validationResults.summary.failed}
                  </span>
                </li>
              </ul>
            ) : (
              <p>
                Policy and claim validation results are not stored on this mock
                claim yet. Newly filed claims will populate this section after
                running validation.
              </p>
            )}
          </CollapseSection>
          <CollapseSection title="Fraud Analysis Summary">
            {claim.fraudAnalysis ? (
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  Fraud Score:{" "}
                  <span className="font-medium">
                    {claim.fraudAnalysis.fraudScore}/100
                  </span>
                </li>
                <li>
                  Red Flags:{" "}
                  <span className="font-medium">
                    {
                      fraudRedFlags.filter(
                        (f) => f.severity === "warning"
                      ).length
                    }{" "}
                    warnings,{" "}
                    {
                      fraudRedFlags.filter(
                        (f) => f.severity === "critical"
                      ).length
                    }{" "}
                    critical
                  </span>
                </li>
                <li>Recommendation: {claim.fraudAnalysis.recommendation}</li>
              </ul>
            ) : (
              <p>Fraud analysis not yet computed for this claim.</p>
            )}
          </CollapseSection>
          <CollapseSection title="Payout Breakdown Summary">
            {claim.payoutEstimation ? (
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  Claimed Amount:{" "}
                  <span className="font-medium">
                    {formatCurrency(claim.payoutEstimation.claimedAmount)}
                  </span>
                </li>
                <li>
                  AI Recommended Payout:{" "}
                  <span className="font-medium">
                    {formatCurrency(claim.payoutEstimation.recommendedPayout)}
                  </span>
                </li>
                <li>
                  Difference:{" "}
                  <span className="font-medium">
                    {formatCurrency(claim.payoutEstimation.difference)} (
                    {claim.payoutEstimation.differencePercentage.toFixed(1)}%)
                  </span>
                </li>
              </ul>
            ) : (
              <p>
                Payout estimation has not been run yet. Once complete, AI
                recommended payout and calculation steps appear here.
              </p>
            )}
          </CollapseSection>

          {/* AI Reasoning card */}
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 shadow-sm text-xs text-gray-800">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white">
                <Bot size={16} />
              </div>
              <div className="text-sm font-semibold">AI Analysis Notes</div>
            </div>
            <p className="mb-2">
              Based on a comprehensive review of this claim, policy, and external
              signals:
            </p>
            <ol className="list-decimal pl-4 space-y-1">
              <li>
                <span className="font-semibold">Policy:</span> Policy{" "}
                {claim.policyNumber} appears active and aligned with the reported
                incident type.
              </li>
              <li>
                <span className="font-semibold">Incident:</span> Narrative and
                incident details are consistent with the selected claim type.
              </li>
              <li>
                <span className="font-semibold">Documentation:</span>{" "}
                {docs.length} supporting document
                {docs.length === 1 ? "" : "s"} processed, including key evidence
                for coverage and amount verification.
              </li>
              <li>
                <span className="font-semibold">Cost Analysis:</span> Claimed
                amount ({formatCurrency(claimedAmount)}) compared to AI estimated
                fair value ({formatCurrency(recommendedPayout)}) results in{" "}
                {claimedAmount > 0
                  ? `${(
                      (claimedAmount - recommendedPayout) /
                      claimedAmount *
                      100
                    ).toFixed(1)}%`
                  : "a modest"}{" "}
                adjustment.
              </li>
              <li>
                <span className="font-semibold">Fraud Assessment:</span> Fraud
                risk scored at {fraudScore}/100 ({fraudRiskLabel} risk band) using
                configured thresholds.
              </li>
            </ol>
            <p className="mt-2 font-semibold">
              Recommendation: {recommendation} at{" "}
              {formatCurrency(recommendedPayout)} (confidence {confidence}/100).
            </p>
          </div>
        </div>

        {/* Right: documents + actions */}
        <div className="lg:col-span-1 space-y-3 text-xs">
          {/* Documents */}
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold mb-2">
              Attached Documents ({docs.length})
            </div>
            {docs.length === 0 ? (
              <p className="text-[11px] text-gray-600">
                No supporting documents are attached for this claim.
              </p>
            ) : (
              <div className="space-y-2">
                {docs.map((doc, idx) => (
                  <div
                    key={`${doc.fileName}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded border border-gray-100 bg-gray-50 px-2 py-1.5"
                  >
                    <div>
                      <div className="text-[11px] font-medium text-gray-900">
                        {doc.fileName}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        {doc.size} • {doc.type}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedDoc(doc)}
                      className="rounded-md border border-gray-300 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-[11px] text-gray-700 mb-2">
              This is the final AI step before human review. Review the summary, then
              send the claim into the prioritized review queue.
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/stp`)}
                className="flex-1 border border-gray-300 text-gray-700 rounded-md py-1.5 text-xs font-medium hover:bg-gray-50"
              >
                ← Back to Payout Estimation
              </button>
              <button
                type="button"
                onClick={handleSendToQueue}
                className="flex-1 bg-blue-600 text-white rounded-md py-1.5 text-xs font-semibold hover:bg-blue-700"
              >
                Send to Review Queue →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simple document modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-xl rounded-lg bg-white shadow-xl p-4 text-xs">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="text-sm font-semibold">
                  {selectedDoc.fileName}
                </div>
                <div className="text-[11px] text-gray-500">
                  {selectedDoc.size} • {selectedDoc.type}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="text-[11px] text-gray-500 hover:text-gray-800"
              >
                Close
              </button>
            </div>
            <div className="mt-2 rounded border border-gray-200 bg-gray-50 p-3 text-[11px] text-gray-600">
              This is a simulated document viewer. In a production system, this panel
              would display a PDF/image of the uploaded document alongside extracted
              key fields.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AISummaryPage;

