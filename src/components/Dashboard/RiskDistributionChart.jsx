import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const RiskDistributionChart = ({ data }) => {
  const renderLabel = ({ percent, name }) =>
    `${name} ${(percent * 100).toFixed(0)}%`;

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm border border-gray-100 h-80 flex flex-col">
      <h3 className="text-sm font-semibold text-gray-800 mb-3">
        Claim Severity Distribution
      </h3>
      <div className="flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              labelLine={false}
              label={renderLabel}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${value}%`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RiskDistributionChart;

