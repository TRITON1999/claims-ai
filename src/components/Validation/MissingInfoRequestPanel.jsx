import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

const severityConfig = {
  critical: {
    label: "Critical: Required for processing",
    classes: "bg-red-50 text-red-700 ring-red-100",
  },
  high: {
    label: "High: Strongly recommended",
    classes: "bg-orange-50 text-orange-700 ring-orange-100",
  },
  medium: {
    label: "Medium: Recommended",
    classes: "bg-yellow-50 text-yellow-700 ring-yellow-100",
  },
};

const MissingInfoRequestPanel = ({
  application,
  validationResults,
  onSendRequest,
  onSkip,
  toastMessage,
}) => {
  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [email, setEmail] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [selectAll, setSelectAll] = useState(true);

  useEffect(() => {
    if (!validationResults) return;
    const failingChecks = [];
    const categoryKeys = [
      "personal",
      "insurance",
      "documents",
      "crossReference",
      "regulatory",
    ];

    categoryKeys.forEach((key) => {
      const cat = validationResults[key];
      if (!cat) return;
      cat.checks.forEach((check) => {
        if (check.status === "missing" || check.status === "mismatch") {
          failingChecks.push({
            id: `${key}-${check.id}`,
            fieldLabel: check.label,
            status: check.status,
            severity: check.severity || "high",
          });
        }
      });
    });

    setItems(failingChecks);
    setSelectedIds(failingChecks.map((item) => item.id));
    setSelectAll(true);

    const emailFromApp =
      application?.personalInfo?.email ||
      application?.email ||
      application?.contactEmail ||
      "";
    setEmail(emailFromApp);
  }, [validationResults, application]);

  const handleToggleItem = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);
        if (next.length === 0) setSelectAll(false);
        return next;
      }
      const next = [...prev, id];
      if (next.length === items.length) setSelectAll(true);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    if (selectAll) {
      setSelectAll(false);
      setSelectedIds([]);
    } else {
      setSelectAll(true);
      setSelectedIds(items.map((item) => item.id));
    }
  };

  if (!items.length) {
    return null;
  }

  const handleSend = () => {
    if (!selectedIds.length || !email.trim()) {
      return;
    }
    const selectedItems = items.filter((item) => selectedIds.includes(item.id));
    onSendRequest({
      email: email.trim(),
      customMessage: customMessage.trim(),
      items: selectedItems,
    });
  };

  const handleSkip = () => {
    onSkip();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-6">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
          <AlertTriangle size={18} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Request Missing Claim Information
          </h3>
          <p className="text-xs text-gray-500">
            The following claim-critical items are missing or inconsistent.
            Select items to include in an information request to the claimant.
          </p>
        </div>
      </div>
      <div className="px-4 py-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-600">
              The following required fields are missing or invalid:
            </p>
            <button
              type="button"
              onClick={handleToggleSelectAll}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              {selectAll ? "Clear All" : "Select All"}
            </button>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {items.map((item) => {
              const severity =
                severityConfig[item.severity] || severityConfig.high;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-xs bg-gray-50 rounded-md px-3 py-1.5"
                >
                  <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => handleToggleItem(item.id)}
                    />
                    <span className="truncate text-gray-800">
                      {item.fieldLabel}
                    </span>
                  </label>
                  <span
                    className={`ml-2 inline-flex items-center px-2 py-0.5 rounded-full ring-1 text-[10px] font-medium ${severity.classes}`}
                  >
                    {severity.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700">
            Recipient Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="applicant@example.com"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700">
            Custom Message (optional)
          </label>
          <textarea
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            placeholder="Add any additional context or instructions for the applicant."
          />
        </div>

        {toastMessage && (
          <div className="text-xs text-green-700 bg-green-50 border border-green-100 rounded-md px-3 py-2">
            {toastMessage}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleSkip}
            className="px-3 py-2 rounded-md text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
          >
            Skip &amp; Continue
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!selectedIds.length || !email.trim()}
            className="px-3 py-2 rounded-md text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Send Information Request
          </button>
        </div>
      </div>
    </div>
  );
};

export default MissingInfoRequestPanel;

