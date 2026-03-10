export const documentConfidenceMap = {
  "Driver's License": {
    confidence: 94,
    classification: "Identity Document - Driver's License"
  },
  "Vehicle Registration": {
    confidence: 91,
    classification: "Vehicle Document - Registration"
  },
  "Current Insurance Declaration": {
    confidence: 87,
    classification: "Insurance Document - Prior Declaration"
  },
  Property Deed: {
    confidence: 92,
    classification: "Property Document - Title Deed"
  },
  "Home Inspection Report": {
    confidence: 89,
    classification: "Property Document - Inspection Report"
  },
  "Government-issued ID": {
    confidence: 96,
    classification: "Identity Document - Government ID"
  },
  "Medical Records": {
    confidence: 85,
    classification: "Medical Document - Health Records"
  },
  "Income Proof": {
    confidence: 88,
    classification: "Financial Document - Income Verification"
  },
  "Employment Verification": {
    confidence: 90,
    classification: "Employment Document - Verification Letter"
  },
  "Business License": {
    confidence: 93,
    classification: "Business Document - Operating License"
  },
  "Financial Statements": {
    confidence: 86,
    classification: "Financial Document - Business Financials"
  },
  "Other / Unclassified": {
    confidence: 45,
    classification: "Unclassified Document"
  }
};

export const getDocumentConfidence = (documentType) => {
  return (
    documentConfidenceMap[documentType] || documentConfidenceMap["Other / Unclassified"]
  );
};

