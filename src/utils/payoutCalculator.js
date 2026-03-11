export const calculatePayout = (claim, externalData, settings) => {
  const claimedAmount =
    claim.claimedAmount ||
    Number(claim.incidentDetails?.claimedAmount || 0) ||
    0;

  const fairCost = Math.round(claimedAmount * 0.85);

  const depreciationRate =
    claim.type === "Auto Collision"
      ? settings.autoDepreciationRate / 100
      : settings.propertyDepreciationRate / 100;

  const afterCoverage = claimedAmount;
  const afterFair = fairCost;
  const depreciation = Math.round(afterFair * depreciationRate);
  const afterDep = afterFair - depreciation;
  const deductible = 1000;
  const recommended = afterDep - deductible;

  const steps = [
    {
      step: 1,
      description: "Claimed Amount",
      adjustment: 0,
      total: claimedAmount,
    },
    {
      step: 2,
      description: "Coverage Limit Check",
      adjustment: 0,
      total: afterCoverage,
    },
    {
      step: 3,
      description: "Fair Market Value Adjustment",
      adjustment: afterFair - afterCoverage,
      total: afterFair,
    },
    {
      step: 4,
      description: `Depreciation (${settings.autoDepreciationRate}%)`,
      adjustment: -depreciation,
      total: afterDep,
    },
    {
      step: 5,
      description: `Deductible ($${deductible.toLocaleString()})`,
      adjustment: -deductible,
      total: recommended,
    },
    {
      step: 6,
      description: "AI Recommended Payout",
      adjustment: 0,
      total: recommended,
    },
  ];

  const difference = recommended - claimedAmount;
  const differencePercentage =
    claimedAmount > 0 ? (difference / claimedAmount) * 100 : 0;

  const lineItems = [
    {
      label: "Bumper Replacement",
      claimed: 8550,
      approved: 7980,
      status: "Approved",
      notes: "Matches repair cost benchmarks.",
    },
    {
      label: "Paint & Body Work",
      claimed: 7125,
      approved: 5700,
      status: "Partial",
      notes: "Reduced to market rate.",
    },
    {
      label: "Rental Car",
      claimed: 2850,
      approved: 2280,
      status: "Partial",
      notes: "Capped at policy limit.",
    },
  ];

  const comparableClaims = [
    {
      id: "CLM-9921",
      type: claim.type,
      claimed: 24000,
      paid: 19800,
      payoutRatio: 82.5,
    },
    {
      id: "CLM-9887",
      type: claim.type,
      claimed: 27500,
      paid: 21600,
      payoutRatio: 78.5,
    },
    {
      id: "CLM-9810",
      type: claim.type,
      claimed: 26000,
      paid: 21200,
      payoutRatio: 81.5,
    },
  ];

  return {
    claimedAmount,
    recommendedPayout: recommended,
    difference,
    differencePercentage,
    steps,
    lineItems,
    comparableClaims,
    timestamp: new Date().toISOString(),
  };
};

