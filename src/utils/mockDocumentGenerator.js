const typeDocMap = {
  Auto: [
    {
      fileName: "driver_license_front.pdf",
      size: "2.4 MB",
      type: "Driver's License"
    },
    {
      fileName: "vehicle_registration_2024.pdf",
      size: "1.1 MB",
      type: "Vehicle Registration"
    },
    {
      fileName: "prior_insurance_declaration.pdf",
      size: "890 KB",
      type: "Current Insurance Declaration"
    }
  ],
  Home: [
    {
      fileName: "property_deed_main_st.pdf",
      size: "3.2 MB",
      type: "Property Deed"
    },
    {
      fileName: "home_inspection_feb2026.pdf",
      size: "5.7 MB",
      type: "Home Inspection Report"
    },
    {
      fileName: "homeowners_insurance_dec.pdf",
      size: "1.3 MB",
      type: "Current Insurance Declaration"
    }
  ],
  Life: [
    {
      fileName: "government_id_scan.pdf",
      size: "1.9 MB",
      type: "Government-issued ID"
    },
    {
      fileName: "medical_records_summary.pdf",
      size: "4.6 MB",
      type: "Medical Records"
    },
    {
      fileName: "income_proof_paystubs.pdf",
      size: "2.1 MB",
      type: "Income Proof"
    }
  ],
  Health: [
    {
      fileName: "government_id_health.pdf",
      size: "1.6 MB",
      type: "Government-issued ID"
    },
    {
      fileName: "health_records_recent.pdf",
      size: "4.2 MB",
      type: "Medical Records"
    },
    {
      fileName: "employment_verification_letter.pdf",
      size: "950 KB",
      type: "Employment Verification"
    }
  ],
  Commercial: [
    {
      fileName: "business_license_2026.pdf",
      size: "2.8 MB",
      type: "Business License"
    },
    {
      fileName: "financial_statements_2025.pdf",
      size: "6.4 MB",
      type: "Financial Statements"
    },
    {
      fileName: "owner_government_id.pdf",
      size: "1.5 MB",
      type: "Government-issued ID"
    }
  ]
};

export const mockApplicantData = {
  "APP-1042": {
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
    squareFootage: "2100"
  }
};

export const generateMockDocuments = (application) => {
  if (!application) return [];
  return typeDocMap[application.type] || typeDocMap.Auto;
};

