import { Check } from "lucide-react";

const steps = [
  { id: 1, label: "Claimant & Policy Information" },
  { id: 2, label: "Incident Details" },
  { id: 3, label: "Supporting Documents" },
  { id: 4, label: "Review & File Claim" }
];

const FormStepper = ({ currentStep, maxCompletedStep, onStepClick }) => {
  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => {
        const isCompleted = step.id < currentStep;
        const isActive = step.id === currentStep;
        const isClickable = isCompleted && step.id <= maxCompletedStep;

        const circleClasses = isCompleted
          ? "bg-green-500 text-white border-green-500"
          : isActive
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white text-gray-400 border-gray-300";

        const labelClasses = isCompleted
          ? "text-green-600"
          : isActive
          ? "text-blue-600"
          : "text-gray-500";

        return (
          <div key={step.id} className="flex-1 flex items-center">
            <button
              type="button"
              onClick={
                isClickable
                  ? () => {
                      onStepClick(step.id);
                    }
                  : undefined
              }
              className={`flex items-center focus:outline-none ${
                isClickable ? "cursor-pointer" : "cursor-default"
              }`}
            >
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full border text-sm font-semibold ${circleClasses}`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span>{step.id}</span>
                )}
              </div>
              <span className={`ml-0.5 text-sm font-medium ${labelClasses}`}>
                {step.label}
              </span>
            </button>
            {index < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-2">
                <div
                  className={`h-full rounded-full ${
                    step.id < currentStep ? "bg-blue-600" : "bg-gray-200"
                  }`}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FormStepper;

