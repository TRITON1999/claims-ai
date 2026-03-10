export const getExtractedFields = (documentType, applicationData) => {
  // Support both underwriting-style flat data and claims-style nested data
  const base = applicationData || {};
  const claimant = base.claimantInfo || {};
  const incident = base.incidentDetails || {};

  const data = {
    ...base,
    ...claimant,
    ...incident,
  };

  const parseAmount = (value) => {
    if (value === undefined || value === null) return null;
    if (typeof value === "number") return value;
    const cleaned = String(value).replace(/[^0-9.]/g, "");
    const parsed = parseFloat(cleaned);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const formatCurrency = (value) => {
    const num = parseAmount(value);
    if (num === null) return value || "";
    return `$${num.toLocaleString()}`;
  };

  switch (documentType) {
    // ── CLAIMS-SPECIFIC DOCUMENT TYPES ──
    case "Accident Report/Police Report": {
      const fullName = `${data.firstName || ""} ${data.lastName || ""}`.trim();
      return [
        {
          label: "Incident Date",
          extractedValue: data.incidentDate || "",
          formValue: data.incidentDate || "",
          status: "matched",
        },
        {
          label: "Location",
          extractedValue: data.incidentLocation || "",
          formValue: data.incidentLocation || "",
          status: "matched",
        },
        {
          label: "Parties Involved",
          extractedValue:
            fullName && data.otherPartyName
              ? `${fullName} / ${data.otherPartyName}`
              : fullName || data.otherPartyName || "Not specified",
          formValue:
            fullName && data.otherPartyName
              ? `${fullName} / ${data.otherPartyName}`
              : fullName || data.otherPartyName || "",
          status: "matched",
        },
        {
          label: "Officer / Report Number",
          extractedValue: data.reportNumber || "SPD-2026-00001",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Incident Summary",
          extractedValue:
            data.incidentDescription ||
            "Rear-end collision reported with moderate vehicle damage and no serious injuries.",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Fault Determination",
          extractedValue:
            data.otherPartyInvolved && data.otherPartyInvolved !== "No"
              ? "Other party at fault"
              : "Undetermined",
          formValue: null,
          status: "extracted",
        },
      ];
    }

    case "Repair Estimate": {
      const vehicleDescription = [
        data.vehicleYear,
        data.vehicleMake,
        data.vehicleModel,
      ]
        .filter(Boolean)
        .join(" ");

      const propertyDescription =
        data.propertyAddress1 ||
        data.addressLine1 ||
        data.incidentLocation ||
        "";

      const description =
        vehicleDescription || propertyDescription || "Not specified";

      const extractedCostRaw =
        data.estimatedRepairCost || data.claimedAmount || "";
      const claimedAmountRaw = data.claimedAmount || "";

      const extractedCostNum = parseAmount(extractedCostRaw);
      const claimedAmountNum = parseAmount(claimedAmountRaw);

      let costStatus = "extracted";
      if (extractedCostNum !== null && claimedAmountNum !== null) {
        const diffRatio =
          claimedAmountNum === 0
            ? 0
            : Math.abs(extractedCostNum - claimedAmountNum) / claimedAmountNum;
        costStatus = diffRatio > 0.25 ? "mismatch" : "matched";
      }

      return [
        {
          label: "Repair Shop Name",
          extractedValue:
            data.repairShopName ||
            (data.policyType === "Home/Property"
              ? "Restoration Pros LLC"
              : "Downtown Auto Body"),
          formValue: null,
          status: "extracted",
        },
        {
          label: "Estimated Cost",
          extractedValue: formatCurrency(extractedCostRaw),
          formValue: formatCurrency(claimedAmountRaw),
          status: costStatus,
        },
        {
          label: "Vehicle/Property Description",
          extractedValue: description,
          formValue: description,
          status: "matched",
        },
        {
          label: "Parts Required",
          extractedValue:
            data.policyType === "Home/Property"
              ? "Drywall replacement, flooring, electrical components, cabinetry"
              : "Front bumper assembly, headlight unit, grille, sensor housing",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Labor Hours Estimated",
          extractedValue:
            data.estimatedLaborHours ||
            (data.policyType === "Home/Property" ? "32 hours" : "18 hours"),
          formValue: null,
          status: "extracted",
        },
        {
          label: "Estimate Date",
          extractedValue: data.estimateDate || data.incidentDate || "2026-03-10",
          formValue: null,
          status: "extracted",
        },
      ];
    }

    case "Photos of Damage":
      return [
        {
          label: "Image Quality",
          extractedValue: "Good / Clear",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Damage Severity Detected",
          extractedValue: "Moderate",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Damage Location",
          extractedValue:
            data.incidentType === "Water Damage"
              ? "Interior walls, flooring, electrical outlets"
              : "Front bumper, left headlight",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Consistency with Report",
          extractedValue: "Matches ✅",
          formValue: "Matches ✅",
          status: "matched",
        },
      ];

    case "Medical Bills/Invoices": {
      const fullName = `${data.firstName || ""} ${data.lastName || ""}`.trim();
      const billedRaw = data.totalBilledAmount || data.claimedAmount || "";
      const claimedRaw = data.claimedAmount || "";

      const billedNum = parseAmount(billedRaw);
      const claimedNum = parseAmount(claimedRaw);

      let amountStatus = "extracted";
      if (billedNum !== null && claimedNum !== null) {
        const diffRatio =
          claimedNum === 0
            ? 0
            : Math.abs(billedNum - claimedNum) / claimedNum;
        amountStatus = diffRatio > 0.25 ? "mismatch" : "matched";
      }

      const diagnosisRaw = data.diagnosis || "";
      let diagnosisCode = "ICD-10: S82.001A";
      const icdMatch = diagnosisRaw.match(/ICD-10:\s*([A-Z0-9.\-]+)/i);
      if (icdMatch) {
        diagnosisCode = `ICD-10: ${icdMatch[1]}`;
      }

      return [
        {
          label: "Patient Name",
          extractedValue: fullName,
          formValue: fullName,
          status: "matched",
        },
        {
          label: "Provider Name",
          extractedValue:
            data.healthcareProviderName || "St. David's Medical Center",
          formValue: data.healthcareProviderName || "",
          status: data.healthcareProviderName ? "matched" : "extracted",
        },
        {
          label: "Date of Service",
          extractedValue: data.dateOfService || data.incidentDate || "",
          formValue: data.dateOfService || data.incidentDate || "",
          status: "matched",
        },
        {
          label: "Total Amount Billed",
          extractedValue: formatCurrency(billedRaw),
          formValue: formatCurrency(claimedRaw),
          status: amountStatus,
        },
        {
          label: "Diagnosis Code",
          extractedValue: diagnosisCode,
          formValue: null,
          status: "extracted",
        },
        {
          label: "Items Billed",
          extractedValue:
            data.treatmentDescription ||
            "ER visit, lab tests, imaging, medication",
          formValue: null,
          status: "extracted",
        },
      ];
    }

    case "Death Certificate": {
      const deceasedName =
        data.insuredPersonName ||
        `${data.firstName || ""} ${data.lastName || ""}`.trim();

      return [
        {
          label: "Deceased Name",
          extractedValue: deceasedName,
          formValue: deceasedName,
          status: "matched",
        },
        {
          label: "Date of Death",
          extractedValue: data.dateOfEvent || data.incidentDate || "",
          formValue: data.dateOfEvent || data.incidentDate || "",
          status: "matched",
        },
        {
          label: "Cause of Death",
          extractedValue:
            data.cause ||
            "Cardiac arrest with underlying heart disease (natural causes)",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Certifying Physician",
          extractedValue: data.attendingPhysicianName || "Dr. Robert Anderson",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Certificate Number",
          extractedValue:
            data.certificateNumber ||
            `DC-${Math.floor(100000 + Math.random() * 900000)}`,
          formValue: null,
          status: "extracted",
        },
      ];
    }

    case "Financial Impact Statement": {
      const businessName =
        data.businessName || data.claimantBusinessName || "Unknown Business";

      const revenueLossRaw =
        data.estimatedDailyRevenueLoss || data.claimedAmount || "";
      const claimedRaw = data.claimedAmount || "";

      const revenueLossNum = parseAmount(revenueLossRaw);
      const claimedNum = parseAmount(claimedRaw);

      let revenueStatus = "extracted";
      if (revenueLossNum !== null && claimedNum !== null) {
        const diffRatio =
          claimedNum === 0
            ? 0
            : Math.abs(revenueLossNum - claimedNum) / claimedNum;
        revenueStatus = diffRatio > 0.25 ? "mismatch" : "matched";
      }

      return [
        {
          label: "Business Name",
          extractedValue: businessName,
          formValue: businessName,
          status: "matched",
        },
        {
          label: "Period Covered",
          extractedValue:
            data.impactPeriod || "2026-02-20 to 2026-03-10 (Claim Period)",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Revenue Loss Claimed",
          extractedValue: formatCurrency(revenueLossRaw),
          formValue: formatCurrency(claimedRaw),
          status: revenueStatus,
        },
        {
          label: "Operating Expenses During Closure",
          extractedValue:
            data.operatingExpenses ||
            "$18,500 (payroll, rent, utilities, insurance)",
          formValue: null,
          status: "extracted",
        },
        {
          label: "Methodology Used",
          extractedValue:
            data.impactMethodology ||
            "Average daily revenue × days closed, adjusted for seasonality",
          formValue: null,
          status: "extracted",
        },
      ];
    }

    // ── GENERIC / SHARED DOCUMENT TYPES (still useful in claims) ──
    case "Driver's License":
      return [
        {
          label: "Full Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched",
        },
        {
          label: "Date of Birth",
          extractedValue: data.dateOfBirth || "",
          formValue: data.dateOfBirth || "",
          status: "matched",
        },
        {
          label: "Address",
          extractedValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          formValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          status: "matched",
        },
        {
          label: "License Number",
          extractedValue:
            "D" + Math.floor(1000000 + Math.random() * 9000000).toString(),
          formValue: null,
          status: "extracted",
        },
        {
          label: "Expiry Date",
          extractedValue: "09/20/2027",
          formValue: null,
          status: "valid",
        },
      ];

    case "Business License":
      return [
        {
          label: "Business Name",
          extractedValue: data.businessName || "Unknown Business",
          formValue: data.businessName || null,
          status: data.businessName ? "matched" : "extracted",
        },
        {
          label: "Business Type",
          extractedValue: data.businessType || "LLC",
          formValue: data.businessType || null,
          status: data.businessType ? "matched" : "extracted",
        },
        {
          label: "License Number",
          extractedValue:
            "LIC" + Math.floor(100000 + Math.random() * 900000).toString(),
          formValue: null,
          status: "extracted",
        },
      ];

    default:
      return [
        {
          label: "Document Type",
          extractedValue: "Unable to classify",
          formValue: null,
          status: "warning",
        },
        {
          label: "Text Extracted",
          extractedValue: "Partial text content detected",
          formValue: null,
          status: "warning",
        },
        {
          label: "Recommendation",
          extractedValue: "Manual review required",
          formValue: null,
          status: "warning",
        },
      ];
  }
};

