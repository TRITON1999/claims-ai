import { useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { useSettings } from "../../context/SettingsContext";
import { formatCurrency, getRiskLabel, getStatusColor } from "../../utils/formatters";

const colorClassMap = {
  green: {
    bg: "bg-green-100",
    text: "text-green-700",
  },
  yellow: {
    bg: "bg-amber-100",
    text: "text-amber-700",
  },
  orange: {
    bg: "bg-orange-100",
    text: "text-orange-700",
  },
  red: {
    bg: "bg-red-100",
    text: "text-red-700",
  },
  gray: {
    bg: "bg-gray-100",
    text: "text-gray-700",
  },
  blue: {
    bg: "bg-blue-100",
    text: "text-blue-700",
  },
  teal: {
    bg: "bg-teal-100",
    text: "text-teal-700",
  },
  purple: {
    bg: "bg-purple-100",
    text: "text-purple-700",
  },
};

const RecentApplicationsTable = ({ applications }) => {
  const navigate = useNavigate();
  const { settings } = useSettings();

  const recent = useMemo(
    () => (applications || []).slice(0, 8),
    [applications]
  );

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-800">Recent Claims</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Claim ID
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Claimant Name
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Claim Type
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Filed Date
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Fraud Risk Score
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Status
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Claimed Amount
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Policy #
              </th>
              <th className="px-4 py-2 text-left font-medium text-gray-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {recent.map((app) => {
              const risk = getRiskLabel(app.riskScore, settings);
              const riskClasses = colorClassMap[risk.color] || colorClassMap.gray;
              const statusColorKey = getStatusColor(app.status);
              const statusClasses =
                colorClassMap[statusColorKey] || colorClassMap.gray;

              return (
                <tr
                  key={app.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-2 whitespace-nowrap text-gray-900 font-medium">
                    {app.id}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-700">
                    {app.name}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-700">
                    {app.type}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-700">
                    {app.date}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${riskClasses.bg} ${riskClasses.text}`}
                    >
                      {app.riskScore} - {risk.label}
                    </span>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusClasses.bg} ${statusClasses.text}`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-700">
                    {formatCurrency(app.claimedAmount)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-gray-700">
                    {app.policyNumber}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <button
                      onClick={() =>
                        navigate(`/applications/${encodeURIComponent(app.id)}/documents`)
                      }
                      className="inline-flex items-center rounded-md border border-blue-200 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50"
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end">
        <button
          onClick={() => navigate("/applications")}
          className="text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          View All Claims
        </button>
      </div>
    </div>
  );
};

export default RecentApplicationsTable;

