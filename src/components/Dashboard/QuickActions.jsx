import { useNavigate } from "react-router-dom";
import {
  FilePlus,
  ClipboardList,
  FileText,
  SlidersHorizontal,
} from "lucide-react";

const actions = [
  {
    label: "New Application",
    description: "Start a new underwriting submission.",
    icon: FilePlus,
    path: "/applications/new",
  },
  {
    label: "Review Queue (3)",
    description: "Work on flagged applications.",
    icon: ClipboardList,
    path: "/review-queue",
  },
  {
    label: "View Audit Log",
    description: "Inspect recent decisions and changes.",
    icon: FileText,
    path: "/audit-log",
  },
  {
    label: "Configure Rules",
    description: "Adjust thresholds and checklist toggles.",
    icon: SlidersHorizontal,
    path: "/settings",
  },
];

const QuickActions = () => {
  const navigate = useNavigate();

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm border border-gray-100">
      <h3 className="text-sm font-semibold text-gray-800 mb-3">Quick Actions</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="flex items-start gap-3 rounded-lg border border-gray-100 bg-white px-3 py-2 text-left shadow-sm hover:border-blue-200 hover:bg-blue-50/40 transition-colors"
            >
              <div className="mt-0.5 rounded-full bg-blue-50 p-1.5 text-blue-600">
                <Icon size={18} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-900">
                  {action.label}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  {action.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;

