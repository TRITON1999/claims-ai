import { CheckCircle, XCircle, AlertTriangle, RefreshCw } from "lucide-react";

const statusConfig = {
  passed: {
    label: "Passed",
    icon: CheckCircle,
    badgeClasses: "bg-green-50 text-green-700 ring-green-100",
    iconClasses: "text-green-500",
  },
  missing: {
    label: "Missing",
    icon: XCircle,
    badgeClasses: "bg-red-50 text-red-700 ring-red-100",
    iconClasses: "text-red-500",
  },
  warning: {
    label: "Warning",
    icon: AlertTriangle,
    badgeClasses: "bg-yellow-50 text-yellow-700 ring-yellow-100",
    iconClasses: "text-yellow-500",
  },
  mismatch: {
    label: "Mismatch",
    icon: RefreshCw,
    badgeClasses: "bg-orange-50 text-orange-700 ring-orange-100",
    iconClasses: "text-orange-500",
  },
};

const truncateValue = (value) => {
  if (!value) return "—";
  const str = String(value);
  if (str.length <= 40) return str;
  return `${str.slice(0, 37)}…`;
};

const ValidationCheckRow = ({ check }) => {
  const config = statusConfig[check.status] || statusConfig.passed;
  const Icon = config.icon;

  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50 transition-colors text-sm">
      <div className="flex-1 min-w-0 flex items-center">
        <div className="w-40 text-gray-600 font-medium text-xs sm:text-sm">
          {check.label}
        </div>
        <div className="flex-1 mx-3 border-b border-dotted border-gray-200 hidden sm:block" />
        <div className="flex-1 min-w-0 text-gray-900 text-xs sm:text-sm truncate">
          {truncateValue(check.value)}
        </div>
      </div>
      <div className="ml-3 flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ring-1 ${config.badgeClasses}`}
        >
          <Icon size={14} className={config.iconClasses} />
          {config.label}
        </span>
      </div>
    </div>
  );
};

export default ValidationCheckRow;

