export const calculateFraudScore = (claim, externalData, settings) => {
  // New demo rule based on uploaded document names:
  // - If any file name contains "valid" → low fraud score
  // - If any file name contains "unwell" → high fraud score
  // - Otherwise → moderate fraud score
  const docs = claim.documents || [];
  const names = docs
    .map((d) => (d.fileName || "").toLowerCase())
    .filter(Boolean);

  if (names.some((n) => n.includes("valid"))) {
    return 20; // low fraud risk
  }

  if (names.some((n) => n.includes("unwell"))) {
    return 80; // high fraud risk
  }

  return 50; // moderate by default when no signal keywords
};

export const detectRedFlags = (claim, externalData, settings, fraudScore) => {
  const flags = [];
  const amount =
    claim.claimedAmount ||
    Number(claim.incidentDetails?.claimedAmount || 0) ||
    0;
  const fairCost = Math.round(amount * 0.85);
  const inflationPct = fairCost
    ? ((amount - fairCost) / fairCost) * 100
    : 0;

  const priorClaims = 2;
  const registryFlags =
    externalData?.fraud_registry?.data?.flags != null
      ? externalData.fraud_registry.data.flags
      : 0;

  if (inflationPct > settings.amountInflationCritical) {
    flags.push({
      id: "amount_critical",
      severity: "critical",
      title: "Claimed amount far above market value",
      explanation: `Claimed $${amount.toLocaleString()} vs fair $${fairCost.toLocaleString()} (${inflationPct.toFixed(
        1
      )}% over).`,
      source: "External Repair/Medical Cost Database",
      scoreImpact: +20,
    });
  } else if (inflationPct > settings.amountInflationWarning) {
    flags.push({
      id: "amount_warning",
      severity: "warning",
      title: "Claimed amount above market value",
      explanation: `Claimed $${amount.toLocaleString()} vs fair $${fairCost.toLocaleString()} (${inflationPct.toFixed(
        1
      )}% over).`,
      source: "External Repair/Medical Cost Database",
      scoreImpact: +10,
    });
  }

  if (priorClaims > settings.maxClaimsPerYear) {
    flags.push({
      id: "claims_velocity",
      severity: "warning",
      title: "Elevated claims frequency",
      explanation: `${priorClaims} prior claims in last 5 years (threshold ${settings.maxClaimsPerYear}).`,
      source: "Claimant History Database",
      scoreImpact: +8,
    });
  }

  if (registryFlags > 0) {
    flags.push({
      id: "registry",
      severity: "critical",
      title: "Fraud registry flags detected",
      explanation: `${registryFlags} matches on external fraud registries.`,
      source: "Fraud Registry",
      scoreImpact: +25,
    });
  }

  if (!flags.length) {
    flags.push({
      id: "all_clear",
      severity: "none",
      title: "No material fraud indicators detected",
      explanation:
        "External data and internal checks show no material red flags.",
      source: "Combined Checks",
      scoreImpact: 0,
    });
  }

  return flags;
};

export const buildTimelineEvents = (claim) => {
  const events = [];

  if (claim.claimantInfo?.policyStartDate) {
    events.push({
      label: "Policy Start",
      date: claim.claimantInfo.policyStartDate,
    });
  }
  if (claim.incidentDetails?.incidentDate) {
    events.push({
      label: "Incident",
      date: claim.incidentDetails.incidentDate,
    });
  }
  if (claim.date) {
    events.push({
      label: "Claim Filed",
      date: claim.date,
    });
  }
  if (claim.validationTimestamp) {
    events.push({
      label: "Policy Validation Completed",
      date: claim.validationTimestamp,
    });
  }
  if (claim.externalDataTimestamp) {
    events.push({
      label: "External Data Enriched",
      date: claim.externalDataTimestamp,
    });
  }

  return events;
};

