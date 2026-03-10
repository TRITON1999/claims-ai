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

export const getRiskLabel = (score) => {
  if (score <= 30) return { label: "Low Fraud Risk", color: "green" };
  if (score <= 55) return { label: "Moderate Fraud Risk", color: "yellow" };
  if (score <= 75) return { label: "Elevated Fraud Risk", color: "orange" };
  return { label: "High Fraud Risk", color: "red" };
};

export const getFraudRiskLabel = (score, settings) => {
  if (score <= (settings?.fraudScoreMediumThreshold || 40))
    return { label: "Low Risk", color: "green" };
  if (score <= (settings?.fraudScoreHighThreshold || 70))
    return { label: "Moderate Risk", color: "yellow" };
  return { label: "High Risk", color: "red" };
};

export const getStatusColor = (status) => {
  const colors = {
    Open: "gray",
    "Under Review": "blue",
    Approved: "green",
    "Partially Approved": "teal",
    Denied: "red",
    Investigation: "orange",
    "Awaiting Info": "purple",
  };
  return colors[status] || "gray";
};

export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};


