import { ArrowUpRight, ArrowDownRight } from "lucide-react";

const KPICard = ({ icon: Icon, label, value, change, direction, isPositive }) => {
  const changeColor = isPositive ? "text-green-600" : "text-red-600";
  const changeBg = isPositive ? "bg-green-50" : "bg-red-50";

  const ArrowIcon = direction === "down" ? ArrowDownRight : ArrowUpRight;

  return (
    <div className="flex flex-col justify-between rounded-lg bg-white p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <div className="rounded-full bg-blue-50 p-2 text-blue-600">
          <Icon size={18} />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <p className="text-3xl font-semibold text-gray-900">{value.toLocaleString()}</p>
        <div
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${changeBg} ${changeColor}`}
        >
          <ArrowIcon size={14} />
          <span>{`${change}%`}</span>
        </div>
      </div>
    </div>
  );
};

export default KPICard;

