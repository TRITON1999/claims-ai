import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle2,
  AlertTriangle,
  Cloud,
  CloudLightning,
  Shield,
  ShieldAlert,
  Car,
  Home,
  Hammer,
  FileWarning,
  FileText,
  Building2,
  Gavel,
  DollarSign,
  Hospital,
  Pill,
  Fingerprint,
  FileCheck,
  Scale,
  Loader2,
} from "lucide-react";
import { useClaims } from "../../context/ClaimsContext";
import { dataSourcesByClaimType, shouldSourceFail } from "../../data/externalDataSources";
import { getMockDataForSource } from "../../data/externalDataMocks";
import { formatCurrency } from "../../utils/formatters";

const iconMap = {
  Cloud,
  CloudLightning,
  Shield,
  ShieldAlert,
  Car,
  Home,
  Hammer,
  FileWarning,
  FileText,
  Building2,
  Gavel,
  DollarSign,
  Hospital,
  Pill,
  Fingerprint,
  FileCheck,
  Scale,
};

const STATUS_STYLES = {
  idle: { label: "Idle", color: "text-gray-400", dot: "bg-gray-300" },
  connecting: { label: "Connecting...", color: "text-blue-500", dot: "bg-blue-400" },
  requesting: { label: "Requesting...", color: "text-blue-600", dot: "bg-blue-500" },
  receiving: { label: "Receiving...", color: "text-indigo-600", dot: "bg-indigo-500" },
  success: { label: "Success", color: "text-emerald-600", dot: "bg-emerald-500" },
  failed: { label: "Failed", color: "text-red-600", dot: "bg-red-500" },
};

const ExternalDataPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();

  const [claim, setClaim] = useState(null);
  const [sourceStates, setSourceStates] = useState({});
  const [startedAt, setStartedAt] = useState(null);
  const [completedAt, setCompletedAt] = useState(null);

  useEffect(() => {
    const c = getClaim(claimId);
    if (!c) return;

    setClaim(c);

    if (c.externalData) {
      const hydrated = {};
      Object.entries(c.externalData).forEach(([id, entry]) => {
        hydrated[id] = {
          status: entry.status,
          data: entry.data || null,
          error: entry.error || null,
        };
      });
      setSourceStates(hydrated);
      setStartedAt(c.externalDataStartedAt ? new Date(c.externalDataStartedAt) : null);
      setCompletedAt(c.externalDataTimestamp ? new Date(c.externalDataTimestamp) : null);
    }
  }, [claimId, getClaim]);

  const dataSources = useMemo(() => {
    if (!claim) return [];
    return dataSourcesByClaimType[claim.type] || [];
  }, [claim]);

  // Orchestrate fake external calls with staggered animations
  useEffect(() => {
    if (!claim || !dataSources.length || Object.keys(sourceStates).length) return;

    let isCancelled = false;
    const timeouts = [];
    const started = new Date();
    setStartedAt(started);

    dataSources.forEach((source, index) => {
      const baseDelay = 600 * index;

      timeouts.push(
        setTimeout(() => {
          if (isCancelled) return;
          setSourceStates((prev) => ({
            ...prev,
            [source.id]: { ...(prev[source.id] || {}), status: "connecting" },
          }));
        }, baseDelay)
      );

      timeouts.push(
        setTimeout(() => {
          if (isCancelled) return;
          setSourceStates((prev) => ({
            ...prev,
            [source.id]: { ...(prev[source.id] || {}), status: "requesting" },
          }));
        }, baseDelay + 500)
      );

      timeouts.push(
        setTimeout(() => {
          if (isCancelled) return;
          setSourceStates((prev) => ({
            ...prev,
            [source.id]: { ...(prev[source.id] || {}), status: "receiving" },
          }));
        }, baseDelay + 1200)
      );

      timeouts.push(
        setTimeout(() => {
          if (isCancelled) return;
          const fail = shouldSourceFail(source.id, claim);
          if (fail) {
            setSourceStates((prev) => ({
              ...prev,
              [source.id]: {
                ...(prev[source.id] || {}),
                status: "failed",
                error: "Timeout contacting provider. Click to retry.",
              },
            }));
          } else {
            const data = getMockDataForSource(source.id, claim);
            setSourceStates((prev) => ({
              ...prev,
              [source.id]: {
                ...(prev[source.id] || {}),
                status: "success",
                data,
              },
            }));
          }
        }, baseDelay + 2200 + Math.random() * 800)
      );
    });

    return () => {
      isCancelled = true;
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, [claim, dataSources, sourceStates]);

  // Persist enrichment into claim when all sources resolved
  useEffect(() => {
    if (!claim || !dataSources.length) return;
    const states = sourceStates;
    if (!states || Object.keys(states).length < dataSources.length) return;

    const allDone = dataSources.every((s) =>
      ["success", "failed"].includes(states[s.id]?.status)
    );
    if (!allDone) return;

    const finished = new Date();
    setCompletedAt(finished);

    const externalData = {};
    dataSources.forEach((s) => {
      const st = states[s.id];
      if (!st) return;
      externalData[s.id] = {
        sourceMeta: s,
        status: st.status,
        data: st.data || null,
        error: st.error || null,
      };
    });

    updateClaim(claimId, {
      externalData,
      externalDataTimestamp: finished.toISOString(),
      externalDataStartedAt: startedAt ? startedAt.toISOString() : null,
    });

    const successCount = dataSources.filter(
      (s) => states[s.id]?.status === "success"
    ).length;
    const failedCount = dataSources.length - successCount;

    addAuditLogEntry(claimId, {
      action: "external_data_fetched",
      details: `External enrichment completed. Sources: ${dataSources.length}, success: ${successCount}, failed: ${failedCount}.`,
      actor: "AI System",
    });
  }, [claim, dataSources, sourceStates, claimId, updateClaim, addAuditLogEntry, startedAt]);

  const handleRetry = (source) => {
    if (!claim) return;
    setSourceStates((prev) => ({
      ...prev,
      [source.id]: { status: "connecting", error: null },
    }));

    setTimeout(() => {
      setSourceStates((prev) => ({
        ...prev,
        [source.id]: { ...(prev[source.id] || {}), status: "requesting" },
      }));
    }, 400);
    setTimeout(() => {
      setSourceStates((prev) => ({
        ...prev,
        [source.id]: { ...(prev[source.id] || {}), status: "receiving" },
      }));
    }, 900);
    setTimeout(() => {
      const data = getMockDataForSource(source.id, claim);
      setSourceStates((prev) => ({
        ...prev,
        [source.id]: {
          ...(prev[source.id] || {}),
          status: "success",
          data,
        },
      }));
    }, 1700);
  };

  const totalSeconds =
    startedAt && completedAt
      ? Math.max(1, Math.round((completedAt - startedAt) / 1000))
      : null;

  const successCount = dataSources.filter(
    (s) => sourceStates[s.id]?.status === "success"
  ).length;
  const failedCount = dataSources.filter(
    (s) => sourceStates[s.id]?.status === "failed"
  ).length;

  const riskImpact = useMemo(() => {
    if (!claim) return null;
    const amount =
      claim.claimedAmount ||
      Number(claim.incidentDetails?.claimedAmount || 0) ||
      0;
    const fairCost = Math.round(amount * 0.85);
    const inflationPct =
      fairCost > 0 ? Math.round(((amount - fairCost) / fairCost) * 100) : 0;
    const priorClaims = 2;
    const overall =
      inflationPct > 40 || priorClaims > 3
        ? "HIGH"
        : inflationPct > 20 || priorClaims > 1
        ? "MODERATE"
        : "LOW";

    return {
      amount,
      fairCost,
      inflationPct,
      priorClaims,
      overall,
    };
  }, [claim]);

  if (!claim) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">External Data Enrichment</h2>
        <p className="text-sm text-gray-600">Claim not found.</p>
      </div>
    );
  }

  return (
    <div className="text-gray-900">
      {/* Header / breadcrumb / pipeline */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">
              Dashboard &gt; Claims &gt; {claim.id} &gt; External Data
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold">
              External Data Enrichment
            </h2>
            <p className="text-xs text-gray-600">
              Simulated API calls to third-party data sources for independent verification.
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
              Document Intake → Policy Validation →{" "}
              <span className="font-semibold text-blue-600">External Data</span> → Fraud
              Detection → Payout Estimation → AI Summary → Human Review
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Sources list */}
        <div className="lg:col-span-2 space-y-3">
          {dataSources.map((source) => {
            const Icon = iconMap[source.icon] || Cloud;
            const state = sourceStates[source.id] || { status: "idle" };
            const style = STATUS_STYLES[state.status] || STATUS_STYLES.idle;

            return (
              <div
                key={source.id}
                className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                      <Icon size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{source.name}</div>
                      <div className="text-[11px] text-gray-500">
                        {source.provider} • {source.endpoint}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`inline-flex items-center gap-1 ${style.color}`}>
                      <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                      {state.status === "receiving" && (
                        <Loader2 size={14} className="animate-spin" />
                      )}
                      <span>{style.label}</span>
                    </span>
                    {state.status === "success" && (
                      <CheckCircle2 size={16} className="text-emerald-500 ml-1" />
                    )}
                    {state.status === "failed" && (
                      <button
                        type="button"
                        onClick={() => handleRetry(source)}
                        className="ml-1 text-[11px] text-red-600 underline"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                </div>

                {state.error && (
                  <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-red-700 bg-red-50 border border-red-100 rounded px-2 py-1">
                    <AlertTriangle size={12} />
                    <span>{state.error}</span>
                  </div>
                )}

                {state.data?.dataPoints && (
                  <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                    {state.data.dataPoints.map((pt, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50 rounded px-2 py-1 border border-gray-100"
                      >
                        <div className="text-gray-500">{pt.label}</div>
                        <div className="font-medium text-gray-900">{pt.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Enrichment summary / risk impact / actions */}
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 text-xs">
            <div className="font-semibold text-sm mb-2">Enrichment Summary</div>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-500">Sources Queried</span>
                <span className="font-medium">{dataSources.length || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Successful</span>
                <span className="font-medium text-emerald-600">
                  {successCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Failed</span>
                <span className="font-medium text-red-600">{failedCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Fetch Time</span>
                <span className="font-medium">
                  {totalSeconds ? `${totalSeconds}s` : "In progress"}
                </span>
              </div>
            </div>
          </div>

          {riskImpact && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 text-xs">
              <div className="font-semibold text-sm mb-2">Risk Impact Preview</div>
              <div className="space-y-2">
                <div>
                  <div className="text-gray-500 text-[11px] mb-0.5">
                    Repair/Medical Cost Verification
                  </div>
                  <div className="text-gray-900">
                    Claimed {formatCurrency(riskImpact.amount)} vs Fair Cost{" "}
                    {formatCurrency(riskImpact.fairCost)} ({riskImpact.inflationPct}
                    %)
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-[11px] mb-0.5">
                    Claims History Impact
                  </div>
                  <div className="text-gray-900">
                    {riskImpact.priorClaims} prior claims → Elevated risk
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-[11px] mb-0.5">
                    Fraud Registry Impact
                  </div>
                  <div className="text-gray-900">
                    {failedCount ? "Flags detected / incomplete" : "Clear"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-[11px] mb-0.5">
                    Overall External Risk
                  </div>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      riskImpact.overall === "LOW"
                        ? "bg-emerald-50 text-emerald-700"
                        : riskImpact.overall === "MODERATE"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {riskImpact.overall}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 text-xs space-y-2">
            <div className="flex justify-between gap-2">
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/validation`)}
                className="flex-1 border border-gray-300 text-gray-700 rounded-md py-1.5 text-sm font-medium hover:bg-gray-50"
              >
                Back to Policy Validation
              </button>
              <button
                type="button"
                onClick={() => navigate(`/claims/${claimId}/risk-assessment`)}
                className="flex-1 bg-blue-600 text-white rounded-md py-1.5 text-sm font-semibold hover:bg-blue-700"
              >
                Proceed to Fraud Detection
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExternalDataPage;


