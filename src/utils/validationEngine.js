// validationEngine.js
// Core validation logic for the Policy & Claim Validation layer

import { calculateAge } from "./formatters";
import { mockPolicies } from "../data/mockPolicies";

const normalizeString = (value) =>
  typeof value === "string" ? value.trim() : value ?? "";

const isPresent = (value) =>
  value !== null &&
  value !== undefined &&
  (typeof value !== "string" || value.trim() !== "");

const parseMoney = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return value;
  const cleaned = String(value).replace(/[^0-9.-]/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
};

const toDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const diffInDays = (start, end) => {
  if (!start || !end) return null;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((end.getTime() - start.getTime()) / msPerDay);
};

const getPolicyForClaim = (claim) => {
  const policyNumber =
    claim.policyNumber || claim.claimantInfo?.policyNumber || "";
  if (!policyNumber) return { policyNumber: "", policy: null };
  return { policyNumber, policy: mockPolicies[policyNumber] || null };
};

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

// ── Category 1: Claimant Information ────────────────────────────────────────

export const validateClaimantInformation = (claim) => {
  const claimant = claim.claimantInfo || {};

  const firstName = normalizeString(claimant.firstName);
  const lastName = normalizeString(claimant.lastName);
  const fullName = `${firstName} ${lastName}`.trim();
  const dateOfBirth = claimant.dateOfBirth || "";
  const email = normalizeString(claimant.email);
  const phone = normalizeString(claimant.phone);
  const addressLine1 = normalizeString(claimant.addressLine1 || "");
  const city = normalizeString(claimant.city);
  const state = normalizeString(claimant.state);
  const zipCode = normalizeString(claimant.zipCode);
  const ssnLast4 = normalizeString(claimant.ssnLast4 || "");
  const { policyNumber, policy } = getPolicyForClaim(claim);

  const checks = [];

  // Name + DOB + contact info
  checks.push(
    buildCheck({
      id: "firstName",
      label: "First Name",
      value: firstName,
      status: isPresent(firstName) ? "passed" : "missing",
      severity: "high",
      message: isPresent(firstName)
        ? ""
        : "First name is required for claimant identification.",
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
        : "Last name is required for claimant identification.",
    })
  );

  const ageFromDob = calculateAge(dateOfBirth);
  let dobStatus = "passed";
  let dobMessage = "";
  let dobSeverity = "medium";
  if (!isPresent(dateOfBirth)) {
    dobStatus = "missing";
    dobSeverity = "critical";
    dobMessage = "Date of birth is required for eligibility and KYC checks.";
  } else if (ageFromDob != null && (ageFromDob < 18 || ageFromDob > 90)) {
    dobStatus = "warning";
    dobSeverity = "high";
    dobMessage = "Age is outside the typical insured range.";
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
    emailMessage = "Email is required for claim communication.";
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
        : "Full mailing address is required for policy and claim correspondence.",
    })
  );

  // SSN (last 4) — critical
  let ssnStatus = "passed";
  let ssnMessage = "";
  let ssnSeverity = "critical";
  if (!isPresent(ssnLast4)) {
    ssnStatus = "missing";
    ssnMessage =
      "Last 4 digits of SSN are required for identity verification (KYC).";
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

  // Policy number format + claimant vs policyholder match
  const policyFormatOk =
    !!policyNumber && /^POL-\d{4}-\d{6}$/.test(policyNumber);

  let policyNumberStatus = "passed";
  let policyNumberMessage = "";
  if (!policyNumber) {
    policyNumberStatus = "missing";
    policyNumberMessage = "Policy number is required to validate coverage.";
  } else if (!policyFormatOk) {
    policyNumberStatus = "warning";
    policyNumberMessage = "Policy number format looks unusual.";
  } else if (!policy) {
    policyNumberStatus = "mismatch";
    policyNumberMessage =
      "Policy number not found in simulated policy records.";
  }

  checks.push(
    buildCheck({
      id: "policyNumber",
      label: "Policy Number",
      value: policyNumber,
      status: policyNumberStatus,
      severity:
        policyNumberStatus === "mismatch"
          ? "critical"
          : policyNumberStatus === "missing"
          ? "high"
          : "medium",
      message: policyNumberMessage,
    })
  );

  let holderStatus = "passed";
  let holderMessage = "";
  if (!policy) {
    holderStatus = "missing";
    holderMessage = "Cannot verify policyholder without a valid policy.";
  } else if (!fullName) {
    holderStatus = "missing";
    holderMessage =
      "Claimant name is required to verify they match the policyholder.";
  } else if (
    fullName.toLowerCase() !== policy.holder.toLowerCase()
  ) {
    holderStatus = "mismatch";
    holderMessage = `Claimant (${fullName}) does not match policyholder on file (${policy.holder}).`;
  }

  checks.push(
    buildCheck({
      id: "claimantMatchesPolicyholder",
      label: "Claimant Matches Policyholder",
      value: policy && fullName ? `${fullName} vs ${policy.holder}` : "",
      status: holderStatus,
      severity:
        holderStatus === "mismatch"
          ? "critical"
          : holderStatus === "missing"
          ? "high"
          : "medium",
      message: holderMessage,
    })
  );

  return {
    id: "personal",
    name: "Claimant Information",
    checks,
  };
};

// ── Category 2: Policy Verification ────────────────────────────────────────

export const validatePolicyVerification = (claim) => {
  const { policyNumber, policy } = getPolicyForClaim(claim);
  const incident = claim.incidentDetails || {};

  const claimedAmount =
    parseMoney(claim.claimedAmount ?? incident.claimedAmount) ?? 0;
  const incidentType = incident.incidentType || incident.claimType || "";

  const incidentDate =
    toDate(incident.incidentDate || incident.dateOfService || incident.dateOfEvent);
  const filedDate = toDate(claim.date);

  const policyStart = policy ? toDate(policy.startDate) : null;
  const policyEnd = policy ? toDate(policy.endDate) : null;
  const today = new Date();

  const checks = [];

  // Policy number exists in mockPolicies
  let policyNumberStatus = "passed";
  let policyNumberMessage = "";
  if (!policyNumber) {
    policyNumberStatus = "missing";
    policyNumberMessage = "Policy number is required to verify coverage.";
  } else if (!policy) {
    policyNumberStatus = "mismatch";
    policyNumberMessage =
      "Policy number not found in simulated policy database.";
  }

  checks.push(
    buildCheck({
      id: "policyNumberValid",
      label: "Policy Number Valid",
      value: policyNumber,
      status: policyNumberStatus,
      severity:
        policyNumberStatus === "mismatch"
          ? "critical"
          : policyNumberStatus === "missing"
          ? "high"
          : "medium",
      message: policyNumberMessage,
    })
  );

  // Policy status active
  let statusStatus = "passed";
  let statusMessage = "";
  const policyStatus = policy?.status || "";
  if (!policy) {
    statusStatus = "missing";
    statusMessage = "Cannot verify policy status without a valid policy.";
  } else if (policyStatus !== "Active") {
    statusStatus = "mismatch";
    statusMessage = `Policy status is ${policyStatus}, not Active.`;
  }

  checks.push(
    buildCheck({
      id: "policyStatusActive",
      label: "Policy Status Active",
      value: policyStatus,
      status: statusStatus,
      severity:
        statusStatus === "mismatch"
          ? "critical"
          : statusStatus === "missing"
          ? "high"
          : "medium",
      message: statusMessage,
    })
  );

  // Policy not expired (based on today's date)
  let expiryStatus = "passed";
  let expiryMessage = "";
  if (!policy || !policyStart || !policyEnd) {
    expiryStatus = "missing";
    expiryMessage =
      "Cannot confirm policy expiry without start and end dates.";
  } else if (today < policyStart || today > policyEnd) {
    expiryStatus = "mismatch";
    expiryMessage = `Policy is not active as of today (${today
      .toISOString()
      .slice(0, 10)}).`;
  }

  checks.push(
    buildCheck({
      id: "policyNotExpired",
      label: "Policy Not Expired",
      value:
        policy && policyStart && policyEnd
          ? `${policyStart.toISOString().slice(0, 10)} → ${policyEnd
              .toISOString()
              .slice(0, 10)}`
          : "",
      status: expiryStatus,
      severity:
        expiryStatus === "mismatch"
          ? "critical"
          : expiryStatus === "missing"
          ? "high"
          : "medium",
      message: expiryMessage,
    })
  );

  // Incident within policy period
  let incidentPeriodStatus = "passed";
  let incidentPeriodMessage = "";
  if (!incidentDate) {
    incidentPeriodStatus = "missing";
    incidentPeriodMessage =
      "Incident date is required to confirm coverage period.";
  } else if (!policyStart || !policyEnd) {
    incidentPeriodStatus = "missing";
    incidentPeriodMessage =
      "Cannot validate incident timing without policy dates.";
  } else if (incidentDate < policyStart || incidentDate > policyEnd) {
    incidentPeriodStatus = "mismatch";
    incidentPeriodMessage =
      "Incident date falls outside the policy effective period.";
  }

  checks.push(
    buildCheck({
      id: "incidentWithinPolicyPeriod",
      label: "Incident Within Policy Period",
      value: incidentDate ? incidentDate.toISOString().slice(0, 10) : "",
      status: incidentPeriodStatus,
      severity:
        incidentPeriodStatus === "mismatch"
          ? "critical"
          : incidentPeriodStatus === "missing"
          ? "high"
          : "medium",
      message: incidentPeriodMessage,
    })
  );

  // Waiting period satisfied
  const waitingDays = policy?.waitingPeriodDays ?? 0;
  let waitingStatus = "passed";
  let waitingMessage = "";
  if (!policy || !policyStart || !incidentDate) {
    waitingStatus = "missing";
    waitingMessage =
      "Cannot evaluate waiting period without policy and incident dates.";
  } else if (waitingDays > 0) {
    const daysFromStart = diffInDays(policyStart, incidentDate);
    if (daysFromStart !== null && daysFromStart < waitingDays) {
      waitingStatus = "mismatch";
      waitingMessage = `Incident occurred ${daysFromStart} days after policy start, below waiting period of ${waitingDays} days.`;
    }
  }

  checks.push(
    buildCheck({
      id: "waitingPeriodSatisfied",
      label: "Waiting Period Satisfied",
      value:
        waitingDays > 0
          ? `${waitingDays} day waiting period`
          : "No waiting period",
      status: waitingStatus,
      severity:
        waitingStatus === "mismatch"
          ? "critical"
          : waitingStatus === "missing"
          ? "high"
          : "medium",
      message: waitingMessage,
    })
  );

  // Incident type covered
  const covered =
    policy &&
    incidentType &&
    policy.coveredIncidents?.includes(incidentType);

  let incidentTypeStatus = "passed";
  let incidentTypeMessage = "";
  if (!policy) {
    incidentTypeStatus = "missing";
    incidentTypeMessage =
      "Cannot verify coverage without a valid policy.";
  } else if (!incidentType) {
    incidentTypeStatus = "missing";
    incidentTypeMessage =
      "Incident type is required to check coverage rules.";
  } else if (!covered) {
    incidentTypeStatus = "mismatch";
    incidentTypeMessage = `Incident type "${incidentType}" is not listed as covered for this policy.`;
  }

  checks.push(
    buildCheck({
      id: "incidentTypeCovered",
      label: "Incident Type Covered",
      value: incidentType,
      status: incidentTypeStatus,
      severity:
        incidentTypeStatus === "mismatch"
          ? "critical"
          : incidentTypeStatus === "missing"
          ? "high"
          : "medium",
      message: incidentTypeMessage,
    })
  );

  // No exclusions apply (including life contestability period heuristic)
  let exclusionStatus = "passed";
  let exclusionMessage = "";
  if (!policy || !incidentType) {
    exclusionStatus = "missing";
    exclusionMessage =
      "Cannot evaluate exclusions without policy and incident type.";
  } else if (policy.exclusions?.includes(incidentType)) {
    exclusionStatus = "mismatch";
    exclusionMessage = `Incident appears to fall under a listed exclusion (${incidentType}).`;
  }

  // Life policy contestability period → warning / possible exclusion
  if (
    exclusionStatus === "passed" &&
    policy?.type === "Life" &&
    policyStart &&
    incidentDate &&
    policy.contestabilityPeriodYears
  ) {
    const daysFromStart = diffInDays(policyStart, incidentDate);
    const contestabilityDays = policy.contestabilityPeriodYears * 365;
    if (daysFromStart !== null && daysFromStart < contestabilityDays) {
      exclusionStatus = "warning";
      exclusionMessage =
        "Claim falls within the life policy contestability period — review for possible exclusions or misrepresentation.";
    }
  }

  checks.push(
    buildCheck({
      id: "noExclusionsApply",
      label: "No Exclusions Apply",
      value: policy ? `${policy.type} Policy` : "",
      status: exclusionStatus,
      severity:
        exclusionStatus === "mismatch"
          ? "critical"
          : exclusionStatus === "warning"
          ? "high"
          : exclusionStatus === "missing"
          ? "high"
          : "medium",
      message: exclusionMessage,
    })
  );

  // Claimed amount vs coverage
  const coverageAmount = policy ? policy.coverageAmount : null;
  let coverageStatus = "passed";
  let coverageMessage = "";
  if (!coverageAmount || !claimedAmount) {
    coverageStatus = "missing";
    coverageMessage =
      "Need both claimed amount and policy coverage limit to validate.";
  } else if (claimedAmount > coverageAmount) {
    coverageStatus = "mismatch";
    coverageMessage = `Claimed amount ($${claimedAmount.toLocaleString()}) exceeds coverage limit ($${coverageAmount.toLocaleString()}).`;
  }

  checks.push(
    buildCheck({
      id: "claimedAmountWithinCoverage",
      label: "Claimed Amount Within Coverage",
      value:
        claimedAmount && coverageAmount
          ? `$${claimedAmount.toLocaleString()} of $${coverageAmount.toLocaleString()}`
          : "",
      status: coverageStatus,
      severity:
        coverageStatus === "mismatch"
          ? "critical"
          : coverageStatus === "missing"
          ? "high"
          : "medium",
      message: coverageMessage,
    })
  );

  // Deductible noted (always passes, just informational)
  const deductible = policy?.deductible ?? 0;
  checks.push(
    buildCheck({
      id: "deductibleNoted",
      label: "Deductible Noted",
      value: policy ? `$${deductible.toLocaleString()}` : "",
      status: "passed",
      severity: "low",
      message: policy
        ? `Deductible: $${deductible.toLocaleString()} will be applied to covered losses.`
        : "Deductible information not available without a valid policy.",
    })
  );

  // Claims limit not exceeded (with near-limit warning)
  const maxClaims = policy?.maxClaimsPerYear;
  const claimsThisYear = policy?.claimsThisYear;
  let limitStatus = "passed";
  let limitMessage = "";
  if (maxClaims == null || claimsThisYear == null) {
    limitStatus = "missing";
    limitMessage =
      "Annual claims limit data not available for this policy.";
  } else if (claimsThisYear >= maxClaims) {
    limitStatus = "mismatch";
    limitMessage = `Annual claims limit reached (${claimsThisYear}/${maxClaims}).`;
  } else if (maxClaims - claimsThisYear <= 1) {
    limitStatus = "warning";
    limitMessage = `Annual claims nearly at limit (${claimsThisYear}/${maxClaims}).`;
  } else {
    limitMessage = `Claims this year: ${claimsThisYear}/${maxClaims}.`;
  }

  checks.push(
    buildCheck({
      id: "claimsLimitNotExceeded",
      label: "Claims Limit Not Exceeded",
      value:
        maxClaims != null && claimsThisYear != null
          ? `${claimsThisYear}/${maxClaims} this year`
          : "",
      status: limitStatus,
      severity:
        limitStatus === "mismatch"
          ? "critical"
          : limitStatus === "warning"
          ? "high"
          : limitStatus === "missing"
          ? "medium"
          : "medium",
      message: limitMessage,
    })
  );

  return {
    id: "insurance",
    name: "Policy Verification",
    checks,
  };
};

// ── Category 3: Document Verification ───────────────────────────────────────

export const validateDocuments = (claim) => {
  const documents = claim.documents || [];
  const checks = [];

  const hasAnyDocuments = documents.length > 0;
  checks.push(
    buildCheck({
      id: "requiredDocuments",
      label: "Required Claim Documents Uploaded",
      value: hasAnyDocuments ? `${documents.length} document(s)` : "",
      status: hasAnyDocuments ? "passed" : "missing",
      severity: hasAnyDocuments ? "high" : "critical",
      message: hasAnyDocuments
        ? ""
        : "At least one supporting claim document (e.g., report, estimate, bill) is required.",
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
          ? "No documents provided to support the claim."
          : lowConfidenceDocs.length > 0
          ? "Some documents have lower classification confidence — review recommended."
          : "",
    })
  );

  // Expiry and validity are simulated based on available fields
  checks.push(
    buildCheck({
      id: "documentExpiry",
      label: "Document Expiry / Validity",
      value: "No obvious expiry issues detected in uploaded documents.",
      status: hasAnyDocuments ? "passed" : "missing",
      severity: hasAnyDocuments ? "low" : "medium",
      message: hasAnyDocuments
        ? ""
        : "Cannot assess document validity without any uploads.",
    })
  );

  const claimantName = claim.claimantInfo
    ? `${claim.claimantInfo.firstName || ""} ${
        claim.claimantInfo.lastName || ""
      }`.trim()
    : normalizeString(claim.name || "");

  const primaryNameToken =
    (claim.claimantInfo?.lastName || claim.name || "")
      .toString()
      .split(" ")[0] || "";

  const nameInDocs = documents.some((doc) =>
    (doc.fileName || "")
      .toLowerCase()
      .includes(primaryNameToken.toLowerCase())
  );

  checks.push(
    buildCheck({
      id: "documentClaimConsistency",
      label: "Document-Claim Consistency (Names / Data)",
      value: claimantName,
      status: documents.length === 0 ? "missing" : nameInDocs ? "passed" : "warning",
      severity: documents.length === 0 ? "high" : nameInDocs ? "low" : "medium",
      message:
        documents.length === 0
          ? "Cannot verify consistency without documents."
          : nameInDocs
          ? ""
          : "Could not confidently match claimant name in uploaded documents — manual review recommended.",
    })
  );

  return {
    id: "documents",
    name: "Document Verification",
    checks,
  };
};

// ── Category 4: Claim Consistency Checks ───────────────────────────────────

const checkAmountConsistency = (claimedAmount, documentedAmount, settings) => {
  // documentedAmount = sum of costs from repair estimates, medical bills, etc.
  // If claimed amount is more than 20% above documented costs, flag as warning
  // If more than 50% above, flag as critical (possible fraud)
  if (!documentedAmount) {
    return {
      status: "warning",
      message: "No cost documentation to verify against",
    };
  }

  const warningPct =
    settings?.amountInflationWarning != null
      ? settings.amountInflationWarning
      : 20;
  const criticalPct =
    settings?.amountInflationCritical != null
      ? settings.amountInflationCritical
      : 50;

  const ratio = claimedAmount / documentedAmount;
  if (ratio <= 1 + warningPct / 100) {
    return {
      status: "passed",
      message: `Claimed $${claimedAmount.toLocaleString()} aligns with documented costs $${documentedAmount.toLocaleString()}`,
    };
  }
  if (ratio <= 1 + criticalPct / 100) {
    return {
      status: "warning",
      message: `Claimed amount ($${claimedAmount.toLocaleString()}) is ${Math.round(
        (ratio - 1) * 100
      )}% above documented costs ($${documentedAmount.toLocaleString()})`,
    };
  }
  return {
    status: "mismatch",
    message: `Claimed amount ($${claimedAmount.toLocaleString()}) is ${Math.round(
      (ratio - 1) * 100
    )}% above documented costs ($${documentedAmount.toLocaleString()}) — Possible inflation`,
  };
};

export const validateClaimConsistency = (claim, settings) => {
  const incident = claim.incidentDetails || {};
  const documents = claim.documents || [];

  const claimedAmount =
    parseMoney(claim.claimedAmount ?? incident.claimedAmount) ?? 0;

  // Heuristic documented amount:
  // - Auto claims: use repair estimate
  // - Property: use emergency repair cost as partial doc
  // - Commercial liability: approximate from financial impact where available
  let documentedAmount = null;
  if (incident.estimatedRepairCost) {
    documentedAmount = parseMoney(incident.estimatedRepairCost);
  } else if (incident.emergencyRepairCost) {
    documentedAmount = parseMoney(incident.emergencyRepairCost);
  } else if (incident.estimatedDailyRevenueLoss) {
    // Approximate 20 days of business interruption for documentation
    documentedAmount =
      parseMoney(incident.estimatedDailyRevenueLoss) != null
        ? parseMoney(incident.estimatedDailyRevenueLoss) * 20
        : null;
  }

  const amountResult = checkAmountConsistency(
    claimedAmount,
    documentedAmount,
    settings
  );

  const checks = [];

  // Incident date consistent across claim artifacts (simulated)
  const incidentDate = incident.incidentDate || incident.dateOfService || "";
  let incidentDateStatus = "passed";
  let incidentDateMessage = "";
  if (!incidentDate) {
    incidentDateStatus = "missing";
    incidentDateMessage =
      "Incident date is missing — cannot compare across documents.";
  } else if (!documents.length) {
    incidentDateStatus = "warning";
    incidentDateMessage =
      "No dated documents to cross-check incident date against.";
  }

  checks.push(
    buildCheck({
      id: "incidentDateConsistency",
      label: "Incident Date Consistent Across Documents",
      value: incidentDate,
      status: incidentDateStatus,
      severity:
        incidentDateStatus === "missing"
          ? "high"
          : incidentDateStatus === "warning"
          ? "medium"
          : "low",
      message: incidentDateMessage,
    })
  );

  // Claimed amount vs documented costs
  checks.push(
    buildCheck({
      id: "amountConsistency",
      label: "Claimed Amount vs Documented Costs",
      value:
        claimedAmount && documentedAmount
          ? `$${claimedAmount.toLocaleString()} vs $${documentedAmount.toLocaleString()}`
          : claimedAmount
          ? `$${claimedAmount.toLocaleString()}`
          : "",
      status: amountResult.status,
      severity:
        amountResult.status === "mismatch"
          ? "critical"
          : amountResult.status === "warning"
          ? "high"
          : "medium",
      message: amountResult.message,
    })
  );

  // Claimant name consistency across documents
  const claimantName = claim.claimantInfo
    ? `${claim.claimantInfo.firstName || ""} ${
        claim.claimantInfo.lastName || ""
      }`.trim()
    : normalizeString(claim.name || "");
  const lastNameToken =
    (claim.claimantInfo?.lastName || claim.name || "")
      .toString()
      .split(" ")[0] || "";

  const namePresentInDocs = documents.some((doc) =>
    (doc.fileName || "")
      .toLowerCase()
      .includes(lastNameToken.toLowerCase())
  );

  let nameStatus = "passed";
  let nameMessage = "";
  if (!claimantName) {
    nameStatus = "missing";
    nameMessage =
      "Claimant name not available to cross-check against documents.";
  } else if (!documents.length) {
    nameStatus = "warning";
    nameMessage = "No documents available to confirm claimant identity.";
  } else if (!namePresentInDocs) {
    nameStatus = "warning";
    nameMessage =
      "Could not confidently match claimant name in uploaded documents.";
  }

  checks.push(
    buildCheck({
      id: "claimantNameConsistency",
      label: "Claimant Name Consistent Across Documents",
      value: claimantName,
      status: nameStatus,
      severity:
        nameStatus === "missing"
          ? "high"
          : nameStatus === "warning"
          ? "medium"
          : "low",
      message: nameMessage,
    })
  );

  // Incident description consistency (simulated via presence of incident / accident reports)
  const hasIncidentReport = documents.some((doc) =>
    (doc.type || "").toLowerCase().includes("incident")
  );
  const hasAccidentReport = documents.some((doc) =>
    (doc.type || "").toLowerCase().includes("accident")
  );

  let descStatus = "passed";
  let descMessage = "";
  if (!incident.incidentDescription && !incident.claimType) {
    descStatus = "missing";
    descMessage = "No structured incident description on file.";
  } else if (!documents.length) {
    descStatus = "warning";
    descMessage =
      "No incident or accident reports uploaded to confirm description.";
  } else if (!hasIncidentReport && !hasAccidentReport) {
    descStatus = "warning";
    descMessage =
      "Uploaded documents do not include a clear incident/accident report — description consistency cannot be fully verified.";
  }

  checks.push(
    buildCheck({
      id: "incidentDescriptionConsistency",
      label: "Incident Description Consistent Across Documents",
      value:
        incident.incidentDescription ||
        incident.claimType ||
        "",
      status: descStatus,
      severity:
        descStatus === "missing"
          ? "high"
          : descStatus === "warning"
          ? "medium"
          : "low",
      message: descMessage,
    })
  );

  return {
    id: "crossReference",
    name: "Claim Consistency Checks",
    checks,
  };
};

// ── Category 5: Regulatory & Compliance ────────────────────────────────────

export const validateRegulatory = (claim) => {
  const claimant = claim.claimantInfo || {};
  const incident = claim.incidentDetails || {};

  const dob = claimant.dateOfBirth || "";
  const age = calculateAge(dob);
  const incidentDate =
    incident.incidentDate || incident.dateOfService || incident.dateOfEvent;
  const filedDateStr = claim.date;
  const incidentDateObj = toDate(incidentDate);
  const filedDateObj = toDate(filedDateStr);

  const riskScore = claim.riskScore ?? null;

  const checks = [];

  // Filing within statute of limitations (simple 2-year rule of thumb)
  let filingStatus = "passed";
  let filingMessage = "";
  if (!incidentDateObj || !filedDateObj) {
    filingStatus = "missing";
    filingMessage =
      "Need both incident date and filing date to evaluate statute of limitations.";
  } else {
    const days = diffInDays(incidentDateObj, filedDateObj);
    if (days != null && days > 365 * 2) {
      filingStatus = "mismatch";
      filingMessage =
        "Claim appears to be filed outside a typical 2-year statute of limitations — legal review required.";
    }
  }

  checks.push(
    buildCheck({
      id: "statuteOfLimitations",
      label: "Filing Within Statute of Limitations",
      value:
        incidentDate && filedDateStr
          ? `${incidentDate} → ${filedDateStr}`
          : "",
      status: filingStatus,
      severity:
        filingStatus === "mismatch"
          ? "critical"
          : filingStatus === "missing"
          ? "high"
          : "medium",
      message: filingMessage,
    })
  );

  // KYC / AML screening (simulated based on risk + amount)
  const claimedAmount =
    parseMoney(claim.claimedAmount ?? incident.claimedAmount) ?? 0;

  let kycStatus = "passed";
  let kycMessage = "No obvious KYC/AML concerns based on profile and claim.";
  if (claimedAmount > 250000 || (riskScore != null && riskScore >= 80)) {
    kycStatus = "warning";
    kycMessage =
      "High claim amount and/or elevated risk score — enhanced KYC/AML review recommended.";
  }

  checks.push(
    buildCheck({
      id: "kycAml",
      label: "KYC / AML Screening",
      value:
        claimedAmount > 0
          ? `$${claimedAmount.toLocaleString()}`
          : "",
      status: kycStatus,
      severity: kycStatus === "warning" ? "high" : "medium",
      message: kycMessage,
    })
  );

  // OFAC check (always simulated as clear in this demo)
  checks.push(
    buildCheck({
      id: "ofac",
      label: "OFAC / Sanctions Check",
      value: claimant.lastName ? claimant.lastName : "",
      status: "passed",
      severity: "low",
      message: "No matches found in simulated OFAC/sanctions screening.",
    })
  );

  // State-specific filing requirements (based on claimant state presence)
  const state = claimant.state || "";
  let stateStatus = "passed";
  let stateMessage = "";
  if (!state) {
    stateStatus = "missing";
    stateMessage =
      "State of residence is required to apply state-specific filing rules.";
  }

  checks.push(
    buildCheck({
      id: "stateSpecific",
      label: "State-Specific Filing Requirements",
      value: state,
      status: stateStatus,
      severity: stateStatus === "missing" ? "medium" : "medium",
      message: stateMessage,
    })
  );

  // Anti-fraud compliance (ties into later fraud engine but flagged here for attention)
  let fraudStatus = "passed";
  let fraudMessage = "No immediate anti-fraud compliance blockers detected.";
  if (riskScore != null && riskScore >= 80) {
    fraudStatus = "warning";
    fraudMessage =
      "High-risk claim — ensure anti-fraud procedures and documentation are followed.";
  }

  checks.push(
    buildCheck({
      id: "antiFraudCompliance",
      label: "Anti-Fraud Compliance",
      value: riskScore != null ? `Risk Score: ${riskScore}` : "",
      status: fraudStatus,
      severity: fraudStatus === "warning" ? "high" : "medium",
      message: fraudMessage,
    })
  );

  return {
    id: "regulatory",
    name: "Regulatory & Compliance",
    checks,
  };
};

/**
 * Runs all validation checks on a claim and returns structured results.
 * @param {Object} claim - The full claim object from global state
 * @param {Object} settings - Optional system settings (thresholds, etc.)
 * @returns {Object} - Categorized validation results
 */
export const runValidation = (claim, settings) => {
  const results = {
    personal: validateClaimantInformation(claim),
    insurance: validatePolicyVerification(claim),
    documents: validateDocuments(claim),
    crossReference: validateClaimConsistency(claim, settings),
    regulatory: validateRegulatory(claim),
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

