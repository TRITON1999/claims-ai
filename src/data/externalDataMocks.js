export const getMockDataForSource = (sourceId, claim) => {
  const claimed =
    claim.claimedAmount ||
    Number(claim.incidentDetails?.claimedAmount || 0) ||
    0;

  switch (sourceId) {
    case "repair":
    case "medical_costs": {
      const fairCost = Math.round(claimed * 0.85);
      const inflationPercent =
        fairCost > 0 ? Math.round(((claimed - fairCost) / fairCost) * 100) : 0;
      return {
        fairCost,
        claimed,
        inflationPercent,
        dataPoints: [
          { label: "Fair Market Cost", value: `$${fairCost.toLocaleString()}` },
          { label: "Claimed Amount", value: `$${claimed.toLocaleString()}` },
          { label: "Inflation", value: `${inflationPercent}%` },
        ],
      };
    }
    case "weather":
    case "hazard":
      return {
        condition: "Severe windstorm with heavy rain",
        severityIndex: 0.82,
        matchesIncidentDate: true,
        dataPoints: [
          { label: "Event", value: "Windstorm" },
          { label: "Wind Speed", value: "62 mph" },
          { label: "Precipitation", value: "Heavy rain" },
          { label: "Match to Incident", value: "High" },
        ],
      };
    case "police":
      return {
        reportFound: true,
        reportId: claim.incidentDetails?.reportNumber || "SPD-2026-00000",
        disposition: "Other party at fault",
        dataPoints: [
          { label: "Report Found", value: "Yes" },
          {
            label: "Report ID",
            value: claim.incidentDetails?.reportNumber || "N/A",
          },
          { label: "Disposition", value: "Other party at fault" },
        ],
      };
    case "vehicle":
      return {
        titleStatus: "Clean",
        priorAccidents: 1,
        odometer: "18,240 mi",
        dataPoints: [
          { label: "Title", value: "Clean" },
          { label: "Prior Accidents", value: "1" },
          { label: "Odometer", value: "18,240 mi" },
        ],
      };
    case "claims_history":
      return {
        priorClaims: 2,
        lastClaimDate: "2024-11-02",
        pattern: "Slightly elevated frequency",
        dataPoints: [
          { label: "Prior Claims (5yr)", value: "2" },
          { label: "Last Claim", value: "Nov 2, 2024" },
          { label: "Pattern", value: "Slightly elevated" },
        ],
      };
    case "fraud_registry":
      return {
        flags: 0,
        listsChecked: ["NICB", "Internal SIU"],
        status: "Clear",
        dataPoints: [
          { label: "Flags", value: "0" },
          { label: "Status", value: "Clear" },
          { label: "Lists Checked", value: "NICB, Internal SIU" },
        ],
      };
    case "property":
      return {
        appraisedValue: 420000,
        lastAppraisalDate: "2025-09-15",
        dataPoints: [
          { label: "Appraised Value", value: "$420,000" },
          { label: "Last Appraisal", value: "Sep 15, 2025" },
        ],
      };
    case "contractor":
      return {
        benchmarkCost: Math.round(claimed * 0.88),
        regionalIndex: 1.05,
        dataPoints: [
          {
            label: "Benchmark Cost",
            value: `$${Math.round(claimed * 0.88).toLocaleString()}`,
          },
          { label: "Region Cost Index", value: "1.05" },
        ],
      };
    case "medical_provider":
      return {
        npiFound: true,
        providerName:
          claim.incidentDetails?.healthcareProviderName ||
          "St. David's Medical Center",
        dataPoints: [
          { label: "NPI Found", value: "Yes" },
          {
            label: "Provider",
            value:
              claim.incidentDetails?.healthcareProviderName ||
              "St. David's Medical Center",
          },
        ],
      };
    case "prescription":
      return {
        medicationsVerified: true,
        dataPoints: [
          { label: "Medications Verified", value: "Yes" },
          { label: "Pharmacy Network", value: "RxCheck" },
        ],
      };
    case "death_records":
      return {
        recordMatch: true,
        matchConfidence: 0.97,
        dataPoints: [
          { label: "Record Match", value: "Yes" },
          { label: "Match Confidence", value: "97%" },
        ],
      };
    case "identity":
      return {
        identityVerified: true,
        riskSignals: 0,
        dataPoints: [
          { label: "Identity Verified", value: "Yes" },
          { label: "Risk Signals", value: "0" },
        ],
      };
    case "business":
      return {
        registrationStatus: "Active",
        yearsInBusiness: 8,
        dataPoints: [
          { label: "Registration", value: "Active" },
          { label: "Years in Business", value: "8" },
        ],
      };
    case "litigation":
      return {
        openCases: 1,
        lastCaseDate: "2025-06-01",
        dataPoints: [
          { label: "Open Cases", value: "1" },
          { label: "Most Recent Case", value: "Jun 1, 2025" },
        ],
      };
    case "regulatory":
      return {
        violations: 0,
        lastInspection: "2025-10-10",
        dataPoints: [
          { label: "Violations", value: "0" },
          { label: "Last Inspection", value: "Oct 10, 2025" },
        ],
      };
    default:
      return {
        dataPoints: [{ label: "Result", value: "Mock data fetched" }],
      };
  }
};

