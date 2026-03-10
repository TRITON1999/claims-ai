import { CheckCircle2 } from "lucide-react";

const SuccessModal = ({
  isOpen,
  claimId,
  onGoToDashboard,
  onSubmitAnother,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Claim Filed Successfully!
          </h3>
          <p className="text-sm text-gray-700 mb-2">
            Your claim has been filed and is now being processed by our AI
            system. A claims adjuster will review it shortly.
          </p>
          {claimId && (
            <p className="text-sm font-mono text-gray-900 mb-4">
              Claim ID: <span className="font-semibold">{claimId}</span>
            </p>
          )}
          <p className="text-xs text-gray-500 mb-5">
            You can track the status from the dashboard or file another claim.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={onGoToDashboard}
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Go to Dashboard
            </button>
            <button
              type="button"
              onClick={onSubmitAnother}
              className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              File Another Claim
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;

