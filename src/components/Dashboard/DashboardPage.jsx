import { useClaims } from "../../context/ClaimsContext";
import { useSettings } from "../../context/SettingsContext";
import {
  kpiData,
  claimsTrendData,
  severityDistributionData,
} from "../../data/mockData";
import KPICard from "./KPICard";
import ApplicationsChart from "./ApplicationsChart";
import RiskDistributionChart from "./RiskDistributionChart";
import RecentApplicationsTable from "./RecentApplicationsTable";
import QuickActions from "./QuickActions";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
} from "lucide-react";

const DashboardPage = () => {
  const { claims } = useClaims();
  const { settings } = useSettings();

  const kpiCards = [
    {
      key: "totalClaims",
      label: "Total Claims",
      icon: FileText,
      data: kpiData.totalClaims,
    },
    {
      key: "openClaims",
      label: "Open Claims",
      icon: Clock,
      data: kpiData.openClaims,
    },
    {
      key: "aiProcessed",
      label: "AI-Processed",
      icon: CheckCircle,
      data: kpiData.aiProcessed,
    },
    {
      key: "flaggedSuspicious",
      label: "Flagged Suspicious",
      icon: AlertTriangle,
      data: kpiData.flaggedSuspicious,
    },
    {
      key: "deniedClaims",
      label: "Denied Claims",
      icon: XCircle,
      data: kpiData.deniedClaims,
    },
  ];

  return (
    <div className="text-gray-900 space-y-6">
      {/* KPI Summary Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => (
          <KPICard
            key={card.key}
            icon={card.icon}
            label={card.label}
            value={card.data.value}
            change={card.data.change}
            direction={card.data.direction}
            isPositive={card.data.isPositive}
          />
        ))}
      </section>

      {/* Charts Row */}
      <section className="grid gap-6 lg:grid-cols-2">
        <ApplicationsChart data={claimsTrendData} />
        <RiskDistributionChart data={severityDistributionData} />
      </section>

      {/* Recent Applications + Quick Actions */}
      <section className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentApplicationsTable applications={claims} settings={settings} />
        </div>
        <div>
          <QuickActions />
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;

