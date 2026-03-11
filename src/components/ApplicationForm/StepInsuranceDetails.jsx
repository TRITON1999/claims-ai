const StepInsuranceDetails = ({
  formData,
  errors,
  touched,
  onChange,
  onBlur,
}) => {
  const vehicleBrandsAndModels = {
    "Maruti Suzuki": [
      "Swift",
      "Baleno",
      "WagonR",
      "Dzire",
      "Brezza",
      "Ertiga",
      "Alto",
      "Ciaz",
    ],
    Hyundai: [
      "i10",
      "i20",
      "Verna",
      "Creta",
      "Venue",
      "Aura",
      "Alcazar",
    ],
    Tata: ["Nexon", "Punch", "Altroz", "Harrier", "Safari", "Tiago", "Tigor"],
    Mahindra: ["XUV700", "Scorpio", "Thar", "Bolero", "XUV300"],
    Kia: ["Seltos", "Sonet", "Carens"],
    Toyota: ["Innova", "Fortuner", "Glanza", "Urban Cruiser Hyryder"],
    Honda: ["City", "Amaze", "WR-V"],
    Renault: ["Kwid", "Triber", "Kiger"],
    Nissan: ["Magnite", "Kicks"],
    Skoda: ["Slavia", "Kushaq"],
    Volkswagen: ["Virtus", "Taigun", "Polo"],
    MG: ["Hector", "Astor", "ZS EV"],
    Jeep: ["Compass", "Meridian"],
  };

  const vehicleBrands = Object.keys(vehicleBrandsAndModels);
  const modelsForSelectedBrand =
    vehicleBrandsAndModels[formData.vehicleMake] || [];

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

  const incidentDescriptionLength = (formData.incidentDescription || "").length;

  const renderCommonIncidentFields = () => (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div data-error={touched.incidentDate && !!errors.incidentDate}>
          <label className="block text-sm font-medium text-gray-700">
            Incident Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.incidentDate}
            onChange={(e) => onChange("incidentDate", e.target.value)}
            onBlur={() => onBlur("incidentDate")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.incidentDate && errors.incidentDate
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.incidentDate && errors.incidentDate && (
            <p className="text-red-500 text-sm mt-1">{errors.incidentDate}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Incident Time
          </label>
          <input
            type="time"
            value={formData.incidentTime}
            onChange={(e) => onChange("incidentTime", e.target.value)}
            onBlur={() => onBlur("incidentTime")}
            className="mt-1 block w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div
          className="md:col-span-2"
          data-error={touched.incidentLocation && !!errors.incidentLocation}
        >
          <label className="block text-sm font-medium text-gray-700">
            Incident Location <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.incidentLocation}
            onChange={(e) => onChange("incidentLocation", e.target.value)}
            onBlur={() => onBlur("incidentLocation")}
            placeholder="e.g., 123 Main St, Springfield, IL 62704"
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.incidentLocation && errors.incidentLocation
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.incidentLocation && errors.incidentLocation && (
            <p className="text-red-500 text-sm mt-1">
              {errors.incidentLocation}
            </p>
          )}
        </div>
      </div>

      <div
        className="mt-4"
        data-error={touched.incidentDescription && !!errors.incidentDescription}
      >
        <label className="block text-sm font-medium text-gray-700">
          Incident Description <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-500 mb-1">
          Describe what happened in detail.
        </p>
        <textarea
          rows={5}
          value={formData.incidentDescription}
          onChange={(e) => onChange("incidentDescription", e.target.value)}
          onBlur={() => onBlur("incidentDescription")}
          className={`mt-1 block w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            touched.incidentDescription && errors.incidentDescription
              ? "border-red-500"
              : "border-gray-300"
          }`}
        />
        <div className="flex justify-between mt-1">
          {touched.incidentDescription && errors.incidentDescription && (
            <p className="text-red-500 text-sm">
              {errors.incidentDescription}
            </p>
          )}
          <p className="text-xs text-gray-500 ml-auto">
            {incidentDescriptionLength} / 2000 characters
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div data-error={touched.claimedAmount && !!errors.claimedAmount}>
          <label className="block text-sm font-medium text-gray-700">
            Claimed Amount ($) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formatCurrency(formData.claimedAmount)}
            onChange={(e) =>
              handleCurrencyChange("claimedAmount", e.target.value)
            }
            onBlur={() => onBlur("claimedAmount")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.claimedAmount && errors.claimedAmount
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.claimedAmount && errors.claimedAmount && (
            <p className="text-red-500 text-sm mt-1">{errors.claimedAmount}</p>
          )}
        </div>

        <div data-error={touched.policeInvolved && !!errors.policeInvolved}>
          <label className="block text-sm font-medium text-gray-700">
            Were Police/Authorities Involved?{" "}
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
                  name="policeInvolved"
                  value={option}
                  checked={formData.policeInvolved === option}
                  onChange={(e) => onChange("policeInvolved", e.target.value)}
                  onBlur={() => onBlur("policeInvolved")}
                  className="h-4 w-4 text-blue-600 border-gray-300"
                />
                <span className="ml-2 text-gray-700">{option}</span>
              </label>
            ))}
          </div>
          {touched.policeInvolved && errors.policeInvolved && (
            <p className="text-red-500 text-sm mt-1">
              {errors.policeInvolved}
            </p>
          )}
        </div>

        {formData.policeInvolved === "Yes" && (
          <div data-error={touched.reportNumber && !!errors.reportNumber}>
            <label className="block text-sm font-medium text-gray-700">
              Report Number
            </label>
            <input
              type="text"
              value={formData.reportNumber}
              onChange={(e) => onChange("reportNumber", e.target.value)}
              onBlur={() => onBlur("reportNumber")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.reportNumber && errors.reportNumber
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.reportNumber && errors.reportNumber && (
              <p className="text-red-500 text-sm mt-1">
                {errors.reportNumber}
              </p>
            )}
          </div>
        )}

        <div data-error={touched.witnesses && !!errors.witnesses}>
          <label className="block text-sm font-medium text-gray-700">
            Were There Witnesses? <span className="text-red-500">*</span>
          </label>
          <div className="mt-1 flex gap-4">
            {["Yes", "No"].map((option) => (
              <label
                key={option}
                className="inline-flex items-center text-sm"
              >
                <input
                  type="radio"
                  name="witnesses"
                  value={option}
                  checked={formData.witnesses === option}
                  onChange={(e) => onChange("witnesses", e.target.value)}
                  onBlur={() => onBlur("witnesses")}
                  className="h-4 w-4 text-blue-600 border-gray-300"
                />
                <span className="ml-2 text-gray-700">{option}</span>
              </label>
            ))}
          </div>
          {touched.witnesses && errors.witnesses && (
            <p className="text-red-500 text-sm mt-1">{errors.witnesses}</p>
          )}
        </div>

        {formData.witnesses === "Yes" && (
          <>
            <div
              data-error={
                touched.numberOfWitnesses && !!errors.numberOfWitnesses
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Number of Witnesses <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.numberOfWitnesses}
                onChange={(e) =>
                  onChange("numberOfWitnesses", e.target.value)
                }
                onBlur={() => onBlur("numberOfWitnesses")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.numberOfWitnesses && errors.numberOfWitnesses
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.numberOfWitnesses && errors.numberOfWitnesses && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.numberOfWitnesses}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Witness Contact Info
              </label>
              <textarea
                rows={3}
                value={formData.witnessContactInfo}
                onChange={(e) =>
                  onChange("witnessContactInfo", e.target.value)
                }
                onBlur={() => onBlur("witnessContactInfo")}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        )}

        <div
          data-error={
            touched.reportedToOtherInsurer && !!errors.reportedToOtherInsurer
          }
        >
          <label className="block text-sm font-medium text-gray-700">
            Has This Been Reported to Any Other Insurer?{" "}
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
                  name="reportedToOtherInsurer"
                  value={option}
                  checked={formData.reportedToOtherInsurer === option}
                  onChange={(e) =>
                    onChange("reportedToOtherInsurer", e.target.value)
                  }
                  onBlur={() => onBlur("reportedToOtherInsurer")}
                  className="h-4 w-4 text-blue-600 border-gray-300"
                />
                <span className="ml-2 text-gray-700">{option}</span>
              </label>
            ))}
          </div>
          {touched.reportedToOtherInsurer && errors.reportedToOtherInsurer && (
            <p className="text-red-500 text-sm mt-1">
              {errors.reportedToOtherInsurer}
            </p>
          )}
        </div>

        {formData.reportedToOtherInsurer === "Yes" && (
          <div
            data-error={touched.otherInsurerName && !!errors.otherInsurerName}
          >
            <label className="block text-sm font-medium text-gray-700">
              Other Insurer Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.otherInsurerName}
              onChange={(e) => onChange("otherInsurerName", e.target.value)}
              onBlur={() => onBlur("otherInsurerName")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.otherInsurerName && errors.otherInsurerName
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.otherInsurerName && errors.otherInsurerName && (
              <p className="text-red-500 text-sm mt-1">
                {errors.otherInsurerName}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );

  const renderAutoFields = () => {
    if (formData.policyType !== "Auto") return null;
    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">Auto Incident Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.incidentType && !!errors.incidentType}>
            <label className="block text-sm font-medium text-gray-700">
              Incident Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.incidentType}
              onChange={(e) => onChange("incidentType", e.target.value)}
              onBlur={() => onBlur("incidentType")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.incidentType && errors.incidentType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select incident type</option>
              <option value="Collision">Collision</option>
              <option value="Theft">Theft</option>
              <option value="Vandalism">Vandalism</option>
              <option value="Hit and Run">Hit and Run</option>
              <option value="Natural Disaster">Natural Disaster</option>
              <option value="Mechanical Failure">Mechanical Failure</option>
              <option value="Other">Other</option>
            </select>
            {touched.incidentType && errors.incidentType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.incidentType}
              </p>
            )}
          </div>

          <div data-error={touched.vehicleMake && !!errors.vehicleMake}>
            <label className="block text-sm font-medium text-gray-700">
              Vehicle Brand <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.vehicleMake}
              onChange={(e) => {
                const nextBrand = e.target.value;
                onChange("vehicleMake", nextBrand);
                // Reset model when brand changes
                onChange("vehicleModel", "");
              }}
              onBlur={() => onBlur("vehicleMake")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.vehicleMake && errors.vehicleMake
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select vehicle brand</option>
              {vehicleBrands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
            {touched.vehicleMake && errors.vehicleMake && (
              <p className="text-red-500 text-sm mt-1">{errors.vehicleMake}</p>
            )}
          </div>

          <div data-error={touched.vehicleModel && !!errors.vehicleModel}>
            <label className="block text-sm font-medium text-gray-700">
              Vehicle Model <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.vehicleModel}
              onChange={(e) => onChange("vehicleModel", e.target.value)}
              onBlur={() => onBlur("vehicleModel")}
              disabled={!formData.vehicleMake}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.vehicleModel && errors.vehicleModel
                  ? "border-red-500"
                  : "border-gray-300"
              } ${!formData.vehicleMake ? "bg-gray-50 text-gray-400" : ""}`}
            >
              <option value="">
                {formData.vehicleMake
                  ? "Select vehicle model"
                  : "Select vehicle brand first"}
              </option>
              {modelsForSelectedBrand.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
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

          <div data-error={touched.licensePlate && !!errors.licensePlate}>
            <label className="block text-sm font-medium text-gray-700">
              License Plate <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.licensePlate}
              onChange={(e) =>
                onChange("licensePlate", e.target.value.toUpperCase())
              }
              onBlur={() => onBlur("licensePlate")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.licensePlate && errors.licensePlate
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.licensePlate && errors.licensePlate && (
              <p className="text-red-500 text-sm mt-1">
                {errors.licensePlate}
              </p>
            )}
          </div>

          <div data-error={touched.vehicleDrivable && !!errors.vehicleDrivable}>
            <label className="block text-sm font-medium text-gray-700">
              Was Vehicle Drivable After Incident?{" "}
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
                    name="vehicleDrivable"
                    value={option}
                    checked={formData.vehicleDrivable === option}
                    onChange={(e) =>
                      onChange("vehicleDrivable", e.target.value)
                    }
                    onBlur={() => onBlur("vehicleDrivable")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.vehicleDrivable && errors.vehicleDrivable && (
              <p className="text-red-500 text-sm mt-1">
                {errors.vehicleDrivable}
              </p>
            )}
          </div>

          <div
            data-error={touched.otherPartyInvolved && !!errors.otherPartyInvolved}
          >
            <label className="block text-sm font-medium text-gray-700">
              Other Party Involved? <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex gap-4">
              {["Yes", "No"].map((option) => (
                <label
                  key={option}
                  className="inline-flex items-center text-sm"
                >
                  <input
                    type="radio"
                    name="otherPartyInvolved"
                    value={option}
                    checked={formData.otherPartyInvolved === option}
                    onChange={(e) =>
                      onChange("otherPartyInvolved", e.target.value)
                    }
                    onBlur={() => onBlur("otherPartyInvolved")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.otherPartyInvolved && errors.otherPartyInvolved && (
              <p className="text-red-500 text-sm mt-1">
                {errors.otherPartyInvolved}
              </p>
            )}
          </div>

          {formData.otherPartyInvolved === "Yes" && (
            <>
              <div
                data-error={touched.otherPartyName && !!errors.otherPartyName}
              >
                <label className="block text-sm font-medium text-gray-700">
                  Other Party Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.otherPartyName}
                  onChange={(e) => onChange("otherPartyName", e.target.value)}
                  onBlur={() => onBlur("otherPartyName")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.otherPartyName && errors.otherPartyName
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.otherPartyName && errors.otherPartyName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.otherPartyName}
                  </p>
                )}
              </div>

              <div
                data-error={
                  touched.otherPartyInsurance && !!errors.otherPartyInsurance
                }
              >
                <label className="block text-sm font-medium text-gray-700">
                  Other Party Insurance <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.otherPartyInsurance}
                  onChange={(e) =>
                    onChange("otherPartyInsurance", e.target.value)
                  }
                  onBlur={() => onBlur("otherPartyInsurance")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.otherPartyInsurance && errors.otherPartyInsurance
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.otherPartyInsurance && errors.otherPartyInsurance && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.otherPartyInsurance}
                  </p>
                )}
              </div>

              <div
                data-error={
                  touched.otherPartyContact && !!errors.otherPartyContact
                }
              >
                <label className="block text-sm font-medium text-gray-700">
                  Other Party Contact <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.otherPartyContact}
                  onChange={(e) =>
                    onChange("otherPartyContact", e.target.value)
                  }
                  onBlur={() => onBlur("otherPartyContact")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.otherPartyContact && errors.otherPartyContact
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.otherPartyContact && errors.otherPartyContact && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.otherPartyContact}
                  </p>
                )}
              </div>
            </>
          )}

          <div
            data-error={
              touched.repairEstimateAvailable && !!errors.repairEstimateAvailable
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Repair Estimate Available?{" "}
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
                    name="repairEstimateAvailable"
                    value={option}
                    checked={formData.repairEstimateAvailable === option}
                    onChange={(e) =>
                      onChange("repairEstimateAvailable", e.target.value)
                    }
                    onBlur={() => onBlur("repairEstimateAvailable")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.repairEstimateAvailable &&
              errors.repairEstimateAvailable && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.repairEstimateAvailable}
                </p>
              )}
          </div>

          {formData.repairEstimateAvailable === "Yes" && (
            <div
              data-error={
                touched.estimatedRepairCost && !!errors.estimatedRepairCost
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Estimated Repair Cost ($){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formatCurrency(formData.estimatedRepairCost)}
                onChange={(e) =>
                  handleCurrencyChange("estimatedRepairCost", e.target.value)
                }
                onBlur={() => onBlur("estimatedRepairCost")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.estimatedRepairCost && errors.estimatedRepairCost
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.estimatedRepairCost && errors.estimatedRepairCost && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.estimatedRepairCost}
                </p>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  const renderHomeFields = () => {
    if (formData.policyType !== "Home/Property") return null;

    const affectedAreas = [
      "Roof",
      "Foundation",
      "Interior Walls",
      "Exterior",
      "Plumbing",
      "Electrical",
      "HVAC",
      "Personal Belongings",
      "Landscaping",
      "Other",
    ];

    const toggleAffectedArea = (area) => {
      const current = formData.affectedAreas || [];
      if (current.includes(area)) {
        onChange(
          "affectedAreas",
          current.filter((a) => a !== area)
        );
      } else {
        onChange("affectedAreas", [...current, area]);
      }
    };

    const handlePropertySameAsPersonalChange = (checked) => {
      if (checked) {
        onChange("propertyAddressSameAsPersonal", true);
        onChange("propertyAddress1", formData.address1);
        onChange("propertyAddress2", formData.address2);
        onChange("propertyCity", formData.city);
        onChange("propertyState", formData.state);
        onChange("propertyZip", formData.zip);
      } else {
        onChange("propertyAddressSameAsPersonal", false);
      }
    };

    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">
          Home/Property Incident Details
        </h4>
        <div className="space-y-4">
          <div data-error={touched.incidentType && !!errors.incidentType}>
            <label className="block text-sm font-medium text-gray-700">
              Incident Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.incidentType}
              onChange={(e) => onChange("incidentType", e.target.value)}
              onBlur={() => onBlur("incidentType")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.incidentType && errors.incidentType
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select incident type</option>
              <option value="Fire">Fire</option>
              <option value="Water Damage">Water Damage</option>
              <option value="Storm/Wind">Storm/Wind</option>
              <option value="Theft/Burglary">Theft/Burglary</option>
              <option value="Vandalism">Vandalism</option>
              <option value="Natural Disaster">Natural Disaster</option>
              <option value="Structural Damage">Structural Damage</option>
              <option value="Other">Other</option>
            </select>
            {touched.incidentType && errors.incidentType && (
              <p className="text-red-500 text-sm mt-1">
                {errors.incidentType}
              </p>
            )}
          </div>

          <div>
            <label className="inline-flex items-center text-sm">
              <input
                type="checkbox"
                checked={formData.propertyAddressSameAsPersonal}
                onChange={(e) =>
                  handlePropertySameAsPersonalChange(e.target.checked)
                }
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
            </label>
            <span className="ml-2 text-gray-700 text-sm">
              Property Address Same as Personal
            </span>
          </div>

          {!formData.propertyAddressSameAsPersonal && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                data-error={
                  touched.propertyAddress1 && !!errors.propertyAddress1
                }
              >
                <label className="block text-sm font-medium text-gray-700">
                  Property Address Line 1{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.propertyAddress1}
                  onChange={(e) =>
                    onChange("propertyAddress1", e.target.value)
                  }
                  onBlur={() => onBlur("propertyAddress1")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.propertyAddress1 && errors.propertyAddress1
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.propertyAddress1 && errors.propertyAddress1 && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.propertyAddress1}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Property Address Line 2
                </label>
                <input
                  type="text"
                  value={formData.propertyAddress2}
                  onChange={(e) =>
                    onChange("propertyAddress2", e.target.value)
                  }
                  onBlur={() => onBlur("propertyAddress2")}
                  className="mt-1 block w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div
                data-error={touched.propertyCity && !!errors.propertyCity}
              >
                <label className="block text-sm font-medium text-gray-700">
                  Property City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.propertyCity}
                  onChange={(e) => onChange("propertyCity", e.target.value)}
                  onBlur={() => onBlur("propertyCity")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.propertyCity && errors.propertyCity
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.propertyCity && errors.propertyCity && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.propertyCity}
                  </p>
                )}
              </div>

              <div
                data-error={touched.propertyState && !!errors.propertyState}
              >
                <label className="block text-sm font-medium text-gray-700">
                  Property State <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.propertyState}
                  onChange={(e) => onChange("propertyState", e.target.value)}
                  onBlur={() => onBlur("propertyState")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.propertyState && errors.propertyState
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.propertyState && errors.propertyState && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.propertyState}
                  </p>
                )}
              </div>

              <div
                data-error={touched.propertyZip && !!errors.propertyZip}
              >
                <label className="block text-sm font-medium text-gray-700">
                  Property ZIP Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.propertyZip}
                  onChange={(e) =>
                    onChange(
                      "propertyZip",
                      e.target.value.replace(/\D/g, "").slice(0, 5)
                    )
                  }
                  onBlur={() => onBlur("propertyZip")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.propertyZip && errors.propertyZip
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.propertyZip && errors.propertyZip && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.propertyZip}
                  </p>
                )}
              </div>
            </div>
          )}

          <div
            data-error={touched.affectedAreas && !!errors.affectedAreas}
          >
            <label className="block text-sm font-medium text-gray-700">
              Affected Area(s) <span className="text-red-500">*</span>
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {affectedAreas.map((area) => (
                <label key={area} className="inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={(formData.affectedAreas || []).includes(area)}
                    onChange={() => toggleAffectedArea(area)}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-gray-700">{area}</span>
                </label>
              ))}
            </div>
            {touched.affectedAreas && errors.affectedAreas && (
              <p className="text-red-500 text-sm mt-1">
                {errors.affectedAreas}
              </p>
            )}
          </div>

          <div data-error={touched.isHabitable && !!errors.isHabitable}>
            <label className="block text-sm font-medium text-gray-700">
              Is Property Currently Habitable?{" "}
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
                    name="isHabitable"
                    value={option}
                    checked={formData.isHabitable === option}
                    onChange={(e) => onChange("isHabitable", e.target.value)}
                    onBlur={() => onBlur("isHabitable")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.isHabitable && errors.isHabitable && (
              <p className="text-red-500 text-sm mt-1">
                {errors.isHabitable}
              </p>
            )}
          </div>

          <div
            data-error={
              touched.emergencyRepairsDone && !!errors.emergencyRepairsDone
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Emergency Repairs Done? <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex gap-4">
              {["Yes", "No"].map((option) => (
                <label
                  key={option}
                  className="inline-flex items-center text-sm"
                >
                  <input
                    type="radio"
                    name="emergencyRepairsDone"
                    value={option}
                    checked={formData.emergencyRepairsDone === option}
                    onChange={(e) =>
                      onChange("emergencyRepairsDone", e.target.value)
                    }
                    onBlur={() => onBlur("emergencyRepairsDone")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.emergencyRepairsDone && errors.emergencyRepairsDone && (
              <p className="text-red-500 text-sm mt-1">
                {errors.emergencyRepairsDone}
              </p>
            )}
          </div>

          {formData.emergencyRepairsDone === "Yes" && (
            <div
              data-error={
                touched.emergencyRepairCost && !!errors.emergencyRepairCost
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Emergency Repair Cost ($){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formatCurrency(formData.emergencyRepairCost)}
                onChange={(e) =>
                  handleCurrencyChange("emergencyRepairCost", e.target.value)
                }
                onBlur={() => onBlur("emergencyRepairCost")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.emergencyRepairCost && errors.emergencyRepairCost
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.emergencyRepairCost && errors.emergencyRepairCost && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.emergencyRepairCost}
                </p>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  const renderHealthFields = () => {
    if (formData.policyType !== "Health/Medical") return null;
    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">
          Health/Medical Claim Details
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.claimTypeHealth && !!errors.claimTypeHealth}>
            <label className="block text-sm font-medium text-gray-700">
              Claim Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.claimTypeHealth}
              onChange={(e) => onChange("claimTypeHealth", e.target.value)}
              onBlur={() => onBlur("claimTypeHealth")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.claimTypeHealth && errors.claimTypeHealth
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select claim type</option>
              <option value="Hospitalization">Hospitalization</option>
              <option value="Surgery">Surgery</option>
              <option value="Emergency Room">Emergency Room</option>
              <option value="Outpatient Treatment">Outpatient Treatment</option>
              <option value="Prescription">Prescription</option>
              <option value="Specialist Visit">Specialist Visit</option>
              <option value="Diagnostic Tests">Diagnostic Tests</option>
              <option value="Rehabilitation">Rehabilitation</option>
              <option value="Other">Other</option>
            </select>
            {touched.claimTypeHealth && errors.claimTypeHealth && (
              <p className="text-red-500 text-sm mt-1">
                {errors.claimTypeHealth}
              </p>
            )}
          </div>

          <div
            data-error={
              touched.healthcareProviderName && !!errors.healthcareProviderName
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Healthcare Provider Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.healthcareProviderName}
              onChange={(e) =>
                onChange("healthcareProviderName", e.target.value)
              }
              onBlur={() => onBlur("healthcareProviderName")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.healthcareProviderName && errors.healthcareProviderName
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.healthcareProviderName &&
              errors.healthcareProviderName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.healthcareProviderName}
                </p>
              )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Healthcare Provider Address
            </label>
            <input
              type="text"
              value={formData.healthcareProviderAddress}
              onChange={(e) =>
                onChange("healthcareProviderAddress", e.target.value)
              }
              onBlur={() => onBlur("healthcareProviderAddress")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.healthcareProviderAddress &&
                errors.healthcareProviderAddress
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.healthcareProviderAddress &&
              errors.healthcareProviderAddress && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.healthcareProviderAddress}
                </p>
              )}
          </div>

          <div data-error={touched.dateOfService && !!errors.dateOfService}>
            <label className="block text-sm font-medium text-gray-700">
              Date of Service <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.dateOfService}
              onChange={(e) => onChange("dateOfService", e.target.value)}
              onBlur={() => onBlur("dateOfService")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.dateOfService && errors.dateOfService
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.dateOfService && errors.dateOfService && (
              <p className="text-red-500 text-sm mt-1">
                {errors.dateOfService}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.diagnosis && !!errors.diagnosis}>
            <label className="block text-sm font-medium text-gray-700">
              Diagnosis/Condition <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.diagnosis}
              onChange={(e) => onChange("diagnosis", e.target.value)}
              onBlur={() => onBlur("diagnosis")}
              className={`mt-1 block w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.diagnosis && errors.diagnosis
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.diagnosis && errors.diagnosis && (
              <p className="text-red-500 text-sm mt-1">{errors.diagnosis}</p>
            )}
          </div>

          <div
            data-error={
              touched.treatmentDescription && !!errors.treatmentDescription
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Treatment Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.treatmentDescription}
              onChange={(e) =>
                onChange("treatmentDescription", e.target.value)
              }
              onBlur={() => onBlur("treatmentDescription")}
              className={`mt-1 block w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.treatmentDescription && errors.treatmentDescription
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.treatmentDescription && errors.treatmentDescription && (
              <p className="text-red-500 text-sm mt-1">
                {errors.treatmentDescription}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            data-error={
              touched.preExistingCondition && !!errors.preExistingCondition
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Is This Related to a Pre-existing Condition?{" "}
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
                    name="preExistingCondition"
                    value={option}
                    checked={formData.preExistingCondition === option}
                    onChange={(e) =>
                      onChange("preExistingCondition", e.target.value)
                    }
                    onBlur={() => onBlur("preExistingCondition")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.preExistingCondition && errors.preExistingCondition && (
              <p className="text-red-500 text-sm mt-1">
                {errors.preExistingCondition}
              </p>
            )}
          </div>

          <div
            data-error={
              touched.referralFromPrimary && !!errors.referralFromPrimary
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Referral From Primary Physician?{" "}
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
                    name="referralFromPrimary"
                    value={option}
                    checked={formData.referralFromPrimary === option}
                    onChange={(e) =>
                      onChange("referralFromPrimary", e.target.value)
                    }
                    onBlur={() => onBlur("referralFromPrimary")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.referralFromPrimary && errors.referralFromPrimary && (
              <p className="text-red-500 text-sm mt-1">
                {errors.referralFromPrimary}
              </p>
            )}
          </div>
        </div>
      </>
    );
  };

  const renderLifeFields = () => {
    if (formData.policyType !== "Life") return null;
    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">
          Life Claim Details
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.claimTypeLife && !!errors.claimTypeLife}>
            <label className="block text-sm font-medium text-gray-700">
              Claim Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.claimTypeLife}
              onChange={(e) => onChange("claimTypeLife", e.target.value)}
              onBlur={() => onBlur("claimTypeLife")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.claimTypeLife && errors.claimTypeLife
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select claim type</option>
              <option value="Death Benefit">Death Benefit</option>
              <option value="Terminal Illness">Terminal Illness</option>
              <option value="Accidental Death">Accidental Death</option>
              <option value="Dismemberment">Dismemberment</option>
            </select>
            {touched.claimTypeLife && errors.claimTypeLife && (
              <p className="text-red-500 text-sm mt-1">
                {errors.claimTypeLife}
              </p>
            )}
          </div>

          <div
            data-error={
              touched.claimantRelationship && !!errors.claimantRelationship
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Claimant Relationship to Insured{" "}
              <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.claimantRelationship}
              onChange={(e) =>
                onChange("claimantRelationship", e.target.value)
              }
              onBlur={() => onBlur("claimantRelationship")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.claimantRelationship && errors.claimantRelationship
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select relationship</option>
              <option value="Self">Self</option>
              <option value="Spouse">Spouse</option>
              <option value="Child">Child</option>
              <option value="Parent">Parent</option>
              <option value="Beneficiary">Beneficiary</option>
              <option value="Other">Other</option>
            </select>
            {touched.claimantRelationship && errors.claimantRelationship && (
              <p className="text-red-500 text-sm mt-1">
                {errors.claimantRelationship}
              </p>
            )}
          </div>

          {formData.claimantRelationship !== "Self" && (
            <div
              data-error={
                touched.insuredPersonName && !!errors.insuredPersonName
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Insured Person&apos;s Name{" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.insuredPersonName}
                onChange={(e) =>
                  onChange("insuredPersonName", e.target.value)
                }
                onBlur={() => onBlur("insuredPersonName")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.insuredPersonName && errors.insuredPersonName
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.insuredPersonName && errors.insuredPersonName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.insuredPersonName}
                </p>
              )}
            </div>
          )}

          <div data-error={touched.dateOfEvent && !!errors.dateOfEvent}>
            <label className="block text-sm font-medium text-gray-700">
              Date of Event <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.dateOfEvent}
              onChange={(e) => onChange("dateOfEvent", e.target.value)}
              onBlur={() => onBlur("dateOfEvent")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.dateOfEvent && errors.dateOfEvent
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.dateOfEvent && errors.dateOfEvent && (
              <p className="text-red-500 text-sm mt-1">
                {errors.dateOfEvent}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div data-error={touched.cause && !!errors.cause}>
            <label className="block text-sm font-medium text-gray-700">
              Cause <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.cause}
              onChange={(e) => onChange("cause", e.target.value)}
              onBlur={() => onBlur("cause")}
              className={`mt-1 block w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.cause && errors.cause
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.cause && errors.cause && (
              <p className="text-red-500 text-sm mt-1">{errors.cause}</p>
            )}
          </div>

          <div
            data-error={
              touched.attendingPhysicianName &&
              !!errors.attendingPhysicianName
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Attending Physician Name{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.attendingPhysicianName}
              onChange={(e) =>
                onChange("attendingPhysicianName", e.target.value)
              }
              onBlur={() => onBlur("attendingPhysicianName")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.attendingPhysicianName &&
                errors.attendingPhysicianName
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.attendingPhysicianName &&
              errors.attendingPhysicianName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.attendingPhysicianName}
                </p>
              )}
          </div>
        </div>
      </>
    );
  };

  const renderCommercialFields = () => {
    if (formData.policyType !== "Commercial") return null;
    return (
      <>
        <h4 className="text-md font-semibold mt-6 mb-2">
          Commercial Claim Details
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            data-error={
              touched.claimTypeCommercial && !!errors.claimTypeCommercial
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Claim Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.claimTypeCommercial}
              onChange={(e) =>
                onChange("claimTypeCommercial", e.target.value)
              }
              onBlur={() => onBlur("claimTypeCommercial")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.claimTypeCommercial && errors.claimTypeCommercial
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            >
              <option value="">Select claim type</option>
              <option value="Property Damage">Property Damage</option>
              <option value="Liability">Liability</option>
              <option value="Business Interruption">
                Business Interruption
              </option>
              <option value="Workers Compensation">Workers Compensation</option>
              <option value="Professional Liability">
                Professional Liability
              </option>
              <option value="Product Liability">Product Liability</option>
              <option value="Other">Other</option>
            </select>
            {touched.claimTypeCommercial && errors.claimTypeCommercial && (
              <p className="text-red-500 text-sm mt-1">
                {errors.claimTypeCommercial}
              </p>
            )}
          </div>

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

          <div
            data-error={
              touched.businessLocation && !!errors.businessLocation
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Business Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.businessLocation}
              onChange={(e) => onChange("businessLocation", e.target.value)}
              onBlur={() => onBlur("businessLocation")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.businessLocation && errors.businessLocation
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.businessLocation && errors.businessLocation && (
              <p className="text-red-500 text-sm mt-1">
                {errors.businessLocation}
              </p>
            )}
          </div>

          <div
            data-error={
              touched.numberOfPeopleAffected &&
              !!errors.numberOfPeopleAffected
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Number of People Affected
            </label>
            <input
              type="number"
              value={formData.numberOfPeopleAffected}
              onChange={(e) =>
                onChange("numberOfPeopleAffected", e.target.value)
              }
              onBlur={() => onBlur("numberOfPeopleAffected")}
              className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                touched.numberOfPeopleAffected &&
                errors.numberOfPeopleAffected
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {touched.numberOfPeopleAffected &&
              errors.numberOfPeopleAffected && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.numberOfPeopleAffected}
                </p>
              )}
          </div>

          <div
            data-error={
              touched.businessOperationsImpacted &&
              !!errors.businessOperationsImpacted
            }
          >
            <label className="block text-sm font-medium text-gray-700">
              Business Operations Impacted?{" "}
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
                    name="businessOperationsImpacted"
                    value={option}
                    checked={formData.businessOperationsImpacted === option}
                    onChange={(e) =>
                      onChange("businessOperationsImpacted", e.target.value)
                    }
                    onBlur={() => onBlur("businessOperationsImpacted")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.businessOperationsImpacted &&
              errors.businessOperationsImpacted && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.businessOperationsImpacted}
                </p>
              )}
          </div>

          {formData.businessOperationsImpacted === "Yes" && (
            <div
              data-error={
                touched.estimatedDailyRevenueLoss &&
                !!errors.estimatedDailyRevenueLoss
              }
            >
              <label className="block text-sm font-medium text-gray-700">
                Estimated Daily Revenue Loss ($){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formatCurrency(formData.estimatedDailyRevenueLoss)}
                onChange={(e) =>
                  handleCurrencyChange(
                    "estimatedDailyRevenueLoss",
                    e.target.value
                  )
                }
                onBlur={() => onBlur("estimatedDailyRevenueLoss")}
                className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  touched.estimatedDailyRevenueLoss &&
                  errors.estimatedDailyRevenueLoss
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {touched.estimatedDailyRevenueLoss &&
                errors.estimatedDailyRevenueLoss && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.estimatedDailyRevenueLoss}
                  </p>
                )}
            </div>
          )}

          <div
            data-error={touched.thirdPartyClaim && !!errors.thirdPartyClaim}
          >
            <label className="block text-sm font-medium text-gray-700">
              Third Party Claim? <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex gap-4">
              {["Yes", "No"].map((option) => (
                <label
                  key={option}
                  className="inline-flex items-center text-sm"
                >
                  <input
                    type="radio"
                    name="thirdPartyClaim"
                    value={option}
                    checked={formData.thirdPartyClaim === option}
                    onChange={(e) =>
                      onChange("thirdPartyClaim", e.target.value)
                    }
                    onBlur={() => onBlur("thirdPartyClaim")}
                    className="h-4 w-4 text-blue-600 border-gray-300"
                  />
                  <span className="ml-2 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {touched.thirdPartyClaim && errors.thirdPartyClaim && (
              <p className="text-red-500 text-sm mt-1">
                {errors.thirdPartyClaim}
              </p>
            )}
          </div>

          {formData.thirdPartyClaim === "Yes" && (
            <>
              <div
                data-error={touched.thirdPartyName && !!errors.thirdPartyName}
              >
                <label className="block text-sm font-medium text-gray-700">
                  Third Party Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.thirdPartyName}
                  onChange={(e) =>
                    onChange("thirdPartyName", e.target.value)
                  }
                  onBlur={() => onBlur("thirdPartyName")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.thirdPartyName && errors.thirdPartyName
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.thirdPartyName && errors.thirdPartyName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.thirdPartyName}
                  </p>
                )}
              </div>

              <div
                data-error={
                  touched.thirdPartyContact && !!errors.thirdPartyContact
                }
              >
                <label className="block text-sm font-medium text-gray-700">
                  Third Party Contact <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.thirdPartyContact}
                  onChange={(e) =>
                    onChange("thirdPartyContact", e.target.value)
                  }
                  onBlur={() => onBlur("thirdPartyContact")}
                  className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    touched.thirdPartyContact && errors.thirdPartyContact
                      ? "border-red-500"
                      : "border-gray-300"
                  }`}
                />
                {touched.thirdPartyContact && errors.thirdPartyContact && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.thirdPartyContact}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </>
    );
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 2: Incident Details
      </h3>
      {renderCommonIncidentFields()}
      {renderAutoFields()}
      {renderHomeFields()}
      {renderHealthFields()}
      {renderLifeFields()}
      {renderCommercialFields()}
    </div>
  );
};

export default StepInsuranceDetails;

