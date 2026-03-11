import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useClaims } from "../../context/ClaimsContext";
import { formatCurrency } from "../../utils/formatters";

const SettlementPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, addAuditLogEntry } = useClaims();

  const [claim, setClaim] = useState(null);
  const [generating, setGenerating] = useState(true);

  useEffect(() => {
    const c = getClaim(claimId);
    if (!c) return;
    setClaim(c);
    setGenerating(true);

    const timer = setTimeout(() => {
      setGenerating(false);
      addAuditLogEntry(claimId, {
        action: "settlement_issued",
        details: `Settlement document generated for decision: ${c.humanReview?.decision || "N/A"}.`,
        actor: "System / John Doe",
      });
    }, 1800);

    return () => clearTimeout(timer);
  }, [claimId, getClaim, addAuditLogEntry]);

  if (!claim) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">Settlement / Denial</h2>
        <p className="text-sm text-gray-600">Claim not found.</p>
      </div>
    );
  }

  const hr = claim.humanReview || {};
  const decision = hr.decision || "Approve";
  const approvedAmount = hr.finalPayoutAmount ?? claim.payoutEstimation?.recommendedPayout ?? claim.claimedAmount;

  const isDenied = decision === "Deny Claim";
  const isInvestigation = decision === "Escalate to Investigation";

  return (
    <div className="text-gray-900">
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Claims &gt; {claim.id} &gt; Settlement / Issuance
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              Settlement / Denial Issuance
            </h2>
            <p className="text-xs text-gray-600">
              Generate the final settlement letter, denial notice, or investigation
              referral based on the human decision.
            </p>
          </div>
        </div>
      </div>

      {/* Issuance animation */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex items-center justify-between">
        <div className="text-sm font-semibold text-gray-900">
          {generating
            ? "Generating document..."
            : isDenied
            ? "Denial notice generated."
            : isInvestigation
            ? "Investigation referral generated."
            : "Settlement letter generated."}
        </div>
        {generating && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Loader2 size={18} className="animate-spin" />
            <span>Simulating issuance pipeline</span>
          </div>
        )}
        {!generating && (
          <div className="text-sm font-medium text-emerald-600">✓ Complete</div>
        )}
      </div>

      {/* Generated document */}
      <div className="mb-4 rounded-lg border border-gray-300 bg-white p-4 shadow-sm font-mono text-xs whitespace-pre-wrap">
        {isDenied ? (
          <>
            {"╔══════════════════════════════════════════════════════════════╗\n"}
            {"║                    DENIAL NOTICE                             ║\n"}
            {"║                    ═════════════                             ║\n"}
            {"║                                                              ║\n"}
            {`║  Claim Number:      ${claim.id.padEnd(40)}║\n`}
            {`║  Decision:          DENIED                                   ║\n`}
            {"║                                                              ║\n"}
            {"║  ── REASON FOR DENIAL ─────────────────────────────────────  ║\n"}
            {`║  Primary Reason:    ${(
              hr.denialReason || "Not specified"
            ).padEnd(43)}║\n`}
            {`║  Details:           ${(hr.notes || "See claim file for details.").slice(
              0,
              54
            ).padEnd(54)}║\n`}
            {"╚══════════════════════════════════════════════════════════════╝"}
          </>
        ) : isInvestigation ? (
          <>
            {"╔══════════════════════════════════════════════════════════════╗\n"}
            {"║                  INVESTIGATION REFERRAL                      ║\n"}
            {"║                  ═════════════════════                      ║\n"}
            {"║                                                              ║\n"}
            {`║  Claim Number:      ${claim.id.padEnd(40)}║\n`}
            {"║  Decision:          REFERRED TO INVESTIGATION               ║\n"}
            {"║                                                              ║\n"}
            {"║  ── REFERRAL DETAILS ──────────────────────────────────────  ║\n"}
            {`║  Summary:           ${(hr.notes || "Additional review required.").slice(
              0,
              54
            ).padEnd(54)}║\n`}
            {"╚══════════════════════════════════════════════════════════════╝"}
          </>
        ) : (
          <>
            {"╔══════════════════════════════════════════════════════════════╗\n"}
            {"║                    SETTLEMENT LETTER                         ║\n"}
            {"║                    ════════════════                          ║\n"}
            {"║                                                              ║\n"}
            {`║  Claim Number:      ${claim.id.padEnd(40)}║\n`}
            {`║  Settlement Date:   ${new Date()
              .toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })
              .padEnd(40)}║\n`}
            {"║                                                              ║\n"}
            {"║  ── SETTLEMENT DETAILS ────────────────────────────────────  ║\n"}
            {`║  Claimed Amount:    ${formatCurrency(claim.claimedAmount).padEnd(
              26
            )}║\n`}
            {`║  Approved Amount:   ${formatCurrency(approvedAmount).padEnd(
              26
            )}║\n`}
            {`║  Net Payment:       ${formatCurrency(approvedAmount).padEnd(
              26
            )}║\n`}
            {"╚══════════════════════════════════════════════════════════════╝"}
          </>
        )}
      </div>

      {/* Actions */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
        >
          Download Letter
        </button>
        <button
          type="button"
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
        >
          Print
        </button>
        <button
          type="button"
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50"
        >
          Email to Claimant
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-md bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default SettlementPage;

