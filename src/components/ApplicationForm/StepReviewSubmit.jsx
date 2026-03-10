import { getRequiredDocumentsForType } from "./ApplicationFormPage";

const StepReviewSubmit = ({ formData, onEditStep }) => {
  const requiredDocs = getRequiredDocumentsForType(formData.policyType);
  const matchedTypes = new Set(
    (formData.uploadedDocuments || []).map((doc) => doc.matchedType)
  );
  const missingRequiredDocs = requiredDocs.filter(
    (req) => !matchedTypes.has(req)
  );

  const formatCurrency = (value) => {
    if (!value) return "";
    const num = Number(String(value).replace(/,/g, ""));
    if (Number.isNaN(num)) return "";
    return `$${num.toLocaleString("en-US")}`;
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 4: Review &amp; File Claim
      </h3>

      <div className="space-y-6">
        <section className="border border-gray-200 rounded-md p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">
              Claimant &amp; Policy Information
            </h4>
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
            <Field label="Policy Number" value={formData.policyNumber} />
            <Field label="Policy Type" value={formData.policyType} />
            <Field label="Policy Start Date" value={formData.policyStartDate} />
          </div>
        </section>

        <section className="border border-gray-200 rounded-md p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">Incident Details</h4>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              Edit
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <Field label="Policy Type" value={formData.policyType} />
            <Field
              label="Incident Date"
              value={formData.incidentDate}
            />
            <Field label="Incident Time" value={formData.incidentTime} />
            <Field
              label="Incident Location"
              value={formData.incidentLocation}
            />
            <Field
              label="Claimed Amount"
              value={formatCurrency(formData.claimedAmount)}
            />
            <Field
              label="Were Police/Authorities Involved?"
              value={formData.policeInvolved}
            />
            <Field label="Were There Witnesses?" value={formData.witnesses} />
            <Field
              label="Has This Been Reported to Any Other Insurer?"
              value={formData.reportedToOtherInsurer}
            />

            {/* Policy-type specific headline fields */}
            {formData.policyType === "Auto" && (
              <>
                <Field
                  label="Incident Type"
                  value={formData.incidentType}
                />
                <Field label="Vehicle Make" value={formData.vehicleMake} />
                <Field label="Vehicle Model" value={formData.vehicleModel} />
                <Field label="Vehicle Year" value={formData.vehicleYear} />
                <Field label="License Plate" value={formData.licensePlate} />
              </>
            )}

            {formData.policyType === "Home/Property" && (
              <>
                <Field
                  label="Incident Type"
                  value={formData.incidentType}
                />
                <Field
                  label="Affected Areas"
                  value={(formData.affectedAreas || []).join(", ")}
                />
                <Field
                  label="Property Habitable?"
                  value={formData.isHabitable}
                />
              </>
            )}

            {formData.policyType === "Health/Medical" && (
              <>
                <Field
                  label="Claim Type"
                  value={formData.claimTypeHealth}
                />
                <Field
                  label="Healthcare Provider"
                  value={formData.healthcareProviderName}
                />
                <Field
                  label="Date of Service"
                  value={formData.dateOfService}
                />
              </>
            )}

            {formData.policyType === "Life" && (
              <>
                <Field
                  label="Claim Type"
                  value={formData.claimTypeLife}
                />
                <Field
                  label="Claimant Relationship"
                  value={formData.claimantRelationship}
                />
                <Field
                  label="Date of Event"
                  value={formData.dateOfEvent}
                />
              </>
            )}

            {formData.policyType === "Commercial" && (
              <>
                <Field
                  label="Claim Type"
                  value={formData.claimTypeCommercial}
                />
                <Field label="Business Name" value={formData.businessName} />
                <Field
                  label="Business Location"
                  value={formData.businessLocation}
                />
              </>
            )}
          </div>

          <div className="mt-4">
            <Field
              label="Incident Description"
              value={formData.incidentDescription}
            />
          </div>
        </section>

        <section className="border border-gray-200 rounded-md p-4">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-md font-semibold">Supporting Documents</h4>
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

