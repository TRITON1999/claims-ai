export const formatCurrency = (value) => {
  const num =
    typeof value === "string" ? parseInt(value.replace(/[^0-9]/g, "")) : value;
  return num ? "$" + num.toLocaleString() : "$0";
};

export const formatPhoneDisplay = (digits) => {
  const d = digits.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

export const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

export const getRiskLabel = (score, settings) => {
  if (score <= (settings?.lowRiskMax || 30))
    return { label: "Low Risk", color: "green" };
  if (score <= (settings?.mediumRiskMax || 55))
    return { label: "Medium Risk", color: "yellow" };
  if (score <= (settings?.highRiskMax || 75))
    return { label: "High Risk", color: "orange" };
  return { label: "Critical", color: "red" };
};

export const getStatusColor = (status) => {
  const colors = {
    Pending: "gray",
    "In Review": "blue",
    "Auto-Approved": "green",
    "Manually Approved": "teal",
    Rejected: "red",
    "Awaiting Info": "purple"
  };
  return colors[status] || "gray";
};

