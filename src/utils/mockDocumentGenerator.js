const typeDocMap = {
  // Auto collision and vehicle-related claims
  Auto: [
    {
      fileName: "auto_accident_report.pdf",
      size: "3.0 MB",
      type: "Accident Report/Police Report",
    },
    {
      fileName: "auto_repair_estimate.pdf",
      size: "1.6 MB",
      type: "Repair Estimate",
    },
    {
      fileName: "auto_damage_photos.jpg",
      size: "4.8 MB",
      type: "Photos of Damage",
    },
    {
      fileName: "driver_license_front.pdf",
      size: "2.1 MB",
      type: "Driver's License",
    },
  ],

  // Home / property damage claims
  "Home/Property": [
    {
      fileName: "property_incident_report.pdf",
      size: "2.5 MB",
      type: "Incident Report",
    },
    {
      fileName: "property_damage_photos.jpg",
      size: "6.2 MB",
      type: "Photos of Damage",
    },
    {
      fileName: "restoration_repair_estimate.pdf",
      size: "2.0 MB",
      type: "Repair Estimate",
    },
    {
      fileName: "property_policy_document.pdf",
      size: "1.4 MB",
      type: "Policy Document",
    },
  ],

  // Health / medical expense claims
  "Health/Medical": [
    {
      fileName: "hospital_bill_itemized.pdf",
      size: "1.9 MB",
      type: "Medical Bills/Invoices",
    },
    {
      fileName: "diagnosis_report.pdf",
      size: "1.6 MB",
      type: "Diagnosis Report",
    },
    {
      fileName: "prescription_records.pdf",
      size: "0.7 MB",
      type: "Prescription Records",
    },
    {
      fileName: "referral_letter_primary_care.pdf",
      size: "0.6 MB",
      type: "Referral Letter",
    },
  ],

  // Life insurance / death benefit claims
  Life: [
    {
      fileName: "death_certificate.pdf",
      size: "1.2 MB",
      type: "Death Certificate",
    },
    {
      fileName: "beneficiary_id.pdf",
      size: "1.4 MB",
      type: "Beneficiary ID",
    },
    {
      fileName: "life_policy_document.pdf",
      size: "3.1 MB",
      type: "Policy Document",
    },
  ],

  // Commercial liability and business interruption claims
  Commercial: [
    {
      fileName: "business_incident_report.pdf",
      size: "3.3 MB",
      type: "Incident Report",
    },
    {
      fileName: "financial_impact_statement.pdf",
      size: "2.8 MB",
      type: "Financial Impact Statement",
    },
    {
      fileName: "business_photos_evidence.jpg",
      size: "5.4 MB",
      type: "Photos/Evidence",
    },
    {
      fileName: "business_license_2026.pdf",
      size: "2.8 MB",
      type: "Business License",
    },
  ],
};

export const mockApplicantData = {
  // Example claim-aligned mock data (kept for potential future use)
  "CLM-1042": {
    firstName: "Sarah",
    lastName: "Johnson",
    dateOfBirth: "01/15/1990",
    addressLine1: "123 Oak Street",
    city: "Portland",
    state: "OR",
    vehicleMake: "Toyota",
    vehicleModel: "Camry",
    vehicleYear: "2022",
    vinNumber: "1HGCM82633A004352",
    propertyType: "Single Family",
    yearBuilt: "2005",
    squareFootage: "2100",
  },
};

export const generateMockDocuments = (claim) => {
  if (!claim) return [];

  // Prefer explicit policyType (for new claims) and fall back to nested data
  const policyType =
    claim.policyType || claim.claimantInfo?.policyType || null;

  if (!policyType) {
    return typeDocMap.Auto;
  }

  return typeDocMap[policyType] || typeDocMap.Auto;
};


