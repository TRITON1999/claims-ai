import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useClaims } from "../../context/ClaimsContext";

const AuditLogPage = () => {
  const { claimId } = useParams();
  const { claims } = useClaims();

  const rows = useMemo(() => {
    const allRows = [];
    claims.forEach((c) => {
      if (claimId && c.id !== claimId) return;
      (c.auditLog || []).forEach((entry, idx) => {
        allRows.push({
          claimId: c.id,
          index: idx,
          ...entry,
        });
      });
    });
    return allRows
      .sort(
        (a, b) =>
          new Date(b.timestamp || 0).getTime() -
          new Date(a.timestamp || 0).getTime()
      )
      .slice(0, 500);
  }, [claims, claimId]);

  return (
    <div className="text-gray-900">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-1">Audit Log</h2>
        <p className="text-sm text-gray-600">
          Comprehensive history of all automated and human actions across{" "}
          {claimId ? `claim ${claimId}` : "all claims"}.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-x-auto text-xs">
        <table className="min-w-full">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Timestamp</th>
              <th className="px-3 py-2 text-left font-semibold">Claim ID</th>
              <th className="px-3 py-2 text-left font-semibold">Action</th>
              <th className="px-3 py-2 text-left font-semibold">Actor</th>
              <th className="px-3 py-2 text-left font-semibold">Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  className="px-3 py-4 text-center text-gray-500"
                  colSpan={5}
                >
                  No audit entries available yet.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={`${r.claimId}-${r.index}`} className="border-t border-gray-100">
                <td className="px-3 py-2 align-middle">
                  {r.timestamp
                    ? new Date(r.timestamp).toLocaleString()
                    : "N/A"}
                </td>
                <td className="px-3 py-2 align-middle font-medium text-gray-900">
                  {r.claimId}
                </td>
                <td className="px-3 py-2 align-middle">{r.action}</td>
                <td className="px-3 py-2 align-middle">
                  {r.actor || "System"}
                </td>
                <td className="px-3 py-2 align-middle">
                  {r.details || ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogPage;


