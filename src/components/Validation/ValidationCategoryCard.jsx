import { User, Shield, FileCheck, GitCompare, Scale } from "lucide-react";
import ValidationCheckRow from "./ValidationCheckRow";

const categoryIconMap = {
  personal: User,
  insurance: Shield,
  documents: FileCheck,
  crossReference: GitCompare,
  regulatory: Scale,
};

const ValidationCategoryCard = ({ categoryId, categoryResult, isRevealed }) => {
  if (!categoryResult) return null;

  const Icon = categoryIconMap[categoryId] || Shield;
  const total = categoryResult.checks.length;
  const passed = categoryResult.checks.filter(
    (c) => c.status === "passed"
  ).length;
  const hasFailures = categoryResult.checks.some(
    (c) => c.status === "missing" || c.status === "mismatch"
  );
  const hasWarningsOnly =
    !hasFailures &&
    categoryResult.checks.some((c) => c.status === "warning");

  let borderColor = "border-green-500";
  let headerText = "All Checks Passed ✓";
  let iconColor = "text-green-500";
  if (hasFailures) {
    borderColor = "border-red-500";
    headerText = `${passed}/${total} Passed ✗`;
    iconColor = "text-red-500";
  } else if (hasWarningsOnly) {
    borderColor = "border-yellow-500";
    headerText = `${passed}/${total} Passed ⚠`;
    iconColor = "text-yellow-500";
  }

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border-l-4 ${borderColor} mb-4 ${
        isRevealed ? "animate-fade-slide-in" : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center ${iconColor}`}
          >
            <Icon size={18} />
          </div>
          <div>
            <div className="font-semibold text-gray-900 text-sm">
              {categoryResult.name}
            </div>
            <div className="text-xs text-gray-500">{headerText}</div>
          </div>
        </div>
        <div className="hidden sm:flex items-center text-xs text-gray-500">
          <span className="mr-3">
            <span className="font-semibold text-green-600">{passed}</span> /
            {total} checks
          </span>
        </div>
      </div>
      <div className="px-2 py-2">
        {categoryResult.checks.map((check) => (
          <ValidationCheckRow key={check.id} check={check} />
        ))}
      </div>
    </div>
  );
};

export default ValidationCategoryCard;

