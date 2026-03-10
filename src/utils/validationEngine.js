// validationEngine.js
// Core validation logic for the First Validation Layer

import { calculateAge } from "./formatters";

const normalizeString = (value) =>
  typeof value === "string" ? value.trim() : value ?? "";

const isPresent = (value) =>
  value !== null &&
  value !== undefined &&
  (typeof value !== "string" || value.trim() !== "");

const buildCheck = ({
  id,
  label,
  value,
  status,
  severity = "medium",
  message = "",
}) => ({
  id,
  label,
  value: value ?? "",
  status, // "passed" | "missing" | "warning" | "mismatch"
  severity, // "low" | "medium" | "high" | "critical"
  message,
});

export const validatePersonalInfo = (application) => {
  const personal = application.personalInfo || {};

  const firstName = normalizeString(personal.firstName || application.firstName);
  const lastName = normalizeString(personal.lastName || application.lastName);
  const dateOfBirth =
    personal.dateOfBirth || application.dateOfBirth || personal.dob || "";
  const email = normalizeString(personal.email || application.email);
  const phone = normalizeString(personal.phone || application.phone);
  const addressLine1 =
    normalizeString(personal.addressLine1 || application.addressLine1) || "";
  const city = normalizeString(personal.city || application.city);
  const state = normalizeString(personal.state || application.state);
  const zipCode = normalizeString(personal.zipCode || application.zipCode);

  // SSN may come from nested or top-level override
  const ssnLast4 =
    normalizeString(personal.ssnLast4) ||
    normalizeString(application.ssnLast4 || "");

  const checks = [];

  checks.push(
    buildCheck({
      id: "firstName",
      label: "First Name",
      value: firstName,
      status: isPresent(firstName) ? "passed" : "missing",
      severity: "high",
      message: isPresent(firstName)
        ? ""
        : "First name is required for identification.",
    })
  );

  checks.push(
    buildCheck({
      id: "lastName",
      label: "Last Name",
      value: lastName,
      status: isPresent(lastName) ? "passed" : "missing",
      severity: "high",
      message: isPresent(lastName)
        ? ""
        : "Last name is required for identification.",
    })
  );

  // DOB + age sanity check
  const ageFromDob = calculateAge(dateOfBirth);
  let dobStatus = "passed";
  let dobMessage = "";
  let dobSeverity = "medium";
  if (!isPresent(dateOfBirth)) {
    dobStatus = "missing";
    dobSeverity = "critical";
    dobMessage = "Date of birth is required for eligibility checks.";
  } else if (ageFromDob != null && (ageFromDob < 18 || ageFromDob > 90)) {
    dobStatus = "warning";
    dobSeverity = "high";
    dobMessage = "Age is outside the typical eligible range.";
  }

  checks.push(
    buildCheck({
      id: "dateOfBirth",
      label: "Date of Birth",
      value: dateOfBirth,
      status: dobStatus,
      severity: dobSeverity,
      message: dobMessage,
    })
  );

  // Email basic presence + format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let emailStatus = "passed";
  let emailMessage = "";
  if (!isPresent(email)) {
    emailStatus = "missing";
    emailMessage = "Email is required for communication.";
  } else if (!emailRegex.test(email)) {
    emailStatus = "warning";
    emailMessage = "Email format looks unusual.";
  }

  checks.push(
    buildCheck({
      id: "email",
      label: "Email Address",
      value: email,
      status: emailStatus,
      severity: emailStatus === "missing" ? "high" : "medium",
      message: emailMessage,
    })
  );

  // Phone basic presence
  checks.push(
    buildCheck({
      id: "phone",
      label: "Phone Number",
      value: phone,
      status: isPresent(phone) ? "passed" : "missing",
      severity: isPresent(phone) ? "medium" : "high",
      message: isPresent(phone)
        ? ""
        : "Phone number is recommended for time-sensitive follow-up.",
    })
  );

  // Mailing address
  const fullAddress = [addressLine1, city, state, zipCode]
    .filter(Boolean)
    .join(", ");
  const addressComplete =
    isPresent(addressLine1) &&
    isPresent(city) &&
    isPresent(state) &&
    isPresent(zipCode);

  checks.push(
    buildCheck({
      id: "address",
      label: "Mailing Address",
      value: fullAddress,
      status: addressComplete ? "passed" : "missing",
      severity: addressComplete ? "medium" : "high",
      message: addressComplete
        ? ""
        : "Full mailing address is required for policy documents.",
    })
  );

  // SSN (last 4) — critical
  let ssnStatus = "passed";
  let ssnMessage = "";
  let ssnSeverity = "critical";
  if (!isPresent(ssnLast4)) {
    ssnStatus = "missing";
    ssnMessage = "Last 4 digits of SSN are required for identity verification.";
  } else if (ssnLast4.length !== 4 || !/^\d{4}$/.test(ssnLast4)) {
    ssnStatus = "warning";
    ssnSeverity = "high";
    ssnMessage = "SSN should be 4 digits.";
  }

  checks.push(
    buildCheck({
      id: "ssnLast4",
      label: "SSN (Last 4)",
      value: ssnLast4 ? `****${ssnLast4}` : "",
      status: ssnStatus,
      severity: ssnSeverity,
      message: ssnMessage,
    })
  );

  return {
    id: "personal",
    name: "Personal Information",
    checks,
  };
};

export const validateTypeSpecificFields = (application) => {
  const insurance = application.insuranceDetails || {};
  const type = insurance.insuranceType || application.type || "";

  const checks = [];

  if (type === "Auto") {
    const vin =
      normalizeString(insurance.vinNumber) ||
      normalizeString(application.vinNumber || "");
    const vehicleYear = normalizeString(insurance.vehicleYear || "");

    let vinStatus = "passed";
    let vinMessage = "";
    if (!isPresent(vin)) {
      vinStatus = "missing";
      vinMessage = "Vehicle VIN is required for auto policies.";
    } else if (!/^[A-HJ-NPR-Z0-9]{11,17}$/i.test(vin)) {
      vinStatus = "mismatch";
      vinMessage = "VIN format looks invalid. Please double-check.";
    }

    checks.push(
      buildCheck({
        id: "vinNumber",
        label: "VIN Number",
        value: vin,
        status: vinStatus,
        severity: vinStatus === "missing" ? "critical" : "high",
        message: vinMessage,
      })
    );

    checks.push(
      buildCheck({
        id: "vehicleYear",
        label: "Vehicle Year",
        value: vehicleYear,
        status: isPresent(vehicleYear) ? "passed" : "missing",
        severity: isPresent(vehicleYear) ? "medium" : "high",
        message: isPresent(vehicleYear)
          ? ""
          : "Vehicle year helps determine eligibility and pricing.",
      })
    );
  } else if (type === "Home") {
    const yearBuilt = normalizeString(insurance.yearBuilt || "");
    const hasSecuritySystem = insurance.hasSecuritySystem != null
      ? insurance.hasSecuritySystem
      : application.hasSecuritySystem;

    let yearStatus = "passed";
    let yearMessage = "";
    if (!isPresent(yearBuilt)) {
      yearStatus = "missing";
      yearMessage = "Year built is required for property risk evaluation.";
    } else {
      const yearNum = parseInt(yearBuilt, 10);
      if (yearNum && yearNum < 1950) {
        yearStatus = "warning";
        yearMessage =
          "Older properties may require additional underwriting review.";
      }
    }

    checks.push(
      buildCheck({
        id: "yearBuilt",
        label: "Year Built",
        value: yearBuilt,
        status: yearStatus,
        severity: yearStatus === "missing" ? "high" : "medium",
        message: yearMessage,
      })
    );

    let securityStatus = "passed";
    let securityMessage = "";
    let securitySeverity = "medium";
    if (hasSecuritySystem == null) {
      securityStatus = "missing";
      securitySeverity = "medium";
      securityMessage = "Security system information is recommended.";
    }

    checks.push(
      buildCheck({
        id: "hasSecuritySystem",
        label: "Security System",
        value:
          hasSecuritySystem == null
            ? ""
            : hasSecuritySystem
            ? "Yes"
            : "No",
        status: securityStatus,
        severity: securitySeverity,
        message: securityMessage,
      })
    );
  } else if (type === "Life") {
    const smokerStatus =
      insurance.smokerStatus != null ? insurance.smokerStatus : application.smokerStatus;
    const tobaccoUse =
      insurance.tobaccoUse != null ? insurance.tobaccoUse : application.tobaccoUse;

    let smokerStatusText = "";
    if (smokerStatus != null) {
      smokerStatusText = smokerStatus ? "Smoker" : "Non-Smoker";
    }

    let smokerCheckStatus = "passed";
    let smokerMessage = "";
    let smokerSeverity = "medium";
    if (smokerStatus == null) {
      smokerCheckStatus = "missing";
      smokerSeverity = "high";
      smokerMessage =
        "Smoker status is required for life insurance underwriting.";
    } else if (smokerStatus === true) {
      smokerCheckStatus = "warning";
      smokerSeverity = "high";
      smokerMessage = "Smoking status may impact premiums and eligibility.";
    }

    checks.push(
      buildCheck({
        id: "smokerStatus",
        label: "Smoker Status",
        value: smokerStatusText,
        status: smokerCheckStatus,
        severity: smokerSeverity,
        message: smokerMessage,
      })
    );

    let tobaccoStatus = "passed";
    let tobaccoMessage = "";
    if (tobaccoUse == null) {
      tobaccoStatus = "missing";
      tobaccoMessage =
        "Tobacco use information is recommended for more accurate pricing.";
    }

    checks.push(
      buildCheck({
        id: "tobaccoUse",
        label: "Tobacco Use",
        value:
          tobaccoUse == null
            ? ""
            : tobaccoUse
            ? "Uses Tobacco"
            : "No Tobacco Use",
        status: tobaccoStatus,
        severity: tobaccoStatus === "missing" ? "medium" : "low",
        message: tobaccoMessage,
      })
    );
  }

  return checks;
};

export const validateInsuranceDetails = (application) => {
  const insurance = application.insuranceDetails || {};
  const checks = [];

  const insuranceType =
    normalizeString(insurance.insuranceType || application.type || "");
  checks.push(
    buildCheck({
      id: "insuranceType",
      label: "Insurance Type",
      value: insuranceType,
      status: isPresent(insuranceType) ? "passed" : "missing",
      severity: isPresent(insuranceType) ? "high" : "critical",
      message: isPresent(insuranceType)
        ? ""
        : "Insurance type is required to determine coverage rules.",
    })
  );

  const coverageAmount = normalizeString(insurance.coverageAmount || "");
  let coverageStatus = "passed";
  let coverageMessage = "";
  if (!isPresent(coverageAmount)) {
    coverageStatus = "missing";
    coverageMessage = "Coverage amount is required.";
  } else {
    const coverageNum = parseInt(coverageAmount.replace(/[^0-9]/g, ""), 10);
    if (coverageNum && coverageNum < 10000) {
      coverageStatus = "warning";
      coverageMessage = "Coverage amount is unusually low.";
    }
  }
  checks.push(
    buildCheck({
      id: "coverageAmount",
      label: "Coverage Amount",
      value: coverageAmount,
      status: coverageStatus,
      severity: coverageStatus === "missing" ? "high" : "medium",
      message: coverageMessage,
    })
  );

  const policyStartDate =
    insurance.policyStartDate || application.policyStartDate || "";
  checks.push(
    buildCheck({
      id: "policyStartDate",
      label: "Policy Start Date",
      value: policyStartDate,
      status: isPresent(policyStartDate) ? "passed" : "missing",
      severity: isPresent(policyStartDate) ? "medium" : "high",
      message: isPresent(policyStartDate)
        ? ""
        : "Policy start date is required for effective coverage.",
    })
  );

  const paymentFrequency = normalizeString(insurance.paymentFrequency || "");
  checks.push(
    buildCheck({
      id: "paymentFrequency",
      label: "Payment Frequency",
      value: paymentFrequency,
      status: isPresent(paymentFrequency) ? "passed" : "missing",
      severity: isPresent(paymentFrequency) ? "medium" : "medium",
      message: isPresent(paymentFrequency)
        ? ""
        : "Payment frequency helps set up billing correctly.",
    })
  );

  // Type-specific checks
  const typeSpecificChecks = validateTypeSpecificFields(application);
  checks.push(...typeSpecificChecks);

  return {
    id: "insurance",
    name: "Insurance Details",
    checks,
  };
};

export const validateDocuments = (application) => {
  const documents = application.documents || [];
  const checks = [];

  const hasAnyDocuments = documents.length > 0;
  checks.push(
    buildCheck({
      id: "requiredDocuments",
      label: "Required Documents Uploaded",
      value: hasAnyDocuments ? `${documents.length} document(s)` : "",
      status: hasAnyDocuments ? "passed" : "missing",
      severity: hasAnyDocuments ? "high" : "critical",
      message: hasAnyDocuments
        ? ""
        : "At least one supporting document is required.",
    })
  );

  const lowConfidenceDocs = documents.filter(
    (doc) => doc.confidence != null && doc.confidence < 80
  );
  checks.push(
    buildCheck({
      id: "classificationConfidence",
      label: "Document Classification Confidence",
      value: documents.length
        ? `${documents.length - lowConfidenceDocs.length} high-confidence, ${lowConfidenceDocs.length} lower-confidence`
        : "",
      status:
        documents.length === 0
          ? "missing"
          : lowConfidenceDocs.length > 0
          ? "warning"
          : "passed",
      severity:
        documents.length === 0
          ? "high"
          : lowConfidenceDocs.length > 0
          ? "medium"
          : "low",
      message:
        documents.length === 0
          ? "No documents provided."
          : lowConfidenceDocs.length > 0
          ? "Some documents have lower classification confidence."
          : "",
    })
  );

  // Expiry and consistency are simulated based on available fields
  checks.push(
    buildCheck({
      id: "documentExpiry",
      label: "Document Expiry Dates",
      value: "No obvious expiry issues detected",
      status: "passed",
      severity: "low",
      message: "",
    })
  );

  const applicantName =
    (application.personalInfo &&
      `${application.personalInfo.firstName || ""} ${
        application.personalInfo.lastName || ""
      }`.trim()) ||
    normalizeString(application.name || "");

  const nameInDocs = documents.some((doc) =>
    (doc.fileName || "").toLowerCase().includes(
      (application.personalInfo?.lastName || application.name || "")
        .toString()
        .split(" ")[0]
        .toLowerCase()
    )
  );

  checks.push(
    buildCheck({
      id: "documentFormConsistency",
      label: "Document-Form Data Consistency",
      value: applicantName,
      status: documents.length === 0 ? "missing" : nameInDocs ? "passed" : "warning",
      severity: documents.length === 0 ? "high" : nameInDocs ? "low" : "medium",
      message:
        documents.length === 0
          ? "Cannot verify consistency without documents."
          : nameInDocs
          ? ""
          : "Could not confidently match applicant name in uploaded documents.",
    })
  );

  return {
    id: "documents",
    name: "Document Verification",
    checks,
  };
};

export const validateCrossReferences = (application) => {
  const personal = application.personalInfo || {};
  const insurance = application.insuranceDetails || {};

  const fullNameForm = `${personal.firstName || ""} ${
    personal.lastName || ""
  }`.trim();
  const policyHolder = normalizeString(insurance.policyHolder || application.name);

  const addressForm = [
    personal.addressLine1,
    personal.city,
    personal.state,
    personal.zipCode,
  ]
    .filter(Boolean)
    .join(", ");

  const addressPolicy = [
    insurance.propertyAddressLine1,
    insurance.propertyCity,
    insurance.propertyState,
    insurance.propertyZipCode,
  ]
    .filter(Boolean)
    .join(", ");

  const checks = [];

  checks.push(
    buildCheck({
      id: "nameConsistency",
      label: "Name Consistency Across Documents",
      value: fullNameForm || policyHolder,
      status:
        fullNameForm && policyHolder && fullNameForm !== policyHolder
          ? "mismatch"
          : isPresent(fullNameForm || policyHolder)
          ? "passed"
          : "missing",
      severity:
        fullNameForm && policyHolder && fullNameForm !== policyHolder
          ? "high"
          : isPresent(fullNameForm || policyHolder)
          ? "medium"
          : "high",
      message:
        fullNameForm && policyHolder && fullNameForm !== policyHolder
          ? "Applicant name differs from policy holder name."
          : "",
    })
  );

  checks.push(
    buildCheck({
      id: "addressConsistency",
      label: "Address Consistency",
      value: addressForm || addressPolicy,
      status:
        addressForm && addressPolicy && addressForm !== addressPolicy
          ? "warning"
          : isPresent(addressForm || addressPolicy)
          ? "passed"
          : "missing",
      severity:
        addressForm && addressPolicy && addressForm !== addressPolicy
          ? "medium"
          : isPresent(addressForm || addressPolicy)
          ? "medium"
          : "medium",
      message:
        addressForm && addressPolicy && addressForm !== addressPolicy
          ? "Mailing address differs from insured property address."
          : "",
    })
  );

  checks.push(
    buildCheck({
      id: "dobConsistency",
      label: "Date of Birth Consistency",
      value: personal.dateOfBirth || application.dateOfBirth || "",
      status: isPresent(personal.dateOfBirth || application.dateOfBirth)
        ? "passed"
        : "missing",
      severity: isPresent(personal.dateOfBirth || application.dateOfBirth)
        ? "low"
        : "medium",
      message: "",
    })
  );

  const insuranceType =
    normalizeString(insurance.insuranceType || application.type || "");
  const docs = application.documents || [];
  const typeMatchesDocs =
    insuranceType &&
    docs.some((doc) =>
      (doc.type || "").toLowerCase().includes(insuranceType.toLowerCase())
    );

  checks.push(
    buildCheck({
      id: "insuranceTypeVsDocs",
      label: "Insurance Type vs Document Match",
      value: insuranceType,
      status:
        docs.length === 0
          ? "missing"
          : typeMatchesDocs
          ? "passed"
          : "warning",
      severity:
        docs.length === 0 ? "high" : typeMatchesDocs ? "low" : "medium",
      message:
        docs.length === 0
          ? "No documents available to verify insurance type."
          : typeMatchesDocs
          ? ""
          : "Uploaded documents do not clearly match the selected insurance type.",
    })
  );

  return {
    id: "crossReference",
    name: "Cross-Reference Checks",
    checks,
  };
};

export const validateRegulatory = (application) => {
  const personal = application.personalInfo || {};
  const insurance = application.insuranceDetails || {};

  const insuranceType =
    normalizeString(insurance.insuranceType || application.type || "");
  const coverageAmountStr = normalizeString(insurance.coverageAmount || "");
  const coverageAmount = coverageAmountStr
    ? parseInt(coverageAmountStr.replace(/[^0-9]/g, ""), 10)
    : null;

  const dob = personal.dateOfBirth || application.dateOfBirth || "";
  const age = calculateAge(dob);

  const checks = [];

  // Minimum age requirement
  let ageStatus = "passed";
  let ageMessage = "";
  if (!dob) {
    ageStatus = "missing";
    ageMessage = "Date of birth is required to verify minimum age.";
  } else if (age != null && age < 18) {
    ageStatus = "mismatch";
    ageMessage = "Applicant appears to be under the minimum age requirement.";
  }

  checks.push(
    buildCheck({
      id: "minimumAge",
      label: "Minimum Age Requirement",
      value: age != null ? `${age} years` : "",
      status: ageStatus,
      severity:
        ageStatus === "mismatch"
          ? "critical"
          : ageStatus === "missing"
          ? "high"
          : "medium",
      message: ageMessage,
    })
  );

  // Coverage limits within range (simulated per type)
  let coverageStatus = "passed";
  let coverageMessage = "";
  if (coverageAmount == null) {
    coverageStatus = "missing";
    coverageMessage = "Coverage amount is required for limit checks.";
  } else if (insuranceType === "Auto" && coverageAmount > 250000) {
    coverageStatus = "warning";
    coverageMessage = "Coverage amount is above typical auto limits.";
  } else if (insuranceType === "Home" && coverageAmount > 2000000) {
    coverageStatus = "warning";
    coverageMessage = "Coverage amount is unusually high for home policies.";
  }

  checks.push(
    buildCheck({
      id: "coverageLimits",
      label: "Coverage Limits Within Range",
      value: coverageAmountStr,
      status: coverageStatus,
      severity:
        coverageStatus === "missing"
          ? "high"
          : coverageStatus === "warning"
          ? "medium"
          : "medium",
      message: coverageMessage,
    })
  );

  // Required disclosures present (simple simulated boolean)
  const disclosuresAccepted =
    insurance.disclosuresAccepted != null
      ? insurance.disclosuresAccepted
      : application.disclosuresAccepted;

  let disclosuresStatus = "passed";
  let disclosuresMessage = "";
  if (disclosuresAccepted == null) {
    disclosuresStatus = "missing";
    disclosuresMessage =
      "Regulatory disclosures acknowledgment is required before approval.";
  } else if (disclosuresAccepted === false) {
    disclosuresStatus = "mismatch";
    disclosuresMessage =
      "Applicant has not accepted required disclosures. Cannot auto-approve.";
  }

  checks.push(
    buildCheck({
      id: "requiredDisclosures",
      label: "Required Disclosures Present",
      value:
        disclosuresAccepted == null
          ? ""
          : disclosuresAccepted
          ? "Accepted"
          : "Not Accepted",
      status: disclosuresStatus,
      severity:
        disclosuresStatus === "mismatch"
          ? "critical"
          : disclosuresStatus === "missing"
          ? "high"
          : "medium",
      message: disclosuresMessage,
    })
  );

  // State-specific requirements (simple check on presence of state)
  const state = personal.state || application.state || "";
  checks.push(
    buildCheck({
      id: "stateSpecific",
      label: "State-Specific Requirements",
      value: state,
      status: isPresent(state) ? "passed" : "missing",
      severity: isPresent(state) ? "medium" : "medium",
      message: isPresent(state)
        ? ""
        : "State is required to determine jurisdiction-specific rules.",
    })
  );

  return {
    id: "regulatory",
    name: "Basic Regulatory Checks",
    checks,
  };
};

/**
 * Runs all validation checks on an application and returns structured results.
 * @param {Object} application - The full application object from global state
 * @returns {Object} - Categorized validation results
 */
export const runValidation = (application) => {
  const results = {
    personal: validatePersonalInfo(application),
    insurance: validateInsuranceDetails(application),
    documents: validateDocuments(application),
    crossReference: validateCrossReferences(application),
    regulatory: validateRegulatory(application),
  };

  // Calculate overall summary
  const allChecks = Object.values(results).flatMap((cat) => cat.checks);
  const passed = allChecks.filter((c) => c.status === "passed").length;
  const failed = allChecks.filter((c) => c.status === "missing").length;
  const warnings = allChecks.filter((c) => c.status === "warning").length;
  const mismatches = allChecks.filter((c) => c.status === "mismatch").length;

  results.summary = {
    totalChecks: allChecks.length,
    passed,
    failed,
    warnings,
    mismatches,
    overallStatus:
      failed > 0
        ? "action_required"
        : warnings > 0
        ? "review_recommended"
        : "all_clear",
    completenessScore:
      allChecks.length > 0
        ? Math.round((passed / allChecks.length) * 100)
        : 0,
  };

  return results;
};

