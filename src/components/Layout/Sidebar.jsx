import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FilePlus,
  ClipboardList,
  FileText,
  BarChart3,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "New Application", icon: FilePlus, path: "/applications/new" },
  { label: "Review Queue", icon: ClipboardList, path: "/review-queue" },
  { label: "Audit Log", icon: FileText, path: "/audit-log" },
  { label: "Feedback & Analytics", icon: BarChart3, path: "/feedback" },
  { label: "Settings", icon: SettingsIcon, path: "/settings" }
];

const Sidebar = ({ isOpen, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`${
        isOpen ? "w-64" : "w-20"
      } bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {isOpen && <h1 className="text-xl font-bold text-blue-600">UnderwriteAI</h1>}
        {!isOpen && (
          <h1 className="text-xl font-bold text-blue-600 mx-auto">UA</h1>
        )}
        <button
          onClick={onToggle}
          className="p-1 rounded-md hover:bg-gray-100 text-gray-500"
        >
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700 border-r-4 border-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <Icon size={20} />
              {isOpen && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {isOpen && (
        <div className="p-4 border-t border-gray-200">
          <p className="text-xs text-gray-400">AI Underwriting Demo v1.0</p>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;

