import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useClaims } from "../../context/ClaimsContext";
import FormStepper from "./FormStepper";
import StepPersonalInfo from "./StepPersonalInfo";
import StepInsuranceDetails from "./StepInsuranceDetails";
import StepDocumentUpload from "./StepDocumentUpload";
import StepReviewSubmit from "./StepReviewSubmit";
import SuccessModal from "./SuccessModal";

const INITIAL_FORM_DATA = {
  // Step 1 - Claimant & Policy Info (personal info kept as-is)
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  age: null,
  gender: "",
  email: "",
  phone: "", // raw 10 digits
  address1: "",
  address2: "",
  city: "",
  state: "",
  zip: "",
  ssnLast4: "",

  policyNumber: "",
  policyType: "",
  policyStartDate: "",

  // Step 2 - Common Incident Details
  incidentDate: "",
  incidentTime: "",
  incidentLocation: "",
  incidentDescription: "",
  claimedAmount: "",
  policeInvolved: "",
  reportNumber: "",
  witnesses: "",
  numberOfWitnesses: "",
  witnessContactInfo: "",
  reportedToOtherInsurer: "",
  otherInsurerName: "",

  // Step 2 - Auto specific
  incidentType: "",
  vehicleMake: "",
  vehicleModel: "",
  vehicleYear: "",
  licensePlate: "",
  vehicleDrivable: "",
  otherPartyInvolved: "",
  otherPartyName: "",
  otherPartyInsurance: "",
  otherPartyContact: "",
  repairEstimateAvailable: "",
  estimatedRepairCost: "",

  // Step 2 - Home/Property specific
  propertyAddressSameAsPersonal: false,
  propertyAddress1: "",
  propertyAddress2: "",
  propertyCity: "",
  propertyState: "",
  propertyZip: "",
  affectedAreas: [],
  isHabitable: "",
  emergencyRepairsDone: "",
  emergencyRepairCost: "",

  // Step 2 - Health/Medical specific
  claimTypeHealth: "",
  healthcareProviderName: "",
  healthcareProviderAddress: "",
  dateOfService: "",
  diagnosis: "",
  treatmentDescription: "",
  preExistingCondition: "",
  referralFromPrimary: "",

  // Step 2 - Life specific
  claimTypeLife: "",
  claimantRelationship: "",
  insuredPersonName: "",
  dateOfEvent: "",
  cause: "",
  attendingPhysicianName: "",

  // Step 2 - Commercial specific
  claimTypeCommercial: "",
  businessName: "",
  businessLocation: "",
  numberOfPeopleAffected: "",
  businessOperationsImpacted: "",
  estimatedDailyRevenueLoss: "",
  thirdPartyClaim: "",
  thirdPartyName: "",
  thirdPartyContact: "",

  // Step 3 - Documents
  uploadedDocuments: [],
};

const ApplicationFormPage = () => {
  const navigate = useNavigate();
  const { addClaim } = useClaims();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdClaimId, setCreatedClaimId] = useState(null);
  const [showMissingDocsWarning, setShowMissingDocsWarning] = useState(false);

  const markFieldTouched = useCallback((fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  }, []);

  const scrollToFirstError = () => {
    // Wait for DOM to update with error states
    setTimeout(() => {
      const el = document.querySelector("[data-error='true']");
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 0);
  };

  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleDocumentsChange = useCallback((uploadedDocuments) => {
    setFormData((prev) => ({
      ...prev,
      uploadedDocuments
    }));
  }, []);

  const validateField = useCallback(
    (field, value, data) => {
      const form = data || formData;
      const v = value ?? form[field];
      const today = new Date();

      // Step 1 validations
      if (field === "firstName" || field === "lastName") {
        if (!v || !v.trim()) return "This field is required";
        const trimmed = v.trim();
        if (trimmed.length < 2 || trimmed.length > 50) {
          return "Must be between 2 and 50 characters";
        }
        if (!/^[A-Za-z-]+$/.test(trimmed)) {
          return "Only letters and hyphens are allowed";
        }
        return "";
      }

      if (field === "dateOfBirth") {
        if (!v) return "Date of birth is required";
        const birth = new Date(v);
        if (Number.isNaN(birth.getTime())) return "Invalid date";
        if (birth > today) return "Date of birth cannot be in the future";
        const age = calculateAge(v);
        if (age < 18) return "Applicant must be at least 18 years old";
        return "";
      }

      if (field === "gender") {
        return v ? "" : "Gender is required";
      }

      if (field === "email") {
        if (!v) return "Email is required";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(v)) return "Please enter a valid email address";
        return "";
      }

      if (field === "phone") {
        const digits = (v || "").replace(/\D/g, "");
        if (digits.length !== 10) {
          return "Phone number must be 10 digits";
        }
        return "";
      }

      if (field === "address1") {
        if (!v || !v.trim()) return "Address is required";
        const trimmed = v.trim();
        if (trimmed.length < 5 || trimmed.length > 100) {
          return "Must be between 5 and 100 characters";
        }
        return "";
      }

      if (field === "address2") {
        if (!v) return "";
        if (v.length > 100) return "Max 100 characters";
        return "";
      }

      if (field === "city") {
        if (!v || !v.trim()) return "City is required";
        const trimmed = v.trim();
        if (trimmed.length < 2 || trimmed.length > 50) {
          return "Must be between 2 and 50 characters";
        }
        if (!/^[A-Za-z\s]+$/.test(trimmed)) {
          return "Only letters and spaces are allowed";
        }
        return "";
      }

      if (field === "state") {
        return v ? "" : "State is required";
      }

      if (field === "zip") {
        if (!v) return "ZIP Code is required";
        if (!/^\d{5}$/.test(v)) return "ZIP Code must be 5 digits";
        return "";
      }

      if (field === "ssnLast4") {
        if (!v) return "SSN (last 4) is required";
        if (!/^\d{4}$/.test(v)) return "Must be exactly 4 digits";
        return "";
      }

      // Step 1 - Policy fields
      if (field === "policyNumber") {
        if (!v) return "Policy number is required";
        const regex = /^POL-\d{4}-\d{6}$/;
        if (!regex.test(String(v).toUpperCase())) {
          return 'Policy number must match format "POL-YYYY-XXXXXX"';
        }
        return "";
      }

      if (field === "policyType") {
        return v ? "" : "Policy type is required";
      }

      if (field === "policyStartDate") {
        if (!v) return "Policy start date is required";
        const start = new Date(v);
        if (Number.isNaN(start.getTime())) return "Invalid date";
        const todayOnly = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );
        if (start > todayOnly) {
          return "Policy start date must be in the past";
        }
        const thirtyYearsAgo = new Date(
          todayOnly.getFullYear() - 30,
          todayOnly.getMonth(),
          todayOnly.getDate()
        );
        if (start < thirtyYearsAgo) {
          return "Policy start date cannot be more than 30 years ago";
        }
        return "";
      }

      // Step 2 - Common incident details
      if (field === "incidentDate") {
        if (!v) return "Incident date is required";
        if (!form.policyStartDate) {
          return "Enter policy start date first";
        }
        const error = validateIncidentDate(v, form.policyStartDate);
        return error || "";
      }

      if (field === "incidentLocation") {
        if (!v || !v.trim()) return "Incident location is required";
        const trimmed = v.trim();
        if (trimmed.length < 5 || trimmed.length > 200) {
          return "Location must be between 5 and 200 characters";
        }
        return "";
      }

      if (field === "incidentDescription") {
        if (!v || !v.trim()) return "Incident description is required";
        const len = v.trim().length;
        if (len < 50) {
          return "Description must be at least 50 characters";
        }
        if (len > 2000) {
          return "Description cannot exceed 2000 characters";
        }
        return "";
      }

      if (field === "claimedAmount") {
        if (!v) return "Claimed amount is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num)) return "Claimed amount must be a number";
        if (num < 100 || num > 10000000) {
          return "Claimed amount must be between $100 and $10,000,000";
        }
        return "";
      }

      if (field === "policeInvolved") {
        return v ? "" : "Please specify if police/authorities were involved";
      }

      if (field === "reportNumber" && form.policeInvolved === "Yes") {
        // Optional even if Yes per spec, so always valid
        return "";
      }

      if (field === "witnesses") {
        return v ? "" : "Please specify if there were witnesses";
      }

      if (field === "numberOfWitnesses" && form.witnesses === "Yes") {
        if (!v) return "Number of witnesses is required";
        const num = Number(v);
        if (Number.isNaN(num)) return "Must be a number";
        if (num < 1 || num > 20) {
          return "Number of witnesses must be between 1 and 20";
        }
        return "";
      }

      if (field === "reportedToOtherInsurer") {
        return v ? "" : "Please specify if this was reported to another insurer";
      }

      if (field === "otherInsurerName" && form.reportedToOtherInsurer === "Yes") {
        if (!v || !v.trim()) return "Other insurer name is required";
        if (v.trim().length < 2) {
          return "Must be at least 2 characters";
        }
        return "";
      }

      // Step 2 - Auto specific
      if (field === "incidentType" && form.policyType === "Auto") {
        return v ? "" : "Incident type is required";
      }

      if (field === "vehicleMake" && form.policyType === "Auto") {
        if (!v || !v.trim()) return "Vehicle make is required";
        if (v.trim().length < 2) return "Must be at least 2 characters";
        return "";
      }

      if (field === "vehicleModel" && form.policyType === "Auto") {
        if (!v || !v.trim()) return "Vehicle model is required";
        if (v.trim().length < 1) return "Must be at least 1 character";
        return "";
      }

      if (field === "vehicleYear" && form.policyType === "Auto") {
        if (!v) return "Vehicle year is required";
        const num = Number(v);
        if (Number.isNaN(num)) return "Must be a valid year";
        if (num < 1990 || num > 2027) {
          return "Vehicle year must be between 1990 and 2027";
        }
        return "";
      }

      if (field === "licensePlate" && form.policyType === "Auto") {
        if (!v) return "License plate is required";
        const trimmed = String(v).trim();
        if (trimmed.length < 2 || trimmed.length > 10) {
          return "License plate must be between 2 and 10 characters";
        }
        if (!/^[A-Za-z0-9]+$/.test(trimmed)) {
          return "License plate must be alphanumeric only";
        }
        return "";
      }

      if (field === "vehicleDrivable" && form.policyType === "Auto") {
        return v ? "" : "Please specify if vehicle was drivable";
      }

      if (field === "otherPartyInvolved" && form.policyType === "Auto") {
        return v ? "" : "Please specify if another party was involved";
      }

      if (field === "otherPartyName" && form.otherPartyInvolved === "Yes") {
        if (!v || !v.trim()) return "Other party name is required";
        return "";
      }

      if (field === "otherPartyInsurance" && form.otherPartyInvolved === "Yes") {
        if (!v || !v.trim()) return "Other party insurance is required";
        return "";
      }

      if (field === "otherPartyContact" && form.otherPartyInvolved === "Yes") {
        if (!v || !v.trim()) return "Other party contact is required";
        return "";
      }

      if (field === "repairEstimateAvailable" && form.policyType === "Auto") {
        return v ? "" : "Please specify if repair estimate is available";
      }

      if (
        field === "estimatedRepairCost" &&
        form.policyType === "Auto" &&
        form.repairEstimateAvailable === "Yes"
      ) {
        if (!v) return "Estimated repair cost is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num) || num <= 0) {
          return "Estimated repair cost must be a positive number";
        }
        return "";
      }

      // Step 2 - Home/Property specific
      if (field === "incidentType" && form.policyType === "Home/Property") {
        return v ? "" : "Incident type is required";
      }

      if (field === "propertyAddress1" && !form.propertyAddressSameAsPersonal) {
        if (!v || !v.trim()) return "Property address is required";
        if (v.trim().length < 5) return "Must be at least 5 characters";
        return "";
      }

      if (field === "propertyCity" && !form.propertyAddressSameAsPersonal) {
        if (!v || !v.trim()) return "Property city is required";
        return "";
      }

      if (field === "propertyState" && !form.propertyAddressSameAsPersonal) {
        if (!v) return "Property state is required";
        return "";
      }

      if (field === "propertyZip" && !form.propertyAddressSameAsPersonal) {
        if (!v) return "Property ZIP Code is required";
        if (!/^\d{5}$/.test(v)) return "ZIP Code must be 5 digits";
        return "";
      }

      if (field === "affectedAreas" && form.policyType === "Home/Property") {
        const arr = form.affectedAreas || [];
        if (!arr.length) return "Select at least one affected area";
        return "";
      }

      if (field === "isHabitable" && form.policyType === "Home/Property") {
        return v ? "" : "Please specify if property is habitable";
      }

      if (field === "emergencyRepairsDone" && form.policyType === "Home/Property") {
        return v ? "" : "Please specify if emergency repairs were done";
      }

      if (
        field === "emergencyRepairCost" &&
        form.policyType === "Home/Property" &&
        form.emergencyRepairsDone === "Yes"
      ) {
        if (!v) return "Emergency repair cost is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num) || num <= 0) {
          return "Emergency repair cost must be a positive number";
        }
        return "";
      }

      // Step 2 - Health/Medical specific
      if (field === "claimTypeHealth" && form.policyType === "Health/Medical") {
        return v ? "" : "Claim type is required";
      }

      if (
        field === "healthcareProviderName" &&
        form.policyType === "Health/Medical"
      ) {
        if (!v || !v.trim()) return "Healthcare provider name is required";
        if (v.trim().length < 2) return "Must be at least 2 characters";
        return "";
      }

      if (
        field === "healthcareProviderAddress" &&
        form.policyType === "Health/Medical"
      ) {
        if (!v) return "";
        if (v.trim().length < 5) {
          return "Must be at least 5 characters if provided";
        }
        return "";
      }

      if (field === "dateOfService" && form.policyType === "Health/Medical") {
        if (!v) return "Date of service is required";
        const service = new Date(v);
        const incident = form.incidentDate ? new Date(form.incidentDate) : null;
        const todayOnly = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );
        if (Number.isNaN(service.getTime())) return "Invalid date";
        if (incident && service < incident) {
          return "Date of service must be on or after incident date";
        }
        if (service > todayOnly) {
          return "Date of service cannot be in the future";
        }
        return "";
      }

      if (field === "diagnosis" && form.policyType === "Health/Medical") {
        if (!v || !v.trim()) return "Diagnosis/condition is required";
        if (v.trim().length < 10) {
          return "Diagnosis must be at least 10 characters";
        }
        return "";
      }

      if (
        field === "treatmentDescription" &&
        form.policyType === "Health/Medical"
      ) {
        if (!v || !v.trim()) return "Treatment description is required";
        if (v.trim().length < 10) {
          return "Treatment description must be at least 10 characters";
        }
        return "";
      }

      if (
        field === "preExistingCondition" &&
        form.policyType === "Health/Medical"
      ) {
        return v ? "" : "Please specify if related to pre-existing condition";
      }

      if (
        field === "referralFromPrimary" &&
        form.policyType === "Health/Medical"
      ) {
        return v ? "" : "Please specify if referral from primary physician";
      }

      // Step 2 - Life specific
      if (field === "claimTypeLife" && form.policyType === "Life") {
        return v ? "" : "Claim type is required";
      }

      if (field === "claimantRelationship" && form.policyType === "Life") {
        return v ? "" : "Claimant relationship is required";
      }

      if (
        field === "insuredPersonName" &&
        form.policyType === "Life" &&
        form.claimantRelationship !== "Self"
      ) {
        if (!v || !v.trim()) {
          return "Insured person's name is required when relationship is not Self";
        }
        return "";
      }

      if (field === "dateOfEvent" && form.policyType === "Life") {
        if (!v) return "Date of event is required";
        const eventDate = new Date(v);
        const todayOnly = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );
        if (Number.isNaN(eventDate.getTime())) return "Invalid date";
        if (eventDate > todayOnly) return "Date of event must be in the past";
        return "";
      }

      if (field === "cause" && form.policyType === "Life") {
        if (!v || !v.trim()) return "Cause is required";
        if (v.trim().length < 20) {
          return "Cause must be at least 20 characters";
        }
        return "";
      }

      if (
        field === "attendingPhysicianName" &&
        form.policyType === "Life"
      ) {
        if (!v || !v.trim()) return "Attending physician name is required";
        if (v.trim().length < 2) {
          return "Must be at least 2 characters";
        }
        return "";
      }

      // Step 2 - Commercial specific
      if (
        field === "claimTypeCommercial" &&
        form.policyType === "Commercial"
      ) {
        return v ? "" : "Claim type is required";
      }

      if (field === "businessName" && form.policyType === "Commercial") {
        if (!v || !v.trim()) return "Business name is required";
        if (v.trim().length < 2) return "Must be at least 2 characters";
        return "";
      }

      if (field === "businessLocation" && form.policyType === "Commercial") {
        if (!v || !v.trim()) return "Business location is required";
        if (v.trim().length < 5) {
          return "Location must be at least 5 characters";
        }
        return "";
      }

      if (
        field === "numberOfPeopleAffected" &&
        form.policyType === "Commercial"
      ) {
        if (!v) return "";
        const num = Number(v);
        if (Number.isNaN(num) || num < 0) {
          return "Number of people affected must be 0 or greater";
        }
        return "";
      }

      if (
        field === "businessOperationsImpacted" &&
        form.policyType === "Commercial"
      ) {
        return v ? "" : "Please specify if business operations were impacted";
      }

      if (
        field === "estimatedDailyRevenueLoss" &&
        form.policyType === "Commercial" &&
        form.businessOperationsImpacted === "Yes"
      ) {
        if (!v) return "Estimated daily revenue loss is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num) || num < 0) {
          return "Estimated loss must be 0 or greater";
        }
        return "";
      }

      if (field === "thirdPartyClaim" && form.policyType === "Commercial") {
        return v ? "" : "Please specify if this is a third party claim";
      }

      if (
        field === "thirdPartyName" &&
        form.policyType === "Commercial" &&
        form.thirdPartyClaim === "Yes"
      ) {
        if (!v || !v.trim()) return "Third party name is required";
        return "";
      }

      if (
        field === "thirdPartyContact" &&
        form.policyType === "Commercial" &&
        form.thirdPartyClaim === "Yes"
      ) {
        if (!v || !v.trim()) return "Third party contact is required";
        return "";
      }

      return "";
    },
    [formData]
  );

  const handleBlur = useCallback(
    (field) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const error = validateField(field);
      setErrors((prev) => ({ ...prev, [field]: error }));
    },
    [validateField]
  );

  const validateStep = (step, data) => {
    const form = data || formData;
    const newErrors = { ...errors };

    const requireAndValidate = (fields) => {
      fields.forEach((field) => {
        const err = validateField(field, form[field], form);
        if (err) {
          newErrors[field] = err;
        } else {
          delete newErrors[field];
        }
      });
    };

    if (step === 1) {
      requireAndValidate([
        "firstName",
        "lastName",
        "dateOfBirth",
        "gender",
        "email",
        "phone",
        "address1",
        "address2",
        "city",
        "state",
        "zip",
        "ssnLast4",
        "policyNumber",
        "policyType",
        "policyStartDate",
      ]);
    }

    if (step === 2) {
      // Common incident details
      requireAndValidate([
        "incidentDate",
        "incidentLocation",
        "incidentDescription",
        "claimedAmount",
        "policeInvolved",
        "reportNumber",
        "witnesses",
        "numberOfWitnesses",
        "witnessContactInfo",
        "reportedToOtherInsurer",
        "otherInsurerName",
      ]);

      if (form.policyType === "Auto") {
        requireAndValidate([
          "incidentType",
          "vehicleMake",
          "vehicleModel",
          "vehicleYear",
          "licensePlate",
          "vehicleDrivable",
          "otherPartyInvolved",
          "otherPartyName",
          "otherPartyInsurance",
          "otherPartyContact",
          "repairEstimateAvailable",
          "estimatedRepairCost",
        ]);
      } else if (form.policyType === "Home/Property") {
        requireAndValidate([
          "incidentType",
          "propertyAddress1",
          "propertyCity",
          "propertyState",
          "propertyZip",
          "affectedAreas",
          "isHabitable",
          "emergencyRepairsDone",
          "emergencyRepairCost",
        ]);
      } else if (form.policyType === "Health/Medical") {
        requireAndValidate([
          "claimTypeHealth",
          "healthcareProviderName",
          "healthcareProviderAddress",
          "dateOfService",
          "diagnosis",
          "treatmentDescription",
          "preExistingCondition",
          "referralFromPrimary",
        ]);
      } else if (form.policyType === "Life") {
        requireAndValidate([
          "claimTypeLife",
          "claimantRelationship",
          "insuredPersonName",
          "dateOfEvent",
          "cause",
          "attendingPhysicianName",
        ]);
      } else if (form.policyType === "Commercial") {
        requireAndValidate([
          "claimTypeCommercial",
          "businessName",
          "businessLocation",
          "numberOfPeopleAffected",
          "businessOperationsImpacted",
          "estimatedDailyRevenueLoss",
          "thirdPartyClaim",
          "thirdPartyName",
          "thirdPartyContact",
        ]);
      }
    }

    if (step === 3) {
      // No blocking validations; docs are recommended only
    }

    setErrors(newErrors);

    const stepFieldsTouched = {};
    const markTouched = (fields) => {
      fields.forEach((f) => {
        stepFieldsTouched[f] = true;
      });
    };
    if (step === 1) {
      markTouched([
        "firstName",
        "lastName",
        "dateOfBirth",
        "gender",
        "email",
        "phone",
        "address1",
        "address2",
        "city",
        "state",
        "zip",
        "ssnLast4",
        "policyNumber",
        "policyType",
        "policyStartDate",
      ]);
    }
    if (step === 2) {
      const baseFields = [
        "incidentDate",
        "incidentLocation",
        "incidentDescription",
        "claimedAmount",
        "policeInvolved",
        "reportNumber",
        "witnesses",
        "numberOfWitnesses",
        "witnessContactInfo",
        "reportedToOtherInsurer",
        "otherInsurerName",
      ];
      markTouched(baseFields);
      if (form.policyType === "Auto") {
        markTouched([
          "incidentType",
          "vehicleMake",
          "vehicleModel",
          "vehicleYear",
          "licensePlate",
          "vehicleDrivable",
          "otherPartyInvolved",
          "otherPartyName",
          "otherPartyInsurance",
          "otherPartyContact",
          "repairEstimateAvailable",
          "estimatedRepairCost",
        ]);
      } else if (form.policyType === "Home/Property") {
        markTouched([
          "incidentType",
          "propertyAddress1",
          "propertyCity",
          "propertyState",
          "propertyZip",
          "affectedAreas",
          "isHabitable",
          "emergencyRepairsDone",
          "emergencyRepairCost",
        ]);
      } else if (form.policyType === "Health/Medical") {
        markTouched([
          "claimTypeHealth",
          "healthcareProviderName",
          "healthcareProviderAddress",
          "dateOfService",
          "diagnosis",
          "treatmentDescription",
          "preExistingCondition",
          "referralFromPrimary",
        ]);
      } else if (form.policyType === "Life") {
        markTouched([
          "claimTypeLife",
          "claimantRelationship",
          "insuredPersonName",
          "dateOfEvent",
          "cause",
          "attendingPhysicianName",
        ]);
      } else if (form.policyType === "Commercial") {
        markTouched([
          "claimTypeCommercial",
          "businessName",
          "businessLocation",
          "numberOfPeopleAffected",
          "businessOperationsImpacted",
          "estimatedDailyRevenueLoss",
          "thirdPartyClaim",
          "thirdPartyName",
          "thirdPartyContact",
        ]);
      }
    }

    if (Object.keys(stepFieldsTouched).length) {
      setTouched((prev) => ({ ...prev, ...stepFieldsTouched }));
    }

    const hasError = Object.keys(newErrors).some((key) => newErrors[key]);
    if (hasError) {
      scrollToFirstError();
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;

    if (currentStep === 3) {
      const missingDocs = getMissingRequiredDocuments(
        formData.policyType,
        formData.uploadedDocuments
      );
      if (missingDocs.length > 0) {
        setShowMissingDocsWarning(true);
        return;
      }
    }

    setCurrentStep((prev) => Math.min(4, prev + 1));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleStepClick = (step) => {
    if (step < currentStep) {
      setCurrentStep(step);
    }
  };

  const handleSubmit = () => {
    if (!validateStep(4)) {
      return;
    }

    const newId = `CLM-${Math.floor(1000 + Math.random() * 9000)}`;
    const fraudRiskScore = Math.floor(Math.random() * 91) + 5; // 5-95

    const claimedAmountNumeric = Number(
      String(formData.claimedAmount || "").replace(/,/g, "")
    );

    const todayStr = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const commonIncident = {
      incidentDate: formData.incidentDate,
      incidentTime: formData.incidentTime,
      incidentLocation: formData.incidentLocation,
      incidentDescription: formData.incidentDescription,
      claimedAmount: String(claimedAmountNumeric || ""),
      policeInvolved: formData.policeInvolved === "Yes",
      reportNumber: formData.reportNumber || "",
      witnesses: formData.witnesses === "Yes",
      numberOfWitnesses: formData.numberOfWitnesses || 0,
      witnessContactInfo: formData.witnessContactInfo || "",
      reportedToOtherInsurer: formData.reportedToOtherInsurer === "Yes",
      otherInsurerName: formData.otherInsurerName || "",
    };

    let incidentDetails = { ...commonIncident };
    let typeLabel = formData.policyType;

    if (formData.policyType === "Auto") {
      incidentDetails = {
        ...commonIncident,
        incidentType: formData.incidentType,
        vehicleMake: formData.vehicleMake,
        vehicleModel: formData.vehicleModel,
        vehicleYear: formData.vehicleYear,
        licensePlate: formData.licensePlate,
        vehicleDrivable: formData.vehicleDrivable === "Yes",
        otherPartyInvolved: formData.otherPartyInvolved === "Yes",
        otherPartyName: formData.otherPartyName || "",
        otherPartyInsurance: formData.otherPartyInsurance || "",
        otherPartyContact: formData.otherPartyContact || "",
        repairEstimateAvailable: formData.repairEstimateAvailable === "Yes",
        estimatedRepairCost: formData.estimatedRepairCost || "",
      };
      typeLabel = `Auto ${formData.incidentType || "Claim"}`;
    } else if (formData.policyType === "Home/Property") {
      incidentDetails = {
        ...commonIncident,
        incidentType: formData.incidentType,
        propertyAddressSameAsPersonal: !!formData.propertyAddressSameAsPersonal,
        propertyAddress1: formData.propertyAddress1,
        propertyAddress2: formData.propertyAddress2,
        propertyCity: formData.propertyCity,
        propertyState: formData.propertyState,
        propertyZip: formData.propertyZip,
        affectedAreas: formData.affectedAreas || [],
        isHabitable: formData.isHabitable === "Yes",
        emergencyRepairsDone: formData.emergencyRepairsDone === "Yes",
        emergencyRepairCost: formData.emergencyRepairCost || "",
      };
      typeLabel = "Property Damage";
    } else if (formData.policyType === "Health/Medical") {
      incidentDetails = {
        ...commonIncident,
        claimType: formData.claimTypeHealth,
        healthcareProviderName: formData.healthcareProviderName,
        healthcareProviderAddress: formData.healthcareProviderAddress || "",
        dateOfService: formData.dateOfService,
        diagnosis: formData.diagnosis,
        treatmentDescription: formData.treatmentDescription,
        preExistingCondition: formData.preExistingCondition === "Yes",
        referralFromPrimary: formData.referralFromPrimary === "Yes",
      };
      typeLabel = "Medical Expense";
    } else if (formData.policyType === "Life") {
      incidentDetails = {
        ...commonIncident,
        claimType: formData.claimTypeLife,
        dateOfEvent: formData.dateOfEvent,
        cause: formData.cause,
        attendingPhysicianName: formData.attendingPhysicianName,
      };
      typeLabel = "Life Insurance";
    } else if (formData.policyType === "Commercial") {
      incidentDetails = {
        ...commonIncident,
        claimType: formData.claimTypeCommercial,
        businessName: formData.businessName,
        businessLocation: formData.businessLocation,
        numberOfPeopleAffected: formData.numberOfPeopleAffected || 0,
        businessOperationsImpacted: formData.businessOperationsImpacted === "Yes",
        estimatedDailyRevenueLoss: formData.estimatedDailyRevenueLoss || "",
        thirdPartyClaim: formData.thirdPartyClaim === "Yes",
        thirdPartyName: formData.thirdPartyName || "",
        thirdPartyContact: formData.thirdPartyContact || "",
      };
      typeLabel = "Commercial";
    }

    const newClaim = {
      id: newId,
      name: `${formData.firstName} ${formData.lastName}`.trim(),
      type: typeLabel,
      date: todayStr,
      riskScore: fraudRiskScore,
      status: "Open",
      claimedAmount: claimedAmountNumeric || 0,
      policyNumber: formData.policyNumber,
      claimantInfo: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth,
        age: formData.age,
        gender: formData.gender,
        email: formData.email,
        phone: formData.phone,
        addressLine1: formData.address1,
        addressLine2: formData.address2,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zip,
        ssnLast4: formData.ssnLast4,
        policyNumber: formData.policyNumber,
        policyType: formData.policyType,
        policyStartDate: formData.policyStartDate,
      },
      incidentDetails,
      documents: (formData.uploadedDocuments || []).map((doc) => ({
        fileName: doc.fileName,
        size: `${(doc.size / 1024 / 1024).toFixed(1)} MB`,
        type: doc.matchedType,
        confidence: 80,
      })),
      auditLog: [],
      documentProcessing: null,
      validationResults: null,
      externalData: null,
      fraudAnalysis: {
        fraudScore: fraudRiskScore,
      },
      payoutEstimation: null,
      aiSummary: null,
      humanReview: null,
      settlement: null,
    };

    // Store key claim-level fields on the object as requested
    newClaim.claimedAmount = claimedAmountNumeric || 0;
    newClaim.policyType = formData.policyType;
    newClaim.policyStartDate = formData.policyStartDate;
    newClaim.incidentDate = formData.incidentDate;
    newClaim.incidentType = incidentDetails.incidentType || incidentDetails.claimType;
    newClaim.incidentDescription = formData.incidentDescription;

    addClaim(newClaim);
    setCreatedClaimId(newId);
    setShowSuccessModal(true);
  };

  const handleSuccessGoToDashboard = () => {
    setShowSuccessModal(false);
    navigate("/");
  };

  const handleSuccessSubmitAnother = () => {
    setShowSuccessModal(false);
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setTouched({});
    setCurrentStep(1);
  };

  const handleDobChange = (value) => {
    setFormData((prev) => {
      const age = value ? calculateAge(value) : null;
      return {
        ...prev,
        dateOfBirth: value,
        age
      };
    });
  };

  const canGoBack = currentStep > 1;
  const isLastStep = currentStep === 4;

  return (
    <div className="text-gray-900 flex justify-center px-4 py-6">
      <div className="w-full max-w-5xl bg-white shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-semibold mb-2">File an Insurance Claim</h2>
        <p className="text-sm text-gray-600 mb-6">
          Complete the 4-step wizard to file a new insurance claim.
        </p>

        <FormStepper
          currentStep={currentStep}
          onStepClick={handleStepClick}
          maxCompletedStep={currentStep}
        />

        <div className="mt-6">
          {currentStep === 1 && (
            <StepPersonalInfo
              formData={formData}
              errors={errors}
              touched={touched}
              onChange={handleFieldChange}
              onBlur={handleBlur}
              onDobChange={handleDobChange}
            />
          )}
          {currentStep === 2 && (
            <StepInsuranceDetails
              formData={formData}
              errors={errors}
              touched={touched}
              onChange={handleFieldChange}
              onBlur={handleBlur}
            />
          )}
          {currentStep === 3 && (
            <StepDocumentUpload
              insuranceType={formData.policyType}
              uploadedDocuments={formData.uploadedDocuments}
              onDocumentsChange={handleDocumentsChange}
              showMissingDocsWarning={showMissingDocsWarning}
              onConfirmProceedWithMissingDocs={() => {
                setShowMissingDocsWarning(false);
                setCurrentStep(4);
              }}
              onCancelProceedWithMissingDocs={() =>
                setShowMissingDocsWarning(false)
              }
            />
          )}
          {currentStep === 4 && (
            <StepReviewSubmit
              formData={formData}
              onEditStep={setCurrentStep}
            />
          )}
        </div>

        <div className="mt-8 flex justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={!canGoBack}
            className={`px-4 py-2 rounded-md border text-sm font-medium ${
              canGoBack
                ? "border-gray-300 text-gray-700 hover:bg-gray-50"
                : "border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Back
          </button>
          <div className="flex gap-3">
            {!isLastStep && (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Next
              </button>
            )}
            {isLastStep && (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2 rounded-md bg-green-600 text-white text-sm font-semibold hover:bg-green-700"
              >
                File Claim
              </button>
            )}
          </div>
        </div>

        <SuccessModal
          isOpen={showSuccessModal}
          claimId={createdClaimId}
          onGoToDashboard={handleSuccessGoToDashboard}
          onSubmitAnother={handleSuccessSubmitAnother}
        />
      </div>
    </div>
  );
};

export const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

export const formatPhoneNumber = (value) => {
  const digits = (value || "").replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

export const validateVIN = (vin) => {
  const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/;
  return vinRegex.test(String(vin || "").toUpperCase());
};

export const documentKeywordMap = {
  "Accident Report/Police Report": ["accident", "police", "report", "incident", "fir"],
  "Repair Estimate": ["repair", "estimate", "quote", "assessment"],
  "Photos of Damage": ["photo", "image", "damage", "picture", "img"],
  "Driver's License": ["driver", "license", "dl", "driving"],
  "Incident Report": ["incident", "report", "claim_report"],
  "Property Valuation": ["valuation", "appraisal", "property_value"],
  "Medical Bills/Invoices": ["medical", "bill", "invoice", "hospital", "receipt"],
  "Diagnosis Report": ["diagnosis", "diagnostic", "doctor_report", "medical_report"],
  "Prescription Records": ["prescription", "rx", "pharmacy", "medication"],
  "Referral Letter": ["referral", "refer", "recommendation"],
  "Death Certificate": ["death", "certificate", "mortality"],
  "Beneficiary ID": ["beneficiary", "id", "identity"],
  "Policy Document": ["policy", "insurance_doc", "coverage"],
  "Financial Impact Statement": ["financial", "impact", "revenue", "loss_statement"],
  "Business License": ["business_license", "biz_license", "trade_license"],
  "Photos/Evidence": ["photo", "evidence", "proof", "documentation"],
};

export const matchDocumentType = (fileName) => {
  const lowerName = fileName.toLowerCase();
  for (const [docType, keywords] of Object.entries(documentKeywordMap)) {
    if (keywords.some((keyword) => lowerName.includes(keyword))) {
      return docType;
    }
  }
  return "Other / Unclassified";
};

export const getRequiredDocumentsForType = (policyType) => {
  switch (policyType) {
    case "Auto":
      return [
        "Accident Report/Police Report",
        "Repair Estimate",
        "Photos of Damage",
        "Driver's License",
      ];
    case "Home/Property":
      return [
        "Incident Report",
        "Photos of Damage",
        "Repair Estimate",
        "Property Valuation",
      ];
    case "Health/Medical":
      return [
        "Medical Bills/Invoices",
        "Diagnosis Report",
        "Prescription Records",
        "Referral Letter",
      ];
    case "Life":
      return [
        "Death Certificate",
        "Beneficiary ID",
        "Policy Document",
      ];
    case "Commercial":
      return [
        "Incident Report",
        "Financial Impact Statement",
        "Photos/Evidence",
        "Business License",
      ];
    default:
      return [];
  }
};

export const getMissingRequiredDocuments = (policyType, uploadedDocuments) => {
  const required = getRequiredDocumentsForType(policyType);
  const matchedTypes = new Set(
    (uploadedDocuments || []).map((doc) => doc.matchedType)
  );
  return required.filter((req) => !matchedTypes.has(req));
};

export const validateIncidentDate = (incidentDate, policyStartDate) => {
  const incident = new Date(incidentDate);
  const policyStart = new Date(policyStartDate);
  const today = new Date();
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(today.getFullYear() - 2);

  if (incident > today) return "Incident date cannot be in the future";
  if (incident < policyStart)
    return "Incident date cannot be before policy start date";
  if (incident < twoYearsAgo)
    return "Claims must be filed within 2 years of the incident";
  return null;
};

export default ApplicationFormPage;

