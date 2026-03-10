import { Lock } from "lucide-react";
import { formatPhoneNumber } from "./ApplicationFormPage";

const usStates = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY"
];

const StepPersonalInfo = ({
  formData,
  errors,
  touched,
  onChange,
  onBlur,
  onDobChange,
}) => {
  const handlePhoneChange = (e) => {
    const input = e.target.value || "";
    const digits = input.replace(/\D/g, "").slice(0, 10);
    onChange("phone", digits);
  };

  const phoneDisplay = formatPhoneNumber(formData.phone || "");

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 1: Claimant &amp; Policy Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div data-error={touched.firstName && !!errors.firstName}>
          <label className="block text-sm font-medium text-gray-700">
            First Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.firstName}
            onChange={(e) => onChange("firstName", e.target.value)}
            onBlur={() => onBlur("firstName")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.firstName && errors.firstName
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.firstName && errors.firstName && (
            <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
          )}
        </div>

        <div data-error={touched.lastName && !!errors.lastName}>
          <label className="block text-sm font-medium text-gray-700">
            Last Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.lastName}
            onChange={(e) => onChange("lastName", e.target.value)}
            onBlur={() => onBlur("lastName")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.lastName && errors.lastName
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.lastName && errors.lastName && (
            <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
          )}
        </div>

        <div data-error={touched.dateOfBirth && !!errors.dateOfBirth}>
          <label className="block text-sm font-medium text-gray-700">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => onDobChange(e.target.value)}
            onBlur={() => onBlur("dateOfBirth")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.dateOfBirth && errors.dateOfBirth
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.dateOfBirth && errors.dateOfBirth && (
            <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Age
          </label>
          <input
            type="text"
            value={formData.age ?? ""}
            readOnly
            className="mt-1 block w-full h-10 rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-500"
          />
        </div>

        <div data-error={touched.gender && !!errors.gender}>
          <label className="block text-sm font-medium text-gray-700">
            Gender <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.gender}
            onChange={(e) => onChange("gender", e.target.value)}
            onBlur={() => onBlur("gender")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.gender && errors.gender
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Non-Binary">Non-Binary</option>
            <option value="Prefer Not to Say">Prefer Not to Say</option>
          </select>
          {touched.gender && errors.gender && (
            <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
          )}
        </div>

        <div data-error={touched.email && !!errors.email}>
          <label className="block text-sm font-medium text-gray-700">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => onChange("email", e.target.value)}
            onBlur={() => onBlur("email")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.email && errors.email
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.email && errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        <div data-error={touched.phone && !!errors.phone}>
          <label className="block text-sm font-medium text-gray-700">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={phoneDisplay}
            onChange={handlePhoneChange}
            onBlur={() => onBlur("phone")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.phone && errors.phone
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.phone && errors.phone && (
            <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
          )}
        </div>

        <div data-error={touched.address1 && !!errors.address1}>
          <label className="block text-sm font-medium text-gray-700">
            Address Line 1 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.address1}
            onChange={(e) => onChange("address1", e.target.value)}
            onBlur={() => onBlur("address1")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.address1 && errors.address1
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.address1 && errors.address1 && (
            <p className="text-red-500 text-sm mt-1">{errors.address1}</p>
          )}
        </div>

        <div data-error={touched.address2 && !!errors.address2}>
          <label className="block text-sm font-medium text-gray-700">
            Address Line 2
          </label>
          <input
            type="text"
            value={formData.address2}
            onChange={(e) => onChange("address2", e.target.value)}
            onBlur={() => onBlur("address2")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.address2 && errors.address2
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.address2 && errors.address2 && (
            <p className="text-red-500 text-sm mt-1">{errors.address2}</p>
          )}
        </div>

        <div data-error={touched.city && !!errors.city}>
          <label className="block text-sm font-medium text-gray-700">
            City <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => onChange("city", e.target.value)}
            onBlur={() => onBlur("city")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.city && errors.city
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.city && errors.city && (
            <p className="text-red-500 text-sm mt-1">{errors.city}</p>
          )}
        </div>

        <div data-error={touched.state && !!errors.state}>
          <label className="block text-sm font-medium text-gray-700">
            State <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.state}
            onChange={(e) => onChange("state", e.target.value)}
            onBlur={() => onBlur("state")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.state && errors.state
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select state</option>
            {usStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {touched.state && errors.state && (
            <p className="text-red-500 text-sm mt-1">{errors.state}</p>
          )}
        </div>

        <div data-error={touched.zip && !!errors.zip}>
          <label className="block text-sm font-medium text-gray-700">
            ZIP Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.zip}
            onChange={(e) => onChange("zip", e.target.value.replace(/\D/g, "").slice(0, 5))}
            onBlur={() => onBlur("zip")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.zip && errors.zip
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.zip && errors.zip && (
            <p className="text-red-500 text-sm mt-1">{errors.zip}</p>
          )}
        </div>

        <div data-error={touched.ssnLast4 && !!errors.ssnLast4}>
          <label className="block text-sm font-medium text-gray-700">
            <span className="inline-flex items-center gap-1">
              <span>
                SSN (Last 4) <span className="text-red-500">*</span>
              </span>
              <Lock className="w-3.5 h-3.5 text-gray-500" />
            </span>
          </label>
          <input
            type="password"
            value={formData.ssnLast4}
            onChange={(e) =>
              onChange("ssnLast4", e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            onBlur={() => onBlur("ssnLast4")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.ssnLast4 && errors.ssnLast4
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.ssnLast4 && errors.ssnLast4 && (
            <p className="text-red-500 text-sm mt-1">{errors.ssnLast4}</p>
          )}
        </div>

        {/* Policy Number */}
        <div data-error={touched.policyNumber && !!errors.policyNumber}>
          <label className="block text-sm font-medium text-gray-700">
            Policy Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.policyNumber}
            onChange={(e) =>
              onChange("policyNumber", (e.target.value || "").toUpperCase())
            }
            onBlur={() => onBlur("policyNumber")}
            placeholder="POL-2026-123456"
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.policyNumber && errors.policyNumber
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {touched.policyNumber && errors.policyNumber && (
            <p className="text-red-500 text-sm mt-1">{errors.policyNumber}</p>
          )}
        </div>

        {/* Policy Type */}
        <div data-error={touched.policyType && !!errors.policyType}>
          <label className="block text-sm font-medium text-gray-700">
            Policy Type <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.policyType}
            onChange={(e) => onChange("policyType", e.target.value)}
            onBlur={() => onBlur("policyType")}
            className={`mt-1 block w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              touched.policyType && errors.policyType
                ? "border-red-500"
                : "border-gray-300"
            }`}
          >
            <option value="">Select policy type</option>
            <option value="Auto">Auto</option>
            <option value="Home/Property">Home/Property</option>
            <option value="Life">Life</option>
            <option value="Health/Medical">Health/Medical</option>
            <option value="Commercial">Commercial</option>
          </select>
          {touched.policyType && errors.policyType && (
            <p className="text-red-500 text-sm mt-1">{errors.policyType}</p>
          )}
        </div>

        {/* Policy Start Date */}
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

        {/* Policy Status (display only) */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Policy Status
          </label>
          <input
            type="text"
            value="Active"
            readOnly
            className="mt-1 block w-full h-10 rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700"
          />
          <p className="text-xs text-gray-400 mt-1">
            For demo purposes, all policies are treated as active.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StepPersonalInfo;

