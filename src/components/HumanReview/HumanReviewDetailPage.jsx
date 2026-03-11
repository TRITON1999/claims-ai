import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import { formatCurrency } from "../../utils/formatters";

const HumanReviewDetailPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();
  const { settings } = useSettings();

  const [claim, setClaim] = useState(null);
  const [decision, setDecision] = useState("Approve (Full Payout)");
  const [yourAmount, setYourAmount] = useState("");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [denialReason, setDenialReason] = useState("");
  const [conditions, setConditions] = useState({
    extraDocs: false,
    secondOpinion: false,
    custom: "",
  });
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const c = getClaim(claimId);
    if (!c) return;
    setClaim(c);
    const baseAmount =
      c.payoutEstimation?.recommendedPayout ||
      c.claimedAmount ||
      Number(c.incidentDetails?.claimedAmount || 0) ||
      0;
    setYourAmount(String(baseAmount));
  }, [claimId, getClaim]);

  if (!claim) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">Human Review &amp; Decision</h2>
        <p className="text-sm text-gray-600">Claim not found.</p>
      </div>
    );
  }

  const recommendedPayout =
    claim.payoutEstimation?.recommendedPayout ||
    claim.claimedAmount ||
    Number(claim.incidentDetails?.claimedAmount || 0) ||
    0;

  const handleAcceptAIRecommendation = () => {
    const aiRec = claim.aiSummary?.recommendation || "Needs Human Review";
    const aiAmount =
      claim.aiSummary?.recommendedPayout != null
        ? claim.aiSummary.recommendedPayout
        : recommendedPayout;

    if (aiRec === "Approve") {
      setDecision("Approve (Full Payout)");
      setDenialReason("");
      setConditions({ extraDocs: false, secondOpinion: false, custom: "" });
    } else if (aiRec.startsWith("Deny")) {
      setDecision("Deny Claim");
      // Pick a sensible default so the user can submit immediately.
      setDenialReason(
        claim.fraudAnalysis?.fraudScore >= settings.fraudScoreHighThreshold
          ? "Fraudulent Claim"
          : "Insufficient Documentation"
      );
      setConditions({ extraDocs: false, secondOpinion: false, custom: "" });
    } else {
      // "Needs Human Review"
      setDecision("Request More Information");
      setDenialReason("");
      setConditions({ extraDocs: true, secondOpinion: false, custom: "" });
    }

    setYourAmount(String(aiAmount));
    setAdjustmentReason("");
    setNotes((prev) => {
      const base = `Accepted AI recommendation: ${aiRec}.`;
      if (!prev) return base;
      if (prev.includes(base)) return prev;
      return `${base}\n${prev}`;
    });
  };

  const handleSubmit = () => {
    const numericAmount = Number(String(yourAmount).replace(/,/g, ""));
    if (Number.isNaN(numericAmount) || numericAmount < 0) {
      // Simple guard; in a real app we'd show inline validation
      alert("Please enter a valid payout amount.");
      return;
    }

    const differsFromAI = numericAmount !== recommendedPayout;
    if (differsFromAI && !adjustmentReason.trim()) {
      alert("Please provide a reason for adjusting the AI recommended amount.");
      return;
    }

    let newStatus = claim.status;
    if (decision === "Approve (Full Payout)") {
      newStatus = "Approved";
    } else if (decision === "Partial Approve (Adjusted Payout)") {
      newStatus = "Partially Approved";
    } else if (decision === "Deny Claim") {
      newStatus = "Denied";
      if (!denialReason) {
        alert("Please select a primary denial reason.");
        return;
      }
    } else if (decision === "Request More Information") {
      newStatus = "Awaiting Info";
    } else if (decision === "Escalate to Investigation") {
      newStatus = "Investigation";
    }

    const humanReview = {
      reviewer: "John Doe",
      decision,
      finalPayoutAmount: numericAmount,
      adjustmentReason: adjustmentReason || null,
      denialReason: denialReason || null,
      conditions,
      notes: notes || "",
      timestamp: new Date().toISOString(),
    };

    updateClaim(claimId, {
      status: newStatus,
      humanReview,
    });

    addAuditLogEntry(claimId, {
      action: "human_review_completed",
      details: `Decision: ${decision}. Final payout: ${formatCurrency(
        numericAmount
      )}.`,
      actor: "John Doe (Human Adjuster)",
    });

    if (newStatus === "Approved" || newStatus === "Partially Approved" || newStatus === "Denied") {
      navigate(`/claims/${claimId}/settlement`);
    } else {
      navigate("/review-queue");
    }
  };

  const fraudScore = claim.fraudAnalysis?.fraudScore ?? claim.riskScore ?? 0;

  return (
    <div className="text-gray-900">
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Review Queue &gt; {claim.id}
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              Human Review &amp; Decision
            </h2>
            <p className="text-xs text-gray-600">
              Full case context and AI findings. The final decision is always made
              by you, the human adjuster.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Left: case information */}
        <div className="lg:col-span-2 space-y-3 text-xs">
          {/* Claim & claimant summary */}
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold mb-2">
              Claim &amp; Claimant Summary
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <div>
                  Claim ID: <span className="font-medium">{claim.id}</span>
                </div>
                <div>
                  Claimant:{" "}
                  <span className="font-medium">
                    {claim.claimantInfo?.firstName}{" "}
                    {claim.claimantInfo?.lastName}
                  </span>
                </div>
                <div>
                  Claim Type:{" "}
                  <span className="font-medium">{claim.type}</span>
                </div>
                <div>
                  Status:{" "}
                  <span className="font-medium">{claim.status}</span>
                </div>
              </div>
              <div>
                <div>
                  Policy:{" "}
                  <span className="font-medium">
                    {claim.policyNumber || "N/A"}
                  </span>
                </div>
                <div>
                  Claimed Amount:{" "}
                  <span className="font-medium">
                    {formatCurrency(claim.claimedAmount)}
                  </span>
                </div>
                <div>
                  AI Recommended Payout:{" "}
                  <span className="font-medium">
                    {formatCurrency(recommendedPayout)}
                  </span>
                </div>
                <div>
                  Fraud Score:{" "}
                  <span className="font-medium">{fraudScore}/100</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendation */}
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 shadow-sm">
            <div className="text-sm font-semibold mb-1">
              AI Recommendation (for reference only)
            </div>
            <div className="text-xs text-gray-700">
              Recommendation:{" "}
              <span className="font-semibold">
                {claim.aiSummary?.recommendation || "Not generated"}
              </span>
              <br />
              Confidence:{" "}
              <span className="font-semibold">
                {claim.aiSummary
                  ? `${claim.aiSummary.confidence}/100`
                  : "N/A"}
              </span>
              <br />
              <span className="text-[11px] text-gray-500">
                You may accept this recommendation or override it. All overrides
                feed into the feedback loop.
              </span>
            </div>
          </div>

          {/* Payout breakdown */}
          {claim.payoutEstimation && (
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold mb-2">
                Payout Breakdown
              </div>
              <table className="w-full text-[11px]">
                <thead className="text-gray-500">
                  <tr>
                    <th className="text-left py-1">Step</th>
                    <th className="text-left py-1">Description</th>
                    <th className="text-right py-1">Adjustment</th>
                    <th className="text-right py-1">Total</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700">
                  {claim.payoutEstimation.steps.map((s) => (
                    <tr key={s.step} className="border-t border-gray-100">
                      <td className="py-1">{s.step}</td>
                      <td className="py-1">{s.description}</td>
                      <td className="py-1 text-right">
                        {s.adjustment === 0
                          ? "—"
                          : s.adjustment > 0
                          ? `+${formatCurrency(s.adjustment)}`
                          : `-${formatCurrency(Math.abs(s.adjustment))}`}
                      </td>
                      <td className="py-1 text-right">
                        {formatCurrency(s.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Simple fraud analysis panel */}
          {claim.fraudAnalysis && (
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="text-sm font-semibold mb-2">
                Fraud Analysis Highlights
              </div>
              <div className="text-xs text-gray-700">
                <span>
                  Fraud Score:{" "}
                  <span className="font-semibold">
                    {claim.fraudAnalysis.fraudScore}/100
                  </span>
                </span>
                <br />
                {(() => {
                  const redFlags = Array.isArray(claim.fraudAnalysis.redFlags)
                    ? claim.fraudAnalysis.redFlags
                    : [];
                  const warnings = redFlags.filter(
                    (f) => f.severity === "warning"
                  ).length;
                  const critical = redFlags.filter(
                    (f) => f.severity === "critical"
                  ).length;
                  return (
                    <>
                      Red Flags:{" "}
                      <span className="font-semibold">
                        {warnings} warnings, {critical} critical
                      </span>
                    </>
                  );
                })()}
                <br />
                Recommendation:{" "}
                {claim.fraudAnalysis.recommendation || "N/A"}
              </div>
            </div>
          )}
        </div>

        {/* Right: decision panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-lg border border-gray-200 bg-white p-4 shadow-sm text-xs">
            <div className="text-sm font-semibold mb-1">Adjuster Decision</div>
            <div className="text-[11px] text-gray-500 mb-2">
              Reviewer: John Doe • Case Time: 00:00 (demo)
            </div>

            {/* Decision */}
            <div className="mb-2">
              <div className="font-semibold mb-1">Decision</div>
              <div className="space-y-1">
                {[
                  "Approve (Full Payout)",
                  "Partial Approve (Adjusted Payout)",
                  "Deny Claim",
                  "Request More Information",
                  "Escalate to Investigation",
                ].map((opt) => (
                  <label key={opt} className="flex items-center gap-2">
                    <input
                      type="radio"
                      className="h-3 w-3"
                      checked={decision === opt}
                      onChange={() => setDecision(opt)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Payout amount */}
            <div className="mb-2">
              <div className="font-semibold mb-1">Payout Amount</div>
              <div className="text-[11px] text-gray-600 mb-1">
                AI Recommended: {formatCurrency(recommendedPayout)}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-gray-600">Your Amount:</span>
                <input
                  type="text"
                  className="w-24 rounded-md border border-gray-300 px-2 py-0.5 text-xs"
                  value={yourAmount}
                  onChange={(e) => setYourAmount(e.target.value)}
                />
              </div>
              <div className="mt-1 text-[11px] text-gray-600">
                If amount differs from AI, explain why:
              </div>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1 text-xs"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
              />
            </div>

            {/* Denial reason */}
            {decision === "Deny Claim" && (
              <div className="mb-2">
                <div className="font-semibold mb-1">Denial Reason</div>
                <select
                  className="w-full rounded-md border border-gray-300 px-2 py-1 text-xs"
                  value={denialReason}
                  onChange={(e) => setDenialReason(e.target.value)}
                >
                  <option value="">Select reason</option>
                  <option value="Coverage Exclusion">Coverage Exclusion</option>
                  <option value="Policy Lapsed">Policy Lapsed</option>
                  <option value="Fraudulent Claim">Fraudulent Claim</option>
                  <option value="Insufficient Documentation">
                    Insufficient Documentation
                  </option>
                </select>
              </div>
            )}

            {/* Conditions */}
            {decision === "Partial Approve (Adjusted Payout)" && (
              <div className="mb-2">
                <div className="font-semibold mb-1">Conditions</div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-3 w-3"
                    checked={conditions.extraDocs}
                    onChange={(e) =>
                      setConditions((prev) => ({
                        ...prev,
                        extraDocs: e.target.checked,
                      }))
                    }
                  />
                  <span>Additional documentation required before full release</span>
                </label>
                <label className="flex items-center gap-2 mt-1">
                  <input
                    type="checkbox"
                    className="h-3 w-3"
                    checked={conditions.secondOpinion}
                    onChange={(e) =>
                      setConditions((prev) => ({
                        ...prev,
                        secondOpinion: e.target.checked,
                      }))
                    }
                  />
                  <span>Second opinion on repair/medical estimate</span>
                </label>
                <div className="mt-1">
                  <span className="text-[11px] text-gray-600">
                    Custom condition:
                  </span>
                  <input
                    type="text"
                    className="mt-0.5 w-full rounded-md border border-gray-300 px-2 py-0.5 text-xs"
                    value={conditions.custom}
                    onChange={(e) =>
                      setConditions((prev) => ({
                        ...prev,
                        custom: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {/* Reviewer notes */}
            <div className="mb-2">
              <div className="font-semibold mb-1">Reviewer Notes</div>
              <textarea
                rows={3}
                className="w-full rounded-md border border-gray-300 px-2 py-1 text-xs"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="mt-2 w-full rounded-md bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
            >
              Submit Decision
            </button>

            <div className="mt-3 border-t border-gray-200 pt-2">
              <div className="text-[11px] font-semibold mb-1">Quick Actions</div>
              <button
                type="button"
                onClick={handleAcceptAIRecommendation}
                className="w-full rounded-md border border-blue-300 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
              >
                Accept AI Recommendation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HumanReviewDetailPage;


