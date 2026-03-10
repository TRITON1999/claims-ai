import { calculateAge } from "./ApplicationFormPage";

const StepInsuranceDetails = ({ formData, errors, touched, onChange, onBlur }) => {
  const age = calculateAge(formData.dateOfBirth || "");

  const formatCurrency = (value) => {
    const digits = String(value || "").replace(/[^\d]/g, "");
    if (!digits) return "";
    const num = Number(digits);
    return num.toLocaleString("en-US");
  };

  const handleCurrencyChange = (field, raw) => {
    const digits = String(raw || "").replace(/[^\d]/g, "");
    onChange(field, digits);
  };

  const renderPreviousInsurance = () => (
    <>
      <div data-error={touched.previousInsurance && !!errors.previousInsurance}>
        <label className="block text-sm font-medium text-gray-700">
          Previous Insurance <span className="text-red-500">*</span>
        </label>
        <div className="mt-1 flex gap-4">
          {["Yes", "No"].map((option) => (
            <label key={option} className="inline-flex items-center text-sm">
              <input
                type="radio"
                name="previousInsurance"
                value={option}
                checked={formData.previousInsurance === option}
                onChange={(e) => onChange("previousInsurance", e.target.value)}
                onBlur={() => onBlur("previousInsurance")}
                className="h-4 w-4 text-blue-600 border-gray-300"
              />
              <span className="ml-2 text-gray-700">{option}</span>
            </label>
          ))}
        </div>
        {touched.previousInsurance && errors.previousInsurance && (
          <p className="text-red-500 text-sm mt-1">
            {errors.previousInsurance}
          </p>
        )}
      </div>

      {formData.previousInsurance === "Yes" && (
        <div
          data-error={
            touched.previousInsurerName && !!errors.previousInsurerName
          }
        >
          <label className="block text-sm font-medium text-gray-700">
            Previous Insurer Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.previousInsurerName}
            onChange={(e) => onChange("previousInsurerName", e.target.value)}
            onBlur={() => onBlur("previousInsurerName")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.previousInsurerName && errors.previousInsurerName
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.previousInsurerName && errors.previousInsurerName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.previousInsurerName}
            </p>
          )}
        </div>
      )}
    </>
  );

  const renderAutoFields = () => {
    if (formData.insuranceType !== "Auto") return null;
    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">Auto Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.vehicleMake && !!errors.vehicleMake}>
            <label className="block text-sm font-medium text-gray-700">
              Vehicle Make <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.vehicleMake}
              onChange={(e) => onChange("vehicleMake", e.target.value)}
              onBlur={() => onBlur("vehicleMake")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.vehicleMake && errors.vehicleMake
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.vehicleMake && errors.vehicleMake && (
              <p className="text-red-500 text-sm mt-1">{errors.vehicleMake}</p>
            )}
          </div>

          <div data-error={touched.vehicleModel && !!errors.vehicleModel}>
            <label className="block text-sm font-medium text-gray-700">
              Vehicle Model <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.vehicleModel}
              onChange={(e) => onChange("vehicleModel", e.target.value)}
              onBlur={() => onBlur("vehicleModel")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.vehicleModel && errors.vehicleModel
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.vehicleModel && errors.vehicleModel && (
              <p className="text-red-500 text-sm mt-1">{errors.vehicleModel}</p>
            )}
          </div>

          <div data-error={touched.vehicleYear && !!errors.vehicleYear}>
            <label className="block text-sm font-medium text-gray-700">
              Vehicle Year <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.vehicleYear}
              onChange={(e) => onChange("vehicleYear", e.target.value)}
              onBlur={() => onBlur("vehicleYear")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.vehicleYear && errors.vehicleYear
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.vehicleYear && errors.vehicleYear && (
              <p className="text-red-500 text-sm mt-1">{errors.vehicleYear}</p>
            )}
          </div>

          <div data-error={touched.vinNumber && !!errors.vinNumber}>
            <label className="block text-sm font-medium text-gray-700">
              VIN Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.vinNumber}
              onChange={(e) =>
                onChange("vinNumber", e.target.value.toUpperCase())
              }
              onBlur={() => onBlur("vinNumber")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.vinNumber && errors.vinNumber
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.vinNumber && errors.vinNumber && (
              <p className="text-red-500 text-sm mt-1">{errors.vinNumber}</p>
            )}
          </div>

          <div data-error={touched.currentMileage && !!errors.currentMileage}>
            <label className="block text-sm font-medium text-gray-700">
              Current Mileage <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.currentMileage}
              onChange={(e) => onChange("currentMileage", e.target.value)}
              onBlur={() => onBlur("currentMileage")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.currentMileage && errors.currentMileage
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.currentMileage && errors.currentMileage && (
              <p className="text-red-500 text-sm mt-1">
                {errors.currentMileage}
              </p>
            )}
          </div>

          <div data-error={touched.drivingRecord && !!errors.drivingRecord}>
            <label className="block text-sm font-medium text-gray-700">
              Driving Record <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.drivingRecord}
              onChange={(e) => onChange("drivingRecord", e.target.value)}
              onBlur={() => onBlur("drivingRecord")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.drivingRecord && errors.drivingRecord
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select record</option>
              <option value="Clean">Clean</option>
              <option value="1-2 Minor">1-2 Minor</option>
              <option value="3+ Minor">3+ Minor</option>
              <option value="Major (DUI)">Major (DUI)</option>
              <option value="Suspended">Suspended</option>
            </select>
            {touched.drivingRecord && errors.drivingRecord && (
              <p className="text-red-500 text-sm mt-1">
                {errors.drivingRecord}
              </p>
            )}
          </div>
        </div>
      </>
    );
  };

  const renderHomeFields = () => {
    if (formData.insuranceType !== "Home") return null;
    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">Home Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.propertyType && !!errors.propertyType}>
            <label className="block text-sm font-medium text-gray-700">
              Property Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.propertyType}
              onChange={(e) => onChange("propertyType", e.target.value)}
              onBlur={() => onBlur("propertyType")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.propertyType && errors.propertyType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select property type</option>
              <option value="Single Family">Single Family</option>
              <option value="Condo">Condo</option>
              <option value="Townhouse">Townhouse</option>
              <option value="Multi-Family">Multi-Family</option>
              <option value="Mobile Home">Mobile Home</option>
            </select>
            {touched.propertyType && errors.propertyType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.propertyType}
              </p>
            )}
          </div>

          <div data-error={touched.yearBuilt && !!errors.yearBuilt}>
            <label className="block text-sm font-medium text-gray-700">
              Year Built <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.yearBuilt}
              onChange={(e) => onChange("yearBuilt", e.target.value)}
              onBlur={() => onBlur("yearBuilt")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.yearBuilt && errors.yearBuilt
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.yearBuilt && errors.yearBuilt && (
              <p className="text-red-500 text-sm mt-1">{errors.yearBuilt}</p>
            )}
          </div>

          <div data-error={touched.squareFootage && !!errors.squareFootage}>
            <label className="block text-sm font-medium text-gray-700">
              Square Footage <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.squareFootage}
              onChange={(e) => onChange("squareFootage", e.target.value)}
              onBlur={() => onBlur("squareFootage")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.squareFootage && errors.squareFootage
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.squareFootage && errors.squareFootage && (
              <p className="text-red-500 text-sm mt-1">
                {errors.squareFootage}
              </p>
            )}
          </div>

          <div data-error={touched.numberOfStories && !!errors.numberOfStories}>
            <label className="block text-sm font-medium text-gray-700">
              Number of Stories <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.numberOfStories}
              onChange={(e) => onChange("numberOfStories", e.target.value)}
              onBlur={() => onBlur("numberOfStories")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.numberOfStories && errors.numberOfStories
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4+">4+</option>
            </select>
            {touched.numberOfStories && errors.numberOfStories && (
              <p className="text-red-500 text-sm mt-1">
                {errors.numberOfStories}
              </p>
            )}
          </div>

          <div
            data-error={touched.constructionType && !!errors.constructionType}
          >
            <label className="block text-sm font-medium text-gray-700">
              Construction Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.constructionType}
              onChange={(e) => onChange("constructionType", e.target.value)}
              onBlur={() => onBlur("constructionType")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.constructionType && errors.constructionType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select</option>
              <option value="Wood Frame">Wood Frame</option>
              <option value="Masonry">Masonry</option>
              <option value="Steel Frame">Steel Frame</option>
              <option value="Concrete">Concrete</option>
              <option value="Mixed">Mixed</option>
            </select>
            {touched.constructionType && errors.constructionType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.constructionType}
              </p>
            )}
          </div>

          {["hasSecuritySystem", "hasFireAlarm", "hasSwimmingPool"].map(
            (field) => (
              <div
                key={field}
                data-error={touched[field] && !!errors[field]}
              >
                <label className="block text-sm font-medium text-gray-700">
                  {field === "hasSecuritySystem" && "Has Security System"}
                  {field === "hasFireAlarm" && "Has Fire Alarm"}
                  {field === "hasSwimmingPool" && "Swimming Pool"}
                  <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 flex gap-4">
                  {["Yes", "No"].map((option) => (
                    <label
                      key={option}
                      className="inline-flex items-center text-sm"
                    >
                      <input
                        type="radio"
                        name={field}
                        value={option}
                        checked={formData[field] === option}
                        onChange={(e) => onChange(field, e.target.value)}
                        onBlur={() => onBlur(field)}
                        className="h-4 w-4 text-blue-600 border-gray-300"
                      />
                      <span className="ml-2 text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
                {touched[field] && errors[field] && (
                  <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
                )}
              </div>
            )
          )}
        </div>
      </>
    );
  };

  const renderLifeFields = () => {
    if (formData.insuranceType !== "Life") return null;
    return (
      <>
        {age != null && age > 65 && (
          <div className="mb-4 rounded-md bg-yellow-50 border border-yellow-300 px-4 py-3 text-sm text-yellow-800">
            Applicant is over 65 years old. This application will require
            additional medical review.
          </div>
        )}
        <h4 className="text-md font-semibold mb-2">Life Insurance Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.beneficiaryName && !!errors.beneficiaryName}>
            <label className="block text-sm font-medium text-gray-700">
              Beneficiary Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.beneficiaryName}
              onChange={(e) => onChange("beneficiaryName", e.target.value)}
              onBlur={() => onBlur("beneficiaryName")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.beneficiaryName && errors.beneficiaryName
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.beneficiaryName && errors.beneficiaryName && (
              <p className="text-red-500 text-sm mt-1">
                {errors.beneficiaryName}
              </p>
            )}
          </div>

          <div
            data-error={
              touched.beneficiaryRelationship && !!errors.beneficiaryRelationship
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Beneficiary Relationship <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.beneficiaryRelationship}
              onChange={(e) =>
                onChange("beneficiaryRelationship", e.target.value)
              }
              onBlur={() => onBlur("beneficiaryRelationship")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.beneficiaryRelationship && errors.beneficiaryRelationship
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select</option>
              <option value="Spouse">Spouse</option>
              <option value="Child">Child</option>
              <option value="Parent">Parent</option>
              <option value="Sibling">Sibling</option>
              <option value="Other">Other</option>
            </select>
            {touched.beneficiaryRelationship &&
              errors.beneficiaryRelationship && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.beneficiaryRelationship}
                </p>
              )}
          </div>

          <div data-error={touched.smokerStatus && !!errors.smokerStatus}>
            <label className="block text-sm font-medium text-gray-700">
              Smoker Status <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex gap-4">
              {["Yes", "No"].map((option) => (
                <label
                  key={option}
                  className="inline-flex items-center text-sm"
                >
                  <input
                    type="radio"
                    name="smokerStatus"
                    value={option}
                    checked={formData.smokerStatus === option}
                    onChange={(e) => onChange("smokerStatus", e.target.value)}
                    onBlur={() => onBlur("smokerStatus")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.smokerStatus && errors.smokerStatus && (
              <p className="text-red-500 text-sm mt-1">
                {errors.smokerStatus}
              </p>
            )}
          </div>

          <div data-error={touched.annualIncome && !!errors.annualIncome}>
            <label className="block text-sm font-medium text-gray-700">
              Annual Income ($) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formatCurrency(formData.annualIncome)}
              onChange={(e) => handleCurrencyChange("annualIncome", e.target.value)}
              onBlur={() => onBlur("annualIncome")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.annualIncome && errors.annualIncome
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.annualIncome && errors.annualIncome && (
              <p className="text-red-500 text-sm mt-1">
                {errors.annualIncome}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Existing Medical Conditions
            </label>
            <select
              multiple
              value={formData.lifeMedicalConditions || []}
              onChange={(e) => {
                const selected = Array.from(
                  e.target.selectedOptions
                ).map((opt) => opt.value);
                onChange("lifeMedicalConditions", selected);
              }}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Diabetes">Diabetes</option>
              <option value="Heart Disease">Heart Disease</option>
              <option value="Cancer">Cancer</option>
              <option value="Hypertension">Hypertension</option>
              <option value="Respiratory">Respiratory</option>
              <option value="None">None</option>
            </select>
          </div>

          <div data-error={touched.policyTermYears && !!errors.policyTermYears}>
            <label className="block text-sm font-medium text-gray-700">
              Policy Term (Years) <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.policyTermYears}
              onChange={(e) => onChange("policyTermYears", e.target.value)}
              onBlur={() => onBlur("policyTermYears")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.policyTermYears && errors.policyTermYears
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select term</option>
              <option value="10">10</option>
              <option value="15">15</option>
              <option value="20">20</option>
              <option value="25">25</option>
              <option value="30">30</option>
            </select>
            {touched.policyTermYears && errors.policyTermYears && (
              <p className="text-red-500 text-sm mt-1">
                {errors.policyTermYears}
              </p>
            )}
          </div>
        </div>
      </>
    );
  };

  const renderHealthFields = () => {
    if (formData.insuranceType !== "Health") return null;
    return (
      <>
        <h4 className="text-md font-semibold mb-2">Health Insurance Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.healthPlanType && !!errors.healthPlanType}>
            <label className="block text-sm font-medium text-gray-700">
              Plan Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.healthPlanType}
              onChange={(e) => onChange("healthPlanType", e.target.value)}
              onBlur={() => onBlur("healthPlanType")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.healthPlanType && errors.healthPlanType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select</option>
              <option value="Individual">Individual</option>
              <option value="Family">Family</option>
              <option value="Group">Group</option>
            </select>
            {touched.healthPlanType && errors.healthPlanType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.healthPlanType}
              </p>
            )}
          </div>

          {(formData.healthPlanType === "Family" ||
            formData.healthPlanType === "Group") && (
            <div
              data-error={
                touched.numberOfDependents && !!errors.numberOfDependents
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Number of Dependents <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.numberOfDependents}
                onChange={(e) => onChange("numberOfDependents", e.target.value)}
                onBlur={() => onBlur("numberOfDependents")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.numberOfDependents && errors.numberOfDependents
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.numberOfDependents && errors.numberOfDependents && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.numberOfDependents}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Pre-existing Conditions
            </label>
            <select
              multiple
              value={formData.healthPreExistingConditions || []}
              onChange={(e) => {
                const selected = Array.from(
                  e.target.selectedOptions
                ).map((opt) => opt.value);
                onChange("healthPreExistingConditions", selected);
              }}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Diabetes">Diabetes</option>
              <option value="Heart Disease">Heart Disease</option>
              <option value="Cancer">Cancer</option>
              <option value="Hypertension">Hypertension</option>
              <option value="Respiratory">Respiratory</option>
              <option value="None">None</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Primary Care Physician
            </label>
            <input
              type="text"
              value={formData.primaryCarePhysician}
              onChange={(e) =>
                onChange("primaryCarePhysician", e.target.value)
              }
              onBlur={() => onBlur("primaryCarePhysician")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.primaryCarePhysician && errors.primaryCarePhysician
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.primaryCarePhysician &&
              errors.primaryCarePhysician && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.primaryCarePhysician}
                </p>
              )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Preferred Hospital/Network
            </label>
            <input
              type="text"
              value={formData.preferredHospital}
              onChange={(e) => onChange("preferredHospital", e.target.value)}
              onBlur={() => onBlur("preferredHospital")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.preferredHospital && errors.preferredHospital
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.preferredHospital && errors.preferredHospital && (
              <p className="text-red-500 text-sm mt-1">
                {errors.preferredHospital}
              </p>
            )}
          </div>

          <div data-error={touched.tobaccoUse && !!errors.tobaccoUse}>
            <label className="block text-sm font-medium text-gray-700">
              Tobacco Use <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex gap-4">
              {["Yes", "No"].map((option) => (
                <label
                  key={option}
                  className="inline-flex items-center text-sm"
                >
                  <input
                    type="radio"
                    name="tobaccoUse"
                    value={option}
                    checked={formData.tobaccoUse === option}
                    onChange={(e) => onChange("tobaccoUse", e.target.value)}
                    onBlur={() => onBlur("tobaccoUse")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.tobaccoUse && errors.tobaccoUse && (
              <p className="text-red-500 text-sm mt-1">{errors.tobaccoUse}</p>
            )}
          </div>
        </div>
      </>
    );
  };

  const renderCommercialFields = () => {
    if (formData.insuranceType !== "Commercial") return null;

    const handleBusinessSameAsPersonalChange = (checked) => {
      if (checked) {
        onChange("businessAddressSameAsPersonal", true);
        onChange("businessAddress1", formData.address1);
        onChange("businessAddress2", formData.address2);
        onChange("businessCity", formData.city);
        onChange("businessState", formData.state);
        onChange("businessZip", formData.zip);
      } else {
        onChange("businessAddressSameAsPersonal", false);
      }
    };

    return (
      <>
        <h4 className="text-md font-semibold mb-2">Commercial Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.businessName && !!errors.businessName}>
            <label className="block text-sm font-medium text-gray-700">
              Business Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.businessName}
              onChange={(e) => onChange("businessName", e.target.value)}
              onBlur={() => onBlur("businessName")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.businessName && errors.businessName
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.businessName && errors.businessName && (
              <p className="text-red-500 text-sm mt-1">
                {errors.businessName}
              </p>
            )}
          </div>

          <div data-error={touched.businessType && !!errors.businessType}>
            <label className="block text-sm font-medium text-gray-700">
              Business Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.businessType}
              onChange={(e) => onChange("businessType", e.target.value)}
              onBlur={() => onBlur("businessType")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.businessType && errors.businessType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select</option>
              <option value="Sole Proprietorship">Sole Proprietorship</option>
              <option value="Partnership">Partnership</option>
              <option value="LLC">LLC</option>
              <option value="Corporation">Corporation</option>
              <option value="Non-Profit">Non-Profit</option>
            </select>
            {touched.businessType && errors.businessType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.businessType}
              </p>
            )}
          </div>

          <div data-error={touched.industry && !!errors.industry}>
            <label className="block text-sm font-medium text-gray-700">
              Industry <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.industry}
              onChange={(e) => onChange("industry", e.target.value)}
              onBlur={() => onBlur("industry")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.industry && errors.industry
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select</option>
              <option value="Technology">Technology</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Retail">Retail</option>
              <option value="Finance">Finance</option>
              <option value="Other">Other</option>
            </select>
            {touched.industry && errors.industry && (
              <p className="text-red-500 text-sm mt-1">{errors.industry}</p>
            )}
          </div>

          <div
            data-error={touched.yearsInOperation && !!errors.yearsInOperation}
          >
            <label className="block text-sm font-medium text-gray-700">
              Years in Operation <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.yearsInOperation}
              onChange={(e) => onChange("yearsInOperation", e.target.value)}
              onBlur={() => onBlur("yearsInOperation")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.yearsInOperation && errors.yearsInOperation
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.yearsInOperation && errors.yearsInOperation && (
              <p className="text-red-500 text-sm mt-1">
                {errors.yearsInOperation}
              </p>
            )}
          </div>

          <div
            data-error={touched.numberOfEmployees && !!errors.numberOfEmployees}
          >
            <label className="block text-sm font-medium text-gray-700">
              Number of Employees <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.numberOfEmployees}
              onChange={(e) => onChange("numberOfEmployees", e.target.value)}
              onBlur={() => onBlur("numberOfEmployees")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.numberOfEmployees && errors.numberOfEmployees
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.numberOfEmployees && errors.numberOfEmployees && (
              <p className="text-red-500 text-sm mt-1">
                {errors.numberOfEmployees}
              </p>
            )}
          </div>

          <div data-error={touched.annualRevenue && !!errors.annualRevenue}>
            <label className="block text-sm font-medium text-gray-700">
              Annual Revenue ($) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formatCurrency(formData.annualRevenue)}
              onChange={(e) =>
                handleCurrencyChange("annualRevenue", e.target.value)
              }
              onBlur={() => onBlur("annualRevenue")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.annualRevenue && errors.annualRevenue
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.annualRevenue && errors.annualRevenue && (
              <p className="text-red-500 text-sm mt-1">
                {errors.annualRevenue}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label className="inline-flex items-center text-sm">
            <input
              type="checkbox"
              checked={formData.businessAddressSameAsPersonal}
              onChange={(e) =>
                handleBusinessSameAsPersonalChange(e.target.checked)
              }
              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
            <span className="ml-2 text-gray-700">
              Business Address Same as Personal
            </span>
          </label>
        </div>

        {!formData.businessAddressSameAsPersonal && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div
              data-error={
                touched.businessAddress1 && !!errors.businessAddress1
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Business Address Line 1 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.businessAddress1}
                onChange={(e) =>
                  onChange("businessAddress1", e.target.value)
                }
                onBlur={() => onBlur("businessAddress1")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.businessAddress1 && errors.businessAddress1
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.businessAddress1 && errors.businessAddress1 && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.businessAddress1}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Business Address Line 2
              </label>
              <input
                type="text"
                value={formData.businessAddress2}
                onChange={(e) =>
                  onChange("businessAddress2", e.target.value)
                }
                onBlur={() => onBlur("businessAddress2")}
                className="mt-1 block w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div
              data-error={touched.businessCity && !!errors.businessCity}
            >
              <label className="block text-sm font-medium text-gray-700">
                Business City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.businessCity}
                onChange={(e) => onChange("businessCity", e.target.value)}
                onBlur={() => onBlur("businessCity")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.businessCity && errors.businessCity
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.businessCity && errors.businessCity && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.businessCity}
                </p>
              )}
            </div>

            <div
              data-error={touched.businessState && !!errors.businessState}
            >
              <label className="block text-sm font-medium text-gray-700">
                Business State <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.businessState}
                onChange={(e) => onChange("businessState", e.target.value)}
                onBlur={() => onBlur("businessState")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.businessState && errors.businessState
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.businessState && errors.businessState && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.businessState}
                </p>
              )}
            </div>

            <div data-error={touched.businessZip && !!errors.businessZip}>
              <label className="block text-sm font-medium text-gray-700">
                Business ZIP Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.businessZip}
                onChange={(e) =>
                  onChange(
                    "businessZip",
                    e.target.value.replace(/\D/g, "").slice(0, 5)
                  )
                }
                onBlur={() => onBlur("businessZip")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.businessZip && errors.businessZip
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.businessZip && errors.businessZip && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.businessZip}
                </p>
              )}
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 2: Insurance Details
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div data-error={touched.insuranceType && !!errors.insuranceType}>
          <label className="block text-sm font-medium text-gray-700">
            Insurance Type <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.insuranceType}
            onChange={(e) => onChange("insuranceType", e.target.value)}
            onBlur={() => onBlur("insuranceType")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.insuranceType && errors.insuranceType
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select type</option>
            <option value="Auto">Auto</option>
            <option value="Home">Home</option>
            <option value="Life">Life</option>
            <option value="Health">Health</option>
            <option value="Commercial">Commercial</option>
          </select>
          {touched.insuranceType && errors.insuranceType && (
            <p className="text-red-500 text-sm mt-1">
              {errors.insuranceType}
            </p>
          )}
        </div>

        <div data-error={touched.coverageAmount && !!errors.coverageAmount}>
          <label className="block text-sm font-medium text-gray-700">
            Coverage Amount ($) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formatCurrency(formData.coverageAmount)}
            onChange={(e) => handleCurrencyChange("coverageAmount", e.target.value)}
            onBlur={() => onBlur("coverageAmount")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.coverageAmount && errors.coverageAmount
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.coverageAmount && errors.coverageAmount && (
            <p className="text-red-500 text-sm mt-1">
              {errors.coverageAmount}
            </p>
          )}
        </div>

        <div data-error={touched.policyStartDate && !!errors.policyStartDate}>
          <label className="block text-sm font-medium text-gray-700">
            Policy Start Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.policyStartDate}
            onChange={(e) => onChange("policyStartDate", e.target.value)}
            onBlur={() => onBlur("policyStartDate")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.policyStartDate && errors.policyStartDate
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.policyStartDate && errors.policyStartDate && (
            <p className="text-red-500 text-sm mt-1">
              {errors.policyStartDate}
            </p>
          )}
        </div>

        <div data-error={touched.paymentFrequency && !!errors.paymentFrequency}>
          <label className="block text-sm font-medium text-gray-700">
            Payment Frequency <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.paymentFrequency}
            onChange={(e) => onChange("paymentFrequency", e.target.value)}
            onBlur={() => onBlur("paymentFrequency")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.paymentFrequency && errors.paymentFrequency
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Semi-Annual">Semi-Annual</option>
            <option value="Annual">Annual</option>
          </select>
          {touched.paymentFrequency && errors.paymentFrequency && (
            <p className="text-red-500 text-sm mt-1">
              {errors.paymentFrequency}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderPreviousInsurance()}
      </div>

      {renderAutoFields()}
      {renderHomeFields()}
      {renderLifeFields()}
      {renderHealthFields()}
      {renderCommercialFields()}
    </div>
  );
};

export default StepInsuranceDetails;

