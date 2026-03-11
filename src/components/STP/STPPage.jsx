import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import { calculatePayout } from "../../utils/payoutCalculator";
import { formatCurrency } from "../../utils/formatters";

const STPPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();
  const { settings } = useSettings();

  const [claim, setClaim] = useState(null);
  const [payout, setPayout] = useState(null);

  useEffect(() => {
    const c = getClaim(claimId);
    if (!c) return;

    setClaim(c);

    if (c.payoutEstimation) {
      setPayout(c.payoutEstimation);
      return;
    }

    const estimation = calculatePayout(c, c.externalData, settings);
    setPayout(estimation);

    updateClaim(claimId, { payoutEstimation: estimation });

    addAuditLogEntry(claimId, {
      action: "payout_estimation_completed",
      details: `Claimed: ${formatCurrency(
        estimation.claimedAmount
      )} → Recommended: ${formatCurrency(
        estimation.recommendedPayout
      )} (${(100 + estimation.differencePercentage).toFixed(1)}%).`,
      actor: "AI System",
    });
  }, [claimId, getClaim, updateClaim, addAuditLogEntry, settings]);

  if (!claim || !payout) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">Payout Estimation</h2>
        <p className="text-sm text-gray-600">
          Calculating payout recommendation...
        </p>
      </div>
    );
  }

  const reductionPct = -payout.differencePercentage;

  return (
    <div className="text-gray-900">
      {/* Header / pipeline */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Claims &gt; {claim.id} &gt; Payout Estimation
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              Payout Estimation &amp; Breakdown
            </h2>
            <p className="text-xs text-gray-600">
              Step-by-step calculation from coverage and fair value to AI
              recommended payout.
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
              Fraud Detection →{" "}
              <span className="font-semibold text-blue-600">
                Payout Estimation
              </span>{" "}
              → AI Summary → Human Review
            </div>
          </div>
        </div>
      </div>

      {/* Summary card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="text-center">
            <div className="text-[11px] text-gray-500 mb-1">
              CLAIMED AMOUNT
            </div>
            <div className="text-xl font-bold">
              {formatCurrency(payout.claimedAmount)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[11px] text-gray-500 mb-1">
              AI RECOMMENDED PAYOUT
            </div>
            <div className="text-xl font-bold text-green-600">
              {formatCurrency(payout.recommendedPayout)}
            </div>
          </div>
          <div className="text-center text-xs text-gray-700">
            Difference:{" "}
            <span className="font-semibold">
              {formatCurrency(payout.difference)} (
              {reductionPct.toFixed(1)}% reduction)
            </span>
            <div className="mt-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500"
                style={{
                  width: `${
                    payout.claimedAmount > 0
                      ? Math.min(
                          100,
                          (payout.recommendedPayout / payout.claimedAmount) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown + itemized + comparable */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start text-xs">
        {/* Waterfall-style steps */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-100 p-4">
          <div className="text-sm font-semibold mb-2">
            Payout Calculation Breakdown
          </div>
          <div className="space-y-1 mb-3">
            {payout.steps.map((step) => {
              const width =
                payout.claimedAmount > 0
                  ? (step.total / payout.claimedAmount) * 100
                  : 0;
              return (
                <div key={step.step}>
                  <div className="flex justify-between text-[11px] text-gray-600 mb-0.5">
                    <span>
                      {step.total ? formatCurrency(step.total) : "$0"}
                    </span>
                    <span>{step.description}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
                    <div
                      className="h-full bg-blue-500"
                      style={{ width: `${Math.min(100, width)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <table className="w-full text-[11px]">
            <thead className="text-gray-500">
              <tr>
                <th className="text-left py-1 w-10">Step</th>
                <th className="text-left py-1">Description</th>
                <th className="text-right py-1">Adjustment</th>
                <th className="text-right py-1">Running Total</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {payout.steps.map((step) => (
                <tr key={step.step}>
                  <td className="py-1">{step.step}</td>
                  <td className="py-1">{step.description}</td>
                  <td className="py-1 text-right">
                    {step.adjustment === 0
                      ? "—"
                      : step.adjustment > 0
                      ? `+${formatCurrency(step.adjustment)}`
                      : `-${formatCurrency(Math.abs(step.adjustment))}`}
                  </td>
                  <td className="py-1 text-right">
                    {formatCurrency(step.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right column */}
        <div className="lg:col-span-1 space-y-3">
          {/* Itemized breakdown */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="text-sm font-semibold mb-2">Itemized Breakdown</div>
            <table className="w-full text-[11px]">
              <thead className="text-gray-500">
                <tr>
                  <th className="text-left py-1">Line Item</th>
                  <th className="text-right py-1">Claimed</th>
                  <th className="text-right py-1">AI Approved</th>
                  <th className="text-center py-1">Status</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {payout.lineItems.map((li) => (
                  <tr key={li.label}>
                    <td className="py-1">{li.label}</td>
                    <td className="py-1 text-right">
                      {formatCurrency(li.claimed)}
                    </td>
                    <td className="py-1 text-right">
                      {formatCurrency(li.approved)}
                    </td>
                    <td className="py-1 text-center">
                      {li.status === "Approved" ? "✓" : "⚠"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Comparable claims */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="text-sm font-semibold mb-2">
              Comparable Claims Reference
            </div>
            <table className="w-full text-[11px] mb-1">
              <thead className="text-gray-500">
                <tr>
                  <th className="text-left py-1">Claim</th>
                  <th className="text-right py-1">Claimed</th>
                  <th className="text-right py-1">Paid</th>
                  <th className="text-right py-1">Ratio</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {payout.comparableClaims.map((c) => (
                  <tr key={c.id}>
                    <td className="py-1">{c.id}</td>
                    <td className="py-1 text-right">
                      {formatCurrency(c.claimed)}
                    </td>
                    <td className="py-1 text-right">
                      {formatCurrency(c.paid)}
                    </td>
                    <td className="py-1 text-right">
                      {c.payoutRatio.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-[11px] text-gray-500">
              Average payout ratio for similar claims: 80.3%
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="text-[11px] text-gray-700 mb-2">
              Payout Estimation Complete
              <br />
              Claimed: {formatCurrency(payout.claimedAmount)} → Recommended:{" "}
              {formatCurrency(payout.recommendedPayout)} (
              {(100 + payout.differencePercentage).toFixed(1)}%)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/risk-assessment`)}
                className="flex-1 border border-gray-300 text-gray-700 rounded-md py-1.5 text-xs font-medium hover:bg-gray-50"
              >
                ← Back to Fraud Detection
              </button>
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/ai-summary`)}
                className="flex-1 bg-blue-600 text-white rounded-md py-1.5 text-xs font-semibold hover:bg-blue-700"
              >
                Proceed to AI Summary →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default STPPage;


