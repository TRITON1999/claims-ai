export const documentConfidenceMap = {
  "Accident Report/Police Report": {
    confidence: 93,
    classification: "Incident Report — Official",
  },
  "Repair Estimate": {
    confidence: 88,
    classification: "Financial Document — Repair Quote",
  },
  "Photos of Damage": {
    confidence: 79,
    classification: "Visual Evidence — Damage Photos",
  },
  "Driver's License": {
    confidence: 94,
    classification: "Identity Document",
  },
  "Medical Bills/Invoices": {
    confidence: 91,
    classification: "Medical Document — Billing",
  },
  "Diagnosis Report": {
    confidence: 87,
    classification: "Medical Document — Diagnosis",
  },
  "Prescription Records": {
    confidence: 85,
    classification: "Medical Document — Prescription",
  },
  "Death Certificate": {
    confidence: 96,
    classification: "Legal Document — Death Certificate",
  },
  "Beneficiary ID": {
    confidence: 94,
    classification: "Identity Document",
  },
  "Policy Document": {
    confidence: 90,
    classification: "Insurance Document — Policy",
  },
  "Financial Impact Statement": {
    confidence: 83,
    classification: "Financial Document — Impact Analysis",
  },
  "Business License": {
    confidence: 93,
    classification: "Business Document",
  },
  "Incident Report": {
    confidence: 91,
    classification: "Incident Report",
  },
  "Property Valuation": {
    confidence: 86,
    classification: "Property Document — Valuation",
  },
  "Referral Letter": {
    confidence: 82,
    classification: "Medical Document — Referral",
  },
  "Photos/Evidence": {
    confidence: 77,
    classification: "Visual Evidence",
  },
  "Other / Unclassified": {
    confidence: 42,
    classification: "Unclassified Document",
  },
};

export const getDocumentConfidence = (documentType) => {
  return (
    documentConfidenceMap[documentType] || documentConfidenceMap["Other / Unclassified"]
  );
};

