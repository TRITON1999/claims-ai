import { useMemo } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const getScoreColor = (score) => {
  if (score >= 90) return "bg-green-500";
  if (score >= 70) return "bg-yellow-400";
  if (score >= 50) return "bg-orange-500";
  return "bg-red-500";
};

const getScoreLabel = (score) => {
  if (score >= 90) return "Excellent";
  if (score >= 70) return "Good — Minor items missing";
  if (score >= 50) return "Fair — Several items need attention";
  return "Poor — Significant information missing";
};

const ValidationSummary = ({
  summary,
  onBackToDocuments,
  onProceedToFraudDetection,
}) => {
  const score = summary?.completenessScore ?? 0;

  const { barColor, label } = useMemo(
    () => ({
      barColor: getScoreColor(score),
      label: getScoreLabel(score),
    }),
    [score]
  );

  return (
    <div className="sticky bottom-0 left-0 right-0 mt-6 bg-white border-t border-gray-200 shadow-sm pt-3 pb-3 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="text-xs font-semibold text-gray-700 uppercase">
              Validation Completeness
            </div>
            <div className="text-sm font-mono text-gray-900">
              {score}% completeness
            </div>
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden mb-1">
            <div
              className={`h-full ${barColor} transition-all duration-300`}
              style={{ width: `${Math.min(Math.max(score, 0), 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-gray-500">
            <div>{label}</div>
            {summary && (
              <div>
                <span className="mr-2">
                  <span className="font-semibold text-green-600">
                    {summary.passed}
                  </span>{" "}
                  Passed
                </span>
                <span className="mr-2">
                  <span className="font-semibold text-amber-600">
                    {summary.warnings}
                  </span>{" "}
                  Warnings
                </span>
                <span className="mr-2">
                  <span className="font-semibold text-red-600">
                    {summary.failed}
                  </span>{" "}
                  Missing
                </span>
                <span>
                  <span className="font-semibold text-orange-600">
                    {summary.mismatches}
                  </span>{" "}
                  Mismatches
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 justify-end">
          <button
            type="button"
            onClick={onBackToDocuments}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
          >
            <ArrowLeft size={14} />
            Back to Documents
          </button>
          <button
            type="button"
            onClick={onProceedToFraudDetection}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
          >
            Proceed to Fraud Detection
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ValidationSummary;

