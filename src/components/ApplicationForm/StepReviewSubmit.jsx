import { getRequiredDocumentsForType } from "./ApplicationFormPage";

const StepReviewSubmit = ({ formData, onEditStep }) => {
  const requiredDocs = getRequiredDocumentsForType(formData.insuranceType);
  const matchedTypes = new Set(
    (formData.uploadedDocuments || []).map((doc) => doc.matchedType)
  );
  const missingRequiredDocs = requiredDocs.filter(
    (req) => !matchedTypes.has(req)
  );

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 4: Review &amp; Submit
      </h3>

      <div className="space-y-6">
        <section className="border border-gray-200 rounded-md p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">Personal Information</h4>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              Edit
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <Field label="Name" value={`${formData.firstName} ${formData.lastName}`} />
            <Field label="Date of Birth" value={formData.dateOfBirth} />
            <Field label="Age" value={formData.age != null ? String(formData.age) : ""} />
            <Field label="Gender" value={formData.gender} />
            <Field label="Email" value={formData.email} />
            <Field label="Phone" value={formData.phone} />
            <Field
              label="Address"
              value={`${formData.address1}${
                formData.address2 ? `, ${formData.address2}` : ""
              }`}
            />
            <Field
              label="City, State, ZIP"
              value={`${formData.city}, ${formData.state} ${formData.zip}`}
            />
            <Field label="SSN (Last 4)" value="****" />
          </div>
        </section>

        <section className="border border-gray-200 rounded-md p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">Insurance Details</h4>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              Edit
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <Field label="Insurance Type" value={formData.insuranceType} />
            <Field
              label="Coverage Amount"
              value={
                formData.coverageAmount
                  ? `$${Number(
                      String(formData.coverageAmount).replace(/,/g, "")
                    ).toLocaleString("en-US")}`
                  : ""
              }
            />
            <Field label="Policy Start Date" value={formData.policyStartDate} />
            <Field
              label="Payment Frequency"
              value={formData.paymentFrequency}
            />
            <Field
              label="Previous Insurance"
              value={formData.previousInsurance}
            />
            {formData.previousInsurance === "Yes" && (
              <Field
                label="Previous Insurer Name"
                value={formData.previousInsurerName}
              />
            )}

            {formData.insuranceType === "Auto" && (
              <>
                <Field label="Vehicle Make" value={formData.vehicleMake} />
                <Field label="Vehicle Model" value={formData.vehicleModel} />
                <Field label="Vehicle Year" value={formData.vehicleYear} />
                <Field label="VIN Number" value={formData.vinNumber} />
                <Field
                  label="Current Mileage"
                  value={formData.currentMileage}
                />
                <Field
                  label="Driving Record"
                  value={formData.drivingRecord}
                />
              </>
            )}

            {formData.insuranceType === "Home" && (
              <>
                <Field label="Property Type" value={formData.propertyType} />
                <Field label="Year Built" value={formData.yearBuilt} />
                <Field
                  label="Square Footage"
                  value={formData.squareFootage}
                />
                <Field
                  label="Number of Stories"
                  value={formData.numberOfStories}
                />
                <Field
                  label="Construction Type"
                  value={formData.constructionType}
                />
                <Field
                  label="Has Security System"
                  value={formData.hasSecuritySystem}
                />
                <Field
                  label="Has Fire Alarm"
                  value={formData.hasFireAlarm}
                />
                <Field
                  label="Swimming Pool"
                  value={formData.hasSwimmingPool}
                />
              </>
            )}

            {formData.insuranceType === "Life" && (
              <>
                <Field
                  label="Beneficiary Name"
                  value={formData.beneficiaryName}
                />
                <Field
                  label="Beneficiary Relationship"
                  value={formData.beneficiaryRelationship}
                />
                <Field label="Smoker Status" value={formData.smokerStatus} />
                <Field
                  label="Annual Income"
                  value={
                    formData.annualIncome
                      ? `$${Number(
                          String(formData.annualIncome).replace(/,/g, "")
                        ).toLocaleString("en-US")}`
                      : ""
                  }
                />
                <Field
                  label="Existing Medical Conditions"
                  value={(formData.lifeMedicalConditions || []).join(", ")}
                />
                <Field
                  label="Policy Term (Years)"
                  value={formData.policyTermYears}
                />
              </>
            )}

            {formData.insuranceType === "Health" && (
              <>
                <Field label="Plan Type" value={formData.healthPlanType} />
                {(formData.healthPlanType === "Family" ||
                  formData.healthPlanType === "Group") && (
                  <Field
                    label="Number of Dependents"
                    value={formData.numberOfDependents}
                  />
                )}
                <Field
                  label="Pre-existing Conditions"
                  value={(formData.healthPreExistingConditions || []).join(
                    ", "
                  )}
                />
                <Field
                  label="Primary Care Physician"
                  value={formData.primaryCarePhysician}
                />
                <Field
                  label="Preferred Hospital/Network"
                  value={formData.preferredHospital}
                />
                <Field label="Tobacco Use" value={formData.tobaccoUse} />
              </>
            )}

            {formData.insuranceType === "Commercial" && (
              <>
                <Field label="Business Name" value={formData.businessName} />
                <Field label="Business Type" value={formData.businessType} />
                <Field label="Industry" value={formData.industry} />
                <Field
                  label="Years in Operation"
                  value={formData.yearsInOperation}
                />
                <Field
                  label="Number of Employees"
                  value={formData.numberOfEmployees}
                />
                <Field
                  label="Annual Revenue"
                  value={
                    formData.annualRevenue
                      ? `$${Number(
                          String(formData.annualRevenue).replace(/,/g, "")
                        ).toLocaleString("en-US")}`
                      : ""
                  }
                />
                <Field
                  label="Business Address Same as Personal"
                  value={
                    formData.businessAddressSameAsPersonal ? "Yes" : "No"
                  }
                />
                {!formData.businessAddressSameAsPersonal && (
                  <>
                    <Field
                      label="Business Address"
                      value={`${formData.businessAddress1}${
                        formData.businessAddress2
                          ? `, ${formData.businessAddress2}`
                          : ""
                      }`}
                    />
                    <Field
                      label="Business City, State, ZIP"
                      value={`${formData.businessCity}, ${formData.businessState} ${formData.businessZip}`}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </section>

        <section className="border border-gray-200 rounded-md p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">Uploaded Documents</h4>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              Edit
            </button>
          </div>

          <div className="text-sm">
            {(formData.uploadedDocuments || []).length === 0 ? (
              <p className="text-gray-500 mb-2">
                No documents uploaded.
              </p>
            ) : (
              <ul className="space-y-1 mb-3">
                {(formData.uploadedDocuments || []).map((doc) => (
                  <li key={doc.id} className="flex justify-between">
                    <span className="truncate mr-2">{doc.fileName}</span>
                    <span className="text-xs text-gray-600">
                      {doc.matchedType}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {missingRequiredDocs.length > 0 ? (
              <p className="text-xs text-red-600">
                Missing documents: {missingRequiredDocs.join(", ")}
              </p>
            ) : (
              <p className="text-xs text-green-600">
                All required documents are present or not applicable.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

const Field = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-sm text-gray-900">{value || "-"}</p>
  </div>
);

export default StepReviewSubmit;

