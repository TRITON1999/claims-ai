import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import { formatCurrency } from "../../utils/formatters";

const priorityColorMap = {
  High: "text-red-600",
  Medium: "text-amber-600",
  Low: "text-emerald-600",
};

const statusPillClasses = {
  Approved: "bg-emerald-100 text-emerald-700",
  "Partially Approved": "bg-teal-100 text-teal-700",
  Denied: "bg-red-100 text-red-700",
  "Under Review": "bg-blue-100 text-blue-700",
  "Awaiting Info": "bg-purple-100 text-purple-700",
  Investigation: "bg-orange-100 text-orange-700",
  Open: "bg-gray-100 text-gray-700",
};

const ReviewQueuePage = () => {
  const { claims } = useClaims();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [priorityFilter, setPriorityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [aiFilter, setAiFilter] = useState("All");
  const [search, setSearch] = useState("");

  const enrichedClaims = useMemo(() => {
    return claims.map((c) => {
      const fraudScore = c.fraudAnalysis?.fraudScore ?? c.riskScore ?? 0;
      const confidence = c.aiSummary?.confidence ?? (100 - fraudScore);

      let priority = "Low";
      if (
        fraudScore >= settings.fraudScoreHighThreshold ||
        c.status === "Investigation"
      ) {
        priority = "High";
      } else if (
        fraudScore >= settings.fraudScoreMediumThreshold ||
        c.status === "Under Review"
      ) {
        priority = "Medium";
      }

      const aiRec = c.aiSummary?.recommendation || "Needs Human Review";

      const created = new Date();
      let waitMinutes = 0;
      try {
        // Approximate from date string if available
        if (c.date) {
          const filed = new Date(c.date);
          const diffMs = created - filed;
          waitMinutes = Math.max(0, Math.round(diffMs / 1000 / 60));
        }
      } catch {
        waitMinutes = 0;
      }

      return {
        ...c,
        fraudScore,
        confidence: Math.round(Math.max(0, Math.min(100, confidence))),
        priority,
        aiRecommendation: aiRec,
        waitMinutes,
      };
    });
  }, [claims, settings]);

  const filtered = useMemo(() => {
    return enrichedClaims.filter((c) => {
      if (priorityFilter !== "All" && c.priority !== priorityFilter) return false;
      if (typeFilter !== "All" && c.type !== typeFilter) return false;
      if (aiFilter !== "All" && c.aiRecommendation !== aiFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !c.id.toLowerCase().includes(q) &&
          !c.name.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [enrichedClaims, priorityFilter, typeFilter, aiFilter, search]);

  const totalInQueue = enrichedClaims.length;
  const highPriorityCount = enrichedClaims.filter((c) => c.priority === "High").length;
  const readyForQuickApproval = enrichedClaims.filter(
    (c) =>
      c.confidence >= settings.highConfidenceThreshold &&
      c.fraudScore <= settings.fraudScoreMediumThreshold
  ).length;

  const avgWait =
    enrichedClaims.length > 0
      ? enrichedClaims.reduce((acc, c) => acc + c.waitMinutes, 0) /
        enrichedClaims.length
      : 0;

  const oldestWait =
    enrichedClaims.length > 0
      ? Math.max(...enrichedClaims.map((c) => c.waitMinutes))
      : 0;

  const uniqueTypes = Array.from(new Set(enrichedClaims.map((c) => c.type)));
  const aiRecommendations = Array.from(
    new Set(enrichedClaims.map((c) => c.aiRecommendation))
  );

  return (
    <div className="text-gray-900">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-1">Claims Review Queue</h2>
        <p className="text-sm text-gray-600">
          All claims awaiting human review, prioritized by fraud risk, AI
          recommendation, and wait time.
        </p>
      </div>

      {/* Queue statistics bar */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm text-xs text-gray-800">
        <div className="font-semibold mb-2">Queue Overview</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <div>
              Total in Queue:{" "}
              <span className="font-semibold">{totalInQueue}</span>
            </div>
            <div>
              High Priority:{" "}
              <span className="font-semibold text-red-600">
                {highPriorityCount}
              </span>
            </div>
          </div>
          <div>
            <div>
              Avg Wait:{" "}
              <span className="font-semibold">
                {(avgWait / 60).toFixed(1)} hrs
              </span>
            </div>
            <div>
              Oldest:{" "}
              <span className="font-semibold">
                {(oldestWait / 60).toFixed(1)} hrs
              </span>
            </div>
          </div>
          <div>
            <div>
              Ready for Quick Approval:{" "}
              <span className="font-semibold text-emerald-600">
                {readyForQuickApproval}
              </span>
            </div>
            <div>
              Assigned to Me:{" "}
              <span className="font-semibold">0</span>{" "}
              <span className="text-[11px] text-gray-500">
                (demo: all unassigned)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mb-3 flex flex-wrap gap-2 items-center text-xs">
        <div className="flex items-center gap-1">
          <span className="text-gray-600">Priority:</span>
          {["All", "High", "Medium", "Low"].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`rounded-full px-2 py-0.5 border text-[11px] ${
                priorityFilter === p
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-white text-gray-700"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-gray-600">Claim Type:</span>
          <select
            className="rounded-md border border-gray-300 px-2 py-0.5 text-xs"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            {uniqueTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-gray-600">AI Recommendation:</span>
          <select
            className="rounded-md border border-gray-300 px-2 py-0.5 text-xs"
            value={aiFilter}
            onChange={(e) => setAiFilter(e.target.value)}
          >
            <option value="All">All</option>
            {aiRecommendations.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-gray-600">Search:</span>
          <input
            type="text"
            placeholder="Claim ID or name"
            className="rounded-md border border-gray-300 px-2 py-0.5 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Queue table */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Priority</th>
              <th className="px-3 py-2 text-left font-semibold">Claim ID</th>
              <th className="px-3 py-2 text-left font-semibold">Claimant</th>
              <th className="px-3 py-2 text-left font-semibold">Type</th>
              <th className="px-3 py-2 text-right font-semibold">
                Claimed Amount
              </th>
              <th className="px-3 py-2 text-left font-semibold">
                AI Recommendation
              </th>
              <th className="px-3 py-2 text-right font-semibold">
                Confidence
              </th>
              <th className="px-3 py-2 text-left font-semibold">Status</th>
              <th className="px-3 py-2 text-right font-semibold">Wait Time</th>
              <th className="px-3 py-2 text-center font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td
                  className="px-3 py-4 text-center text-gray-500"
                  colSpan={10}
                >
                  No claims match the current filters.
                </td>
              </tr>
            )}
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-gray-100">
                <td className="px-3 py-2 align-middle">
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      priorityColorMap[c.priority] || "text-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${
                        c.priority === "High"
                          ? "bg-red-500"
                          : c.priority === "Medium"
                          ? "bg-amber-400"
                          : "bg-emerald-500"
                      }`}
                    />
                    {c.priority}
                  </span>
                </td>
                <td className="px-3 py-2 align-middle text-gray-900 font-medium">
                  {c.id}
                </td>
                <td className="px-3 py-2 align-middle">
                  {c.name}
                </td>
                <td className="px-3 py-2 align-middle">{c.type}</td>
                <td className="px-3 py-2 align-middle text-right">
                  {formatCurrency(c.claimedAmount)}
                </td>
                <td className="px-3 py-2 align-middle">
                  {c.aiRecommendation}
                </td>
                <td className="px-3 py-2 align-middle text-right">
                  {c.confidence}/100
                </td>
                <td className="px-3 py-2 align-middle">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      statusPillClasses[c.status] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>
                <td className="px-3 py-2 align-middle text-right">
                  {(c.waitMinutes / 60).toFixed(1)}h
                </td>
                <td className="px-3 py-2 align-middle text-center">
                  <button
                    type="button"
                    onClick={() => navigate(`/review/${c.id}`)}
                    className="rounded-md bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                  >
                    {c.status === "Approved" || c.status === "Partially Approved"
                      ? "Re-review"
                      : "Review"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReviewQueuePage;


