export const getExtractedFields = (documentType, applicationData) => {
  const data = applicationData || {};

  switch (documentType) {
    case "Driver's License":
      return [
        {
          label: "Full Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Date of Birth",
          extractedValue: data.dateOfBirth || "",
          formValue: data.dateOfBirth || "",
          status: "matched"
        },
        {
          label: "Address",
          extractedValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          formValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          status: "matched"
        },
        {
          label: "License Number",
          extractedValue:
            "D" + Math.floor(1000000 + Math.random() * 9000000).toString(),
          formValue: null,
          status: "extracted"
        },
        {
          label: "Expiry Date",
          extractedValue: "09/20/2027",
          formValue: null,
          status: "valid"
        }
      ];

    case "Vehicle Registration":
      return [
        {
          label: "Registered Owner",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Vehicle",
          extractedValue: `${data.vehicleYear || ""} ${data.vehicleMake || ""} ${
            data.vehicleModel || ""
          }`.trim(),
          formValue: `${data.vehicleYear || ""} ${data.vehicleMake || ""} ${
            data.vehicleModel || ""
          }`.trim(),
          status: "matched"
        },
        {
          label: "VIN",
          extractedValue: data.vinNumber || "1HGCM82633A004352",
          formValue: data.vinNumber || null,
          status: data.vinNumber ? "matched" : "extracted"
        },
        {
          label: "Registration Status",
          extractedValue: "Active - No Holds",
          formValue: null,
          status: "valid"
        }
      ];

    case "Current Insurance Declaration":
      return [
        {
          label: "Insured Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Carrier",
          extractedValue: data.previousInsurerName || "StateFarm",
          formValue: data.previousInsurerName || null,
          status: data.previousInsurerName ? "matched" : "extracted"
        },
        {
          label: "Coverage Amount",
          extractedValue: data.coverageAmount
            ? `$${Number(data.coverageAmount).toLocaleString()}`
            : "$500,000",
          formValue: data.coverageAmount || null,
          status: data.coverageAmount ? "matched" : "extracted"
        },
        {
          label: "Policy Start Date",
          extractedValue: data.policyStartDate || "2026-04-01",
          formValue: data.policyStartDate || null,
          status: data.policyStartDate ? "matched" : "extracted"
        }
      ];

    case "Property Deed":
      return [
        {
          label: "Owner Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Property Address",
          extractedValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          formValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          status: "matched"
        },
        {
          label: "Property Type",
          extractedValue: data.propertyType || "Single Family",
          formValue: data.propertyType || null,
          status: data.propertyType ? "matched" : "extracted"
        },
        {
          label: "Year Built",
          extractedValue: data.yearBuilt || "2005",
          formValue: data.yearBuilt || null,
          status: data.yearBuilt ? "matched" : "extracted"
        },
        {
          label: "Square Footage",
          extractedValue: data.squareFootage || "2100",
          formValue: data.squareFootage || null,
          status: data.squareFootage ? "matched" : "extracted"
        }
      ];

    case "Home Inspection Report":
      return [
        {
          label: "Inspected Address",
          extractedValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          formValue: `${data.addressLine1 || ""}, ${data.city || ""}, ${
            data.state || ""
          }`.replace(/, ,/g, ","),
          status: "matched"
        },
        {
          label: "Overall Condition",
          extractedValue: "Good - Minor Issues",
          formValue: null,
          status: "valid"
        },
        {
          label: "Safety Concerns",
          extractedValue: "None reported",
          formValue: null,
          status: "valid"
        },
        {
          label: "Recommendation",
          extractedValue: "Suitable for standard homeowners policy",
          formValue: null,
          status: "valid"
        }
      ];

    case "Government-issued ID":
      return [
        {
          label: "Full Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Date of Birth",
          extractedValue: data.dateOfBirth || "",
          formValue: data.dateOfBirth || "",
          status: "matched"
        },
        {
          label: "ID Number",
          extractedValue:
            "ID" + Math.floor(100000000 + Math.random() * 900000000).toString(),
          formValue: null,
          status: "extracted"
        },
        {
          label: "Expiry Date",
          extractedValue: "12/31/2030",
          formValue: null,
          status: "valid"
        }
      ];

    case "Medical Records":
      return [
        {
          label: "Patient Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Pre-existing Conditions",
          extractedValue: (data.healthPreExistingConditions || []).join(", ") ||
            "None reported",
          formValue:
            (data.healthPreExistingConditions || []).join(", ") || null,
          status: data.healthPreExistingConditions?.length
            ? "matched"
            : "extracted"
        },
        {
          label: "Primary Physician",
          extractedValue: data.primaryCarePhysician || "Not specified",
          formValue: data.primaryCarePhysician || null,
          status: data.primaryCarePhysician ? "matched" : "extracted"
        }
      ];

    case "Income Proof":
      return [
        {
          label: "Employee Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Annual Income",
          extractedValue: data.annualIncome
            ? `$${Number(data.annualIncome).toLocaleString()}`
            : "$75,000",
          formValue: data.annualIncome || null,
          status: data.annualIncome ? "matched" : "extracted"
        },
        {
          label: "Income Source",
          extractedValue: "Primary Employment",
          formValue: null,
          status: "valid"
        }
      ];

    case "Employment Verification":
      return [
        {
          label: "Employee Name",
          extractedValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          formValue: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
          status: "matched"
        },
        {
          label: "Employer Name",
          extractedValue: data.businessName || "Current Employer",
          formValue: data.businessName || null,
          status: data.businessName ? "matched" : "extracted"
        },
        {
          label: "Employment Status",
          extractedValue: "Full-time",
          formValue: null,
          status: "valid"
        }
      ];

    case "Business License":
      return [
        {
          label: "Business Name",
          extractedValue: data.businessName || "Unknown Business",
          formValue: data.businessName || null,
          status: data.businessName ? "matched" : "extracted"
        },
        {
          label: "Business Type",
          extractedValue: data.businessType || "LLC",
          formValue: data.businessType || null,
          status: data.businessType ? "matched" : "extracted"
        },
        {
          label: "License Number",
          extractedValue:
            "LIC" + Math.floor(100000 + Math.random() * 900000).toString(),
          formValue: null,
          status: "extracted"
        }
      ];

    case "Financial Statements":
      return [
        {
          label: "Business Name",
          extractedValue: data.businessName || "Unknown Business",
          formValue: data.businessName || null,
          status: data.businessName ? "matched" : "extracted"
        },
        {
          label: "Annual Revenue",
          extractedValue: data.annualRevenue
            ? `$${Number(data.annualRevenue).toLocaleString()}`
            : "$1,200,000",
          formValue: data.annualRevenue || null,
          status: data.annualRevenue ? "matched" : "extracted"
        },
        {
          label: "Net Income",
          extractedValue: "$320,000",
          formValue: null,
          status: "valid"
        }
      ];

    default:
      return [
        {
          label: "Document Type",
          extractedValue: "Unable to classify",
          formValue: null,
          status: "warning"
        },
        {
          label: "Text Extracted",
          extractedValue: "Partial text content detected",
          formValue: null,
          status: "warning"
        },
        {
          label: "Recommendation",
          extractedValue: "Manual review required",
          formValue: null,
          status: "warning"
        }
      ];
  }
};

