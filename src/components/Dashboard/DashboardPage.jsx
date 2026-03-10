import { useApplications } from "../../context/ApplicationContext";
import { useSettings } from "../../context/SettingsContext";
import {
  kpiData,
  applicationsTrendData,
  riskDistributionData,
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
  const { applications } = useApplications();
  const { settings } = useSettings();

  const kpiCards = [
    {
      key: "totalApplications",
      label: "Total Applications",
      icon: FileText,
      data: kpiData.totalApplications,
    },
    {
      key: "pendingReview",
      label: "Pending Review",
      icon: Clock,
      data: kpiData.pendingReview,
    },
    {
      key: "autoApproved",
      label: "Auto-Approved (STP)",
      icon: CheckCircle,
      data: kpiData.autoApproved,
    },
    {
      key: "flaggedForReview",
      label: "Flagged for Human Review",
      icon: AlertTriangle,
      data: kpiData.flaggedForReview,
    },
    {
      key: "rejected",
      label: "Rejected",
      icon: XCircle,
      data: kpiData.rejected,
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
        <ApplicationsChart data={applicationsTrendData} />
        <RiskDistributionChart data={riskDistributionData} />
      </section>

      {/* Recent Applications + Quick Actions */}
      <section className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentApplicationsTable applications={applications} settings={settings} />
        </div>
        <div>
          <QuickActions />
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;

