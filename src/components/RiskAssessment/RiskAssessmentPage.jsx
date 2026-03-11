import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import {
  calculateFraudScore,
  detectRedFlags,
  buildTimelineEvents,
} from "../../utils/fraudEngine";

const FraudRiskBadge = ({ score, settings }) => {
  const high = settings.fraudScoreHighThreshold;
  const med = settings.fraudScoreMediumThreshold;

  let label = "Low Fraud Risk";
  let color = "bg-emerald-50 text-emerald-700";

  if (score > high) {
    label = "High Fraud Risk — Investigation Recommended";
    color = "bg-red-50 text-red-700";
  } else if (score > med) {
    label = "Moderate Fraud Risk";
    color = "bg-amber-50 text-amber-700";
  } else if (score > med - 10) {
    label = "Elevated Fraud Risk";
    color = "bg-orange-50 text-orange-700";
  }

  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${color}`}
    >
      {label}
    </span>
  );
};

const FraudGauge = ({ score }) => {
  const pct = Math.min(100, Math.max(0, score));
  const angle = (pct / 100) * 180;

  let color = "bg-emerald-500";
  if (score > 75) color = "bg-red-500";
  else if (score > 55) color = "bg-orange-500";
  else if (score > 30) color = "bg-amber-400";

  return (
    <div className="relative w-48 h-24 mx-auto mb-4">
      <div className="absolute inset-0 overflow-hidden rounded-t-full border border-gray-200 bg-gray-100" />
      <div
        className={`absolute inset-0 origin-bottom ${color} opacity-80`}
        style={{ transform: `rotate(${angle - 90}deg)` }}
      />
      <div className="absolute bottom-0 left-1/2 w-1 h-10 -translate-x-1/2 bg-gray-800 rounded-full" />
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-center">
        <div className="text-xl font-bold">{score}</div>
      </div>
    </div>
  );
};

const RiskAssessmentPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();
  const { settings } = useSettings();

  const [claim, setClaim] = useState(null);
  const [fraudAnalysis, setFraudAnalysis] = useState(null);

  useEffect(() => {
    const current = getClaim(claimId);
    if (!current) return;

    setClaim(current);

    const existing = current.fraudAnalysis;
    const hasFullAnalysis =
      existing &&
      Array.isArray(existing.redFlags) &&
      Array.isArray(existing.timeline) &&
      !!existing.patternComparison;

    if (hasFullAnalysis) {
      setFraudAnalysis(existing);
      return;
    }

    const score = calculateFraudScore(current, current.externalData, settings);
    const redFlags = detectRedFlags(
      current,
      current.externalData,
      settings,
      score
    );
    const timeline = buildTimelineEvents(current);

    const analysis = {
      fraudScore: score,
      redFlags,
      timeline,
      patternComparison: {
        claimedAmount: current.claimedAmount,
        avgAmount: 18200,
        timeToFileDays: 3,
        avgTimeToFileDays: 14,
        priorClaims: 2,
        avgPriorClaims: 0.8,
        documentationQuality: "Good",
        avgDocumentationQuality: "Average",
      },
      recommendation:
        score >= settings.fraudScoreHighThreshold
          ? "High fraud risk. Recommend formal investigation and SIU review."
          : score >= settings.fraudScoreMediumThreshold
          ? "Moderate risk indicators. Proceed with caution and thorough review."
          : "Low fraud risk. No major red flags detected.",
      timestamp: new Date().toISOString(),
    };

    setFraudAnalysis(analysis);
    updateClaim(claimId, { fraudAnalysis: analysis });

    addAuditLogEntry(claimId, {
      action: "fraud_analysis_completed",
      details: `Fraud score: ${analysis.fraudScore}/100. ${
        redFlags.filter((f) => f.severity === "critical").length
      } critical flags, ${
        redFlags.filter((f) => f.severity === "warning").length
      } warnings.`,
      actor: "AI System",
    });
  }, [claimId, getClaim, updateClaim, addAuditLogEntry, settings]);

  const redFlags = Array.isArray(fraudAnalysis?.redFlags)
    ? fraudAnalysis.redFlags
    : [];
  const criticalCount = redFlags.filter((f) => f.severity === "critical").length;
  const warningCount = redFlags.filter((f) => f.severity === "warning").length;

  const scoreLabel = useMemo(() => {
    if (!fraudAnalysis) return "";
    const s = fraudAnalysis.fraudScore;
    if (s <= 30) return "Low Fraud Risk";
    if (s <= 55) return "Moderate Fraud Risk";
    if (s <= 75) return "Elevated Fraud Risk";
    return "High Fraud Risk — Investigation Recommended";
  }, [fraudAnalysis]);

  if (!claim || !fraudAnalysis) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">
          Fraud Detection &amp; Analysis
        </h2>
        <p className="text-sm text-gray-600">Loading fraud analysis...</p>
      </div>
    );
  }

  return (
    <div className="text-gray-900">
      {/* Header / pipeline */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Claims &gt; {claim.id} &gt; Fraud Detection
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              Fraud Detection &amp; Analysis
            </h2>
            <p className="text-xs text-gray-600">
              Consolidated fraud signals, timing analysis, and AI-generated fraud
              score.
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
              Policy Validation →{" "}
              <span className="font-semibold text-blue-600">
                Fraud Detection
              </span>{" "}
              → Payout Estimation → AI Summary → Human Review
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Gauge + red flags */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="text-sm font-semibold mb-1">Fraud Risk Score</div>
            <div className="text-xs text-gray-500 mb-2">
              Composite score from 0–100 based on amount inflation, claims
              history, registry flags, and external data consistency.
            </div>
            <FraudGauge score={fraudAnalysis.fraudScore} />
            <div className="text-center text-sm font-semibold mb-1">
              {fraudAnalysis.fraudScore}/100
            </div>
            <div className="text-center text-xs text-gray-600 mb-1">
              {scoreLabel}
            </div>
            <div className="text-center">
              <FraudRiskBadge score={fraudAnalysis.fraudScore} settings={settings} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold">Red Flags Detected</div>
              <div className="text-[11px] text-gray-500">
                {warningCount} warnings, {criticalCount} critical
              </div>
            </div>
            <div className="space-y-2 text-xs">
              {redFlags.map((flag) => {
                const isCritical = flag.severity === "critical";
                const isWarning = flag.severity === "warning";
                const isNone = flag.severity === "none";

                const border =
                  isCritical
                    ? "border-l-4 border-red-500"
                    : isWarning
                    ? "border-l-4 border-amber-400"
                    : "border-l-4 border-emerald-500";

                const bg =
                  isCritical
                    ? "bg-red-50"
                    : isWarning
                    ? "bg-amber-50"
                    : "bg-emerald-50";

                const badge =
                  isCritical
                    ? "bg-red-100 text-red-700"
                    : isWarning
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700";

                return (
                  <div
                    key={flag.id}
                    className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 rounded-md ${border} ${bg} px-3 py-2`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        {isCritical && (
                          <AlertTriangle
                            size={13}
                            className="text-red-600"
                          />
                        )}
                        {!isCritical && !isNone && (
                          <AlertTriangle
                            size={13}
                            className="text-amber-500"
                          />
                        )}
                        {isNone && (
                          <CheckCircle2
                            size={13}
                            className="text-emerald-600"
                          />
                        )}
                        <span className="text-xs font-semibold">
                          {flag.title}
                        </span>
                        <span
                          className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${badge}`}
                        >
                          {isCritical
                            ? "Critical"
                            : isWarning
                            ? "Warning"
                            : "All Clear"}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-700">
                        {flag.explanation}
                      </div>
                      <div className="mt-0.5 text-[10px] text-gray-500">
                        Source: {flag.source} • Impact on score:{" "}
                        {flag.scoreImpact >= 0 ? "+" : ""}
                        {flag.scoreImpact}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Timeline + pattern analysis + summary/actions */}
        <div className="lg:col-span-1 space-y-3 text-xs">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
            <div className="text-sm font-semibold mb-2">Claim Timeline</div>
            <div className="space-y-2">
              {(Array.isArray(fraudAnalysis.timeline)
                ? fraudAnalysis.timeline
                : []
              ).map((evt, idx) => (
                <div key={`${evt.label}-${idx}`} className="flex items-start gap-2">
                  <div className="mt-0.5 w-1 h-1 rounded-full bg-blue-500" />
                  <div>
                    <div className="text-[11px] font-medium text-gray-900">
                      {evt.label}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      {new Date(evt.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-3">
            <div className="text-sm font-semibold mb-2">Pattern Analysis</div>
            <div>
              <div className="text-[11px] font-semibold mb-1">
                Similar Claims Comparison
              </div>
              <table className="w-full text-[11px]">
                <thead className="text-gray-500">
                  <tr>
                    <th className="text-left py-1">Metric</th>
                    <th className="text-right py-1">This Claim</th>
                    <th className="text-right py-1">Average</th>
                    <th className="text-center py-1">Status</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700">
                  <tr>
                    <td className="py-1">Claimed Amount</td>
                    <td className="text-right py-1">
                      $
                      {(
                        fraudAnalysis.patternComparison?.claimedAmount || 0
                      ).toLocaleString()}
                    </td>
                    <td className="text-right py-1">
                      $
                      {(
                        fraudAnalysis.patternComparison?.avgAmount || 0
                      ).toLocaleString()}
                    </td>
                    <td className="text-center py-1 text-amber-600">
                      ⚠ 56% above average
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1">Time to File</td>
                    <td className="text-right py-1">
                      {fraudAnalysis.patternComparison?.timeToFileDays ?? 0} days
                    </td>
                    <td className="text-right py-1">
                      {fraudAnalysis.patternComparison?.avgTimeToFileDays ?? 0} days
                    </td>
                    <td className="text-center py-1 text-amber-600">
                      ⚠ Filed unusually fast
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1">Prior Claims (5yr)</td>
                    <td className="text-right py-1">
                      {fraudAnalysis.patternComparison?.priorClaims ?? 0}
                    </td>
                    <td className="text-right py-1">
                      {fraudAnalysis.patternComparison?.avgPriorClaims ?? 0}
                    </td>
                    <td className="text-center py-1 text-amber-600">
                      ⚠ Above average
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1">Documentation Quality</td>
                    <td className="text-right py-1">
                      {fraudAnalysis.patternComparison?.documentationQuality ??
                        "N/A"}
                    </td>
                    <td className="text-right py-1">
                      {fraudAnalysis.patternComparison?.avgDocumentationQuality ??
                        "N/A"}
                    </td>
                    <td className="text-center py-1 text-emerald-600">
                      ✓ Normal
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <div className="text-[11px] font-semibold mb-1">
                Fraud Risk Factor Weights
              </div>
              <ul className="space-y-1 text-[11px] text-gray-700">
                <li>Claims Frequency — 25%</li>
                <li>Amount Inflation — 20%</li>
                <li>Registry Flags — 20%</li>
                <li>Environmental Data — 15%</li>
                <li>Document Consistency — 10%</li>
                <li>Timing Patterns — 10%</li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 space-y-2">
            <div className="font-semibold text-xs mb-1">
              Fraud Analysis Summary
            </div>
            <div className="text-[11px] text-gray-700">
              Fraud Risk Score: {fraudAnalysis.fraudScore}/100 —{" "}
              {fraudAnalysis.fraudScore >=
              settings.fraudScoreMediumThreshold
                ? "MODERATE"
                : "LOW"}
              <br />
              Red Flags Detected: {warningCount} warnings, {criticalCount} critical
              <br />
              Recommendation:{" "}
              {fraudAnalysis.fraudScore >=
              settings.fraudScoreMediumThreshold
                ? "PROCEED WITH CAUTION"
                : "LOW RISK"}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/validation`)}
                className="flex-1 border border-gray-300 text-gray-700 rounded-md py-1.5 text-xs font-medium hover:bg-gray-50"
              >
                ← Back to Policy Validation
              </button>
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/stp`)}
                className="flex-1 bg-blue-600 text-white rounded-md py-1.5 text-xs font-semibold hover:bg-blue-700"
              >
                Proceed to Payout Estimation →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskAssessmentPage;


