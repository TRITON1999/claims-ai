import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApplications } from "../../context/ApplicationContext";
import FormStepper from "./FormStepper";
import StepPersonalInfo from "./StepPersonalInfo";
import StepInsuranceDetails from "./StepInsuranceDetails";
import StepDocumentUpload from "./StepDocumentUpload";
import StepReviewSubmit from "./StepReviewSubmit";
import SuccessModal from "./SuccessModal";

const INITIAL_FORM_DATA = {
  // Step 1 - Personal Info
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

  // Step 2 - Common Insurance Details
  insuranceType: "",
  coverageAmount: "",
  policyStartDate: "",
  paymentFrequency: "",
  previousInsurance: "",
  previousInsurerName: "",

  // Step 2 - Auto
  vehicleMake: "",
  vehicleModel: "",
  vehicleYear: "",
  vinNumber: "",
  currentMileage: "",
  drivingRecord: "",

  // Step 2 - Home
  propertyType: "",
  yearBuilt: "",
  squareFootage: "",
  numberOfStories: "",
  constructionType: "",
  hasSecuritySystem: "",
  hasFireAlarm: "",
  hasSwimmingPool: "",

  // Step 2 - Life
  beneficiaryName: "",
  beneficiaryRelationship: "",
  smokerStatus: "",
  annualIncome: "",
  lifeMedicalConditions: [],
  policyTermYears: "",

  // Step 2 - Health
  healthPlanType: "",
  numberOfDependents: "",
  healthPreExistingConditions: [],
  primaryCarePhysician: "",
  preferredHospital: "",
  tobaccoUse: "",

  // Step 2 - Commercial
  businessName: "",
  businessType: "",
  industry: "",
  yearsInOperation: "",
  numberOfEmployees: "",
  annualRevenue: "",
  businessAddressSameAsPersonal: false,
  businessAddress1: "",
  businessAddress2: "",
  businessCity: "",
  businessState: "",
  businessZip: "",

  // Step 3 - Documents
  uploadedDocuments: []
};

const ApplicationFormPage = () => {
  const navigate = useNavigate();
  const { addApplication } = useApplications();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdAppId, setCreatedAppId] = useState(null);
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

      // Step 2 common
      if (field === "insuranceType") {
        return v ? "" : "Insurance type is required";
      }

      if (field === "coverageAmount") {
        if (!v) return "Coverage amount is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num)) return "Coverage amount must be a number";
        if (num < 10000 || num > 10000000) {
          return "Coverage must be between $10,000 and $10,000,000";
        }
        return "";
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
        if (start < todayOnly) return "Start date cannot be in the past";
        const maxFuture = new Date(todayOnly);
        maxFuture.setDate(maxFuture.getDate() + 90);
        if (start > maxFuture) {
          return "Start date cannot be more than 90 days in the future";
        }
        return "";
      }

      if (field === "paymentFrequency") {
        return v ? "" : "Payment frequency is required";
      }

      if (field === "previousInsurance") {
        return v ? "" : "Please specify if there was previous insurance";
      }

      if (field === "previousInsurerName" && form.previousInsurance === "Yes") {
        if (!v || !v.trim()) return "Previous insurer name is required";
        if (v.trim().length < 2) {
          return "Must be at least 2 characters";
        }
        return "";
      }

      // Step 2 - Auto
      if (field === "vehicleMake") {
        if (!v || !v.trim()) return "Vehicle make is required";
        if (v.trim().length < 2) return "Must be at least 2 characters";
        return "";
      }

      if (field === "vehicleModel") {
        if (!v || !v.trim()) return "Vehicle model is required";
        if (v.trim().length < 1) return "Must be at least 1 character";
        return "";
      }

      if (field === "vehicleYear") {
        if (!v) return "Vehicle year is required";
        const num = Number(v);
        const currentYearPlusOne = new Date().getFullYear() + 1;
        if (Number.isNaN(num)) return "Must be a valid year";
        if (num < 1990 || num > currentYearPlusOne) {
          return `Year must be between 1990 and ${currentYearPlusOne}`;
        }
        return "";
      }

      if (field === "vinNumber") {
        if (!v) return "VIN is required";
        if (!validateVIN(v)) {
          return "VIN must be 17 characters (no I, O, Q)";
        }
        return "";
      }

      if (field === "currentMileage") {
        if (!v) return "Current mileage is required";
        const num = Number(v);
        if (Number.isNaN(num) || num <= 0) {
          return "Mileage must be a positive number";
        }
        if (num > 500000) return "Mileage cannot exceed 500,000";
        return "";
      }

      if (field === "drivingRecord") {
        return v ? "" : "Driving record is required";
      }

      // Step 2 - Home
      if (field === "propertyType") {
        return v ? "" : "Property type is required";
      }

      if (field === "yearBuilt") {
        if (!v) return "Year built is required";
        const num = Number(v);
        const currentYear = new Date().getFullYear();
        if (Number.isNaN(num)) return "Must be a valid year";
        if (num < 1800 || num > currentYear) {
          return `Year must be between 1800 and ${currentYear}`;
        }
        return "";
      }

      if (field === "squareFootage") {
        if (!v) return "Square footage is required";
        const num = Number(v);
        if (Number.isNaN(num)) return "Must be a number";
        if (num < 200 || num > 50000) {
          return "Square footage must be between 200 and 50,000";
        }
        return "";
      }

      if (field === "numberOfStories") {
        return v ? "" : "Number of stories is required";
      }

      if (field === "constructionType") {
        return v ? "" : "Construction type is required";
      }

      if (
        field === "hasSecuritySystem" ||
        field === "hasFireAlarm" ||
        field === "hasSwimmingPool"
      ) {
        return v ? "" : "This field is required";
      }

      // Step 2 - Life
      if (field === "beneficiaryName") {
        if (!v || !v.trim()) return "Beneficiary name is required";
        const trimmed = v.trim();
        if (trimmed.length < 2) return "Must be at least 2 characters";
        if (!/^[A-Za-z\s]+$/.test(trimmed)) {
          return "Only letters and spaces are allowed";
        }
        return "";
      }

      if (field === "beneficiaryRelationship") {
        return v ? "" : "Beneficiary relationship is required";
      }

      if (field === "smokerStatus") {
        return v ? "" : "Smoker status is required";
      }

      if (field === "annualIncome") {
        if (!v) return "Annual income is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num) || num <= 0) {
          return "Income must be a positive number";
        }
        if (num > 50000000) {
          return "Income cannot exceed $50,000,000";
        }
        return "";
      }

      if (field === "policyTermYears") {
        return v ? "" : "Policy term is required";
      }

      // Step 2 - Health
      if (field === "healthPlanType") {
        return v ? "" : "Plan type is required";
      }

      if (field === "numberOfDependents") {
        if (form.healthPlanType === "Individual") return "";
        if (!v) return "Number of dependents is required";
        const num = Number(v);
        if (Number.isNaN(num)) return "Must be a number";
        if (num < 1 || num > 20) {
          return "Dependents must be between 1 and 20";
        }
        return "";
      }

      if (field === "primaryCarePhysician") {
        if (!v) return "";
        if (v.trim().length < 2) {
          return "Must be at least 2 characters if provided";
        }
        return "";
      }

      if (field === "preferredHospital") {
        if (!v) return "";
        if (v.trim().length < 2) {
          return "Must be at least 2 characters if provided";
        }
        return "";
      }

      if (field === "tobaccoUse") {
        return v ? "" : "Tobacco use is required";
      }

      // Step 2 - Commercial
      if (field === "businessName") {
        if (!v || !v.trim()) return "Business name is required";
        const trimmed = v.trim();
        if (trimmed.length < 2 || trimmed.length > 100) {
          return "Must be between 2 and 100 characters";
        }
        return "";
      }

      if (field === "businessType") {
        return v ? "" : "Business type is required";
      }

      if (field === "industry") {
        return v ? "" : "Industry is required";
      }

      if (field === "yearsInOperation") {
        if (!v) return "Years in operation is required";
        const num = Number(v);
        if (Number.isNaN(num) || num < 0 || num > 200) {
          return "Years in operation must be between 0 and 200";
        }
        return "";
      }

      if (field === "numberOfEmployees") {
        if (!v) return "Number of employees is required";
        const num = Number(v);
        if (Number.isNaN(num) || num < 1 || num > 100000) {
          return "Employees must be between 1 and 100,000";
        }
        return "";
      }

      if (field === "annualRevenue") {
        if (!v) return "Annual revenue is required";
        const num = Number(String(v).replace(/,/g, ""));
        if (Number.isNaN(num) || num <= 0) {
          return "Revenue must be a positive number";
        }
        if (num > 10000000000) {
          return "Revenue cannot exceed $10,000,000,000";
        }
        return "";
      }

      if (field === "businessAddress1") {
        if (!form.businessAddressSameAsPersonal) {
          if (!v || !v.trim()) return "Address is required";
        }
        return "";
      }

      if (field === "businessCity") {
        if (!form.businessAddressSameAsPersonal) {
          if (!v || !v.trim()) return "City is required";
        }
        return "";
      }

      if (field === "businessState") {
        if (!form.businessAddressSameAsPersonal) {
          if (!v) return "State is required";
        }
        return "";
      }

      if (field === "businessZip") {
        if (!form.businessAddressSameAsPersonal) {
          if (!v) return "ZIP Code is required";
          if (!/^\d{5}$/.test(v)) return "ZIP Code must be 5 digits";
        }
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
        "ssnLast4"
      ]);
    }

    if (step === 2) {
      requireAndValidate([
        "insuranceType",
        "coverageAmount",
        "policyStartDate",
        "paymentFrequency",
        "previousInsurance",
        "previousInsurerName"
      ]);

      if (form.insuranceType === "Auto") {
        requireAndValidate([
          "vehicleMake",
          "vehicleModel",
          "vehicleYear",
          "vinNumber",
          "currentMileage",
          "drivingRecord"
        ]);
      } else if (form.insuranceType === "Home") {
        requireAndValidate([
          "propertyType",
          "yearBuilt",
          "squareFootage",
          "numberOfStories",
          "constructionType",
          "hasSecuritySystem",
          "hasFireAlarm",
          "hasSwimmingPool"
        ]);
      } else if (form.insuranceType === "Life") {
        requireAndValidate([
          "beneficiaryName",
          "beneficiaryRelationship",
          "smokerStatus",
          "annualIncome",
          "policyTermYears"
        ]);
      } else if (form.insuranceType === "Health") {
        requireAndValidate([
          "healthPlanType",
          "numberOfDependents",
          "tobaccoUse"
        ]);
      } else if (form.insuranceType === "Commercial") {
        requireAndValidate([
          "businessName",
          "businessType",
          "industry",
          "yearsInOperation",
          "numberOfEmployees",
          "annualRevenue",
          "businessAddress1",
          "businessCity",
          "businessState",
          "businessZip"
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
        "ssnLast4"
      ]);
    }
    if (step === 2) {
      const baseFields = [
        "insuranceType",
        "coverageAmount",
        "policyStartDate",
        "paymentFrequency",
        "previousInsurance",
        "previousInsurerName"
      ];
      markTouched(baseFields);
      if (form.insuranceType === "Auto") {
        markTouched([
          "vehicleMake",
          "vehicleModel",
          "vehicleYear",
          "vinNumber",
          "currentMileage",
          "drivingRecord"
        ]);
      } else if (form.insuranceType === "Home") {
        markTouched([
          "propertyType",
          "yearBuilt",
          "squareFootage",
          "numberOfStories",
          "constructionType",
          "hasSecuritySystem",
          "hasFireAlarm",
          "hasSwimmingPool"
        ]);
      } else if (form.insuranceType === "Life") {
        markTouched([
          "beneficiaryName",
          "beneficiaryRelationship",
          "smokerStatus",
          "annualIncome",
          "policyTermYears"
        ]);
      } else if (form.insuranceType === "Health") {
        markTouched([
          "healthPlanType",
          "numberOfDependents",
          "tobaccoUse"
        ]);
      } else if (form.insuranceType === "Commercial") {
        markTouched([
          "businessName",
          "businessType",
          "industry",
          "yearsInOperation",
          "numberOfEmployees",
          "annualRevenue",
          "businessAddress1",
          "businessCity",
          "businessState",
          "businessZip"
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
        formData.insuranceType,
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

    const newId = `APP-${Math.floor(1000 + Math.random() * 9000)}`;
    const riskScore = Math.floor(Math.random() * 86) + 10;

    const newApplication = {
      id: newId,
      name: `${formData.firstName} ${formData.lastName}`.trim(),
      type: formData.insuranceType,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }),
      riskScore,
      status: "Pending",
      personalInfo: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth,
        age: formData.age,
        gender: formData.gender,
        email: formData.email,
        phone: formData.phone,
        address1: formData.address1,
        address2: formData.address2,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        ssnLast4: formData.ssnLast4
      },
      insuranceDetails: {
        coverageAmount: formData.coverageAmount,
        policyStartDate: formData.policyStartDate,
        paymentFrequency: formData.paymentFrequency,
        previousInsurance: formData.previousInsurance,
        previousInsurerName: formData.previousInsurerName,
        insuranceType: formData.insuranceType,
        // Auto
        vehicleMake: formData.vehicleMake,
        vehicleModel: formData.vehicleModel,
        vehicleYear: formData.vehicleYear,
        vinNumber: formData.vinNumber,
        currentMileage: formData.currentMileage,
        drivingRecord: formData.drivingRecord,
        // Home
        propertyType: formData.propertyType,
        yearBuilt: formData.yearBuilt,
        squareFootage: formData.squareFootage,
        numberOfStories: formData.numberOfStories,
        constructionType: formData.constructionType,
        hasSecuritySystem: formData.hasSecuritySystem,
        hasFireAlarm: formData.hasFireAlarm,
        hasSwimmingPool: formData.hasSwimmingPool,
        // Life
        beneficiaryName: formData.beneficiaryName,
        beneficiaryRelationship: formData.beneficiaryRelationship,
        smokerStatus: formData.smokerStatus,
        annualIncome: formData.annualIncome,
        lifeMedicalConditions: formData.lifeMedicalConditions,
        policyTermYears: formData.policyTermYears,
        // Health
        healthPlanType: formData.healthPlanType,
        numberOfDependents: formData.numberOfDependents,
        healthPreExistingConditions: formData.healthPreExistingConditions,
        primaryCarePhysician: formData.primaryCarePhysician,
        preferredHospital: formData.preferredHospital,
        tobaccoUse: formData.tobaccoUse,
        // Commercial
        businessName: formData.businessName,
        businessType: formData.businessType,
        industry: formData.industry,
        yearsInOperation: formData.yearsInOperation,
        numberOfEmployees: formData.numberOfEmployees,
        annualRevenue: formData.annualRevenue,
        businessAddressSameAsPersonal: formData.businessAddressSameAsPersonal,
        businessAddress1: formData.businessAddress1,
        businessAddress2: formData.businessAddress2,
        businessCity: formData.businessCity,
        businessState: formData.businessState,
        businessZip: formData.businessZip
      },
      documents: [...(formData.uploadedDocuments || [])]
    };

    addApplication(newApplication);
    setCreatedAppId(newId);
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
        <h2 className="text-2xl font-semibold mb-2">Application Submission</h2>
        <p className="text-sm text-gray-600 mb-6">
          Complete the 4-step wizard to submit a new insurance application.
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
              insuranceType={formData.insuranceType}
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
                Submit Application
              </button>
            )}
          </div>
        </div>

        <SuccessModal
          isOpen={showSuccessModal}
          applicationId={createdAppId}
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
  "Driver's License": ["driver", "license", "dl", "driving"],
  "Vehicle Registration": ["registration", "vehicle_reg", "vreg"],
  "Current Insurance Declaration": [
    "declaration",
    "insurance_dec",
    "current_insurance",
    "prior_insurance"
  ],
  "Property Deed": ["deed", "property_deed", "title"],
  "Home Inspection Report": ["inspection", "home_inspection"],
  "Government-issued ID": [
    "id",
    "passport",
    "government_id",
    "gov_id",
    "national_id",
    "identity"
  ],
  "Medical Records": ["medical", "health_record", "med_record", "doctor"],
  "Income Proof": ["income", "salary", "pay_stub", "paystub", "w2", "tax_return"],
  "Employment Verification": [
    "employment",
    "employer",
    "job_verification",
    "work_letter"
  ],
  "Business License": [
    "business_license",
    "biz_license",
    "trade_license"
  ],
  "Financial Statements": [
    "financial",
    "balance_sheet",
    "income_statement",
    "profit_loss",
    "p&l"
  ]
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

export const getRequiredDocumentsForType = (insuranceType) => {
  switch (insuranceType) {
    case "Auto":
      return [
        "Driver's License",
        "Vehicle Registration",
        "Current Insurance Declaration"
      ];
    case "Home":
      return [
        "Property Deed",
        "Home Inspection Report",
        "Current Insurance Declaration"
      ];
    case "Life":
      return ["Government-issued ID", "Medical Records", "Income Proof"];
    case "Health":
      return ["Government-issued ID", "Medical Records", "Employment Verification"];
    case "Commercial":
      return ["Business License", "Financial Statements", "Government-issued ID"];
    default:
      return [];
  }
};

export const getMissingRequiredDocuments = (insuranceType, uploadedDocuments) => {
  const required = getRequiredDocumentsForType(insuranceType);
  const matchedTypes = new Set(
    (uploadedDocuments || []).map((doc) => doc.matchedType)
  );
  return required.filter((req) => !matchedTypes.has(req));
};

export default ApplicationFormPage;

