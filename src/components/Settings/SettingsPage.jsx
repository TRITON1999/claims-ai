import { useEffect, useMemo, useState } from "react";
import { useSettings } from "../../context/SettingsContext";
import { defaultSettings } from "../../data/defaultSettings";

const TABS = [
  { id: "risk", label: "Risk Thresholds" },
  { id: "checklist", label: "Checklist Configuration" },
  { id: "notifications", label: "Notification Settings" },
  { id: "system", label: "System Preferences" }
];

const checklistMeta = {
  doc_confidence: { label: "Document Classification Confidence" },
  doc_external_data: { label: "External Data Match" },
  elig_credit: {
    label: "Credit Score Eligibility",
    thresholdField: "minCreditScore",
    thresholdLabel: "Minimum Credit Score"
  },
  elig_bankruptcy: { label: "Bankruptcy History Check" },
  elig_driving: { label: "Driving Record Check" },
  elig_vehicle_age: { label: "Vehicle Age Eligibility" },
  elig_flood: { label: "Flood Zone Eligibility" },
  elig_property_age: { label: "Property Age Eligibility" },
  elig_age_life: { label: "Applicant Age Eligibility (Life)" },
  elig_liens: { label: "Liens / Judgments Check" },
  elig_coverage: {
    label: "Coverage Amount Eligibility",
    thresholdField: "maxCoverageAutoApproval",
    thresholdLabel: "Max Coverage for Auto-Approval"
  }
};

const Toast = ({ message, onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-lg">
      {message}
    </div>
  );
};

const TabButton = ({ id, label, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={() => onClick(id)}
      className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-indigo-500 text-indigo-600"
          : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
      }`}
    >
      {label}
    </button>
  );
};

const Toggle = ({ checked, onChange, label }) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2"
    >
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          checked ? "bg-indigo-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-1"
          }`}
        />
      </span>
      <span className="text-xs font-medium text-gray-700">
        {checked ? "ON" : "OFF"}
      </span>
      {label ? (
        <span className="text-sm font-medium text-gray-900">{label}</span>
      ) : null}
    </button>
  );
};

const NumberInput = ({ value, onChange, min, max, step = 1, suffix }) => {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        className="w-28 rounded-md border border-gray-300 px-2 py-1 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const next = e.target.value === "" ? "" : Number(e.target.value);
          onChange(next);
        }}
      />
      {suffix ? (
        <span className="text-xs font-medium text-gray-500">{suffix}</span>
      ) : null}
    </div>
  );
};

const RangeRow = ({
  id,
  label,
  description,
  min,
  max,
  step = 1,
  value,
  defaultValue,
  onChange,
  onReset
}) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
          {description ? (
            <p className="mt-1 text-xs text-gray-500">{description}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onReset(id)}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          Reset
        </button>
      </div>
      <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={typeof value === "number" ? value : defaultValue}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-indigo-600"
        />
        <div className="flex items-center gap-2">
          <NumberInput
            value={value}
            onChange={onChange}
            min={min}
            max={max}
            step={step}
          />
          <span className="text-xs text-gray-500">Default: {defaultValue}</span>
        </div>
      </div>
    </div>
  );
};

const SettingsPage = () => {
  const { settings, updateSettings, resetSettings } = useSettings();
  const [activeTab, setActiveTab] = useState("risk");
  const [localSettings, setLocalSettings] = useState(settings);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const checklistEntries = useMemo(
    () => Object.entries(settings.checklistToggles || {}),
    [settings.checklistToggles]
  );

  const updateLocalField = (field, value) => {
    setLocalSettings((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const updateChecklistToggle = (key, value) => {
    setLocalSettings((prev) => ({
      ...prev,
      checklistToggles: {
        ...(prev.checklistToggles || {}),
        [key]: value
      }
    }));
  };

  const handleResetSingleThreshold = (field) => {
    if (!(field in defaultSettings)) return;
    setLocalSettings((prev) => ({
      ...prev,
      [field]: defaultSettings[field]
    }));
  };

  const handleSaveForTab = (tabId) => {
    const payload = {};

    if (tabId === "risk") {
      payload.stpThreshold = localSettings.stpThreshold;
      payload.lowRiskMax = localSettings.lowRiskMax;
      payload.mediumRiskMax = localSettings.mediumRiskMax;
      payload.highRiskMax = localSettings.highRiskMax;
      payload.minCreditScore = localSettings.minCreditScore;
      payload.maxFraudScore = localSettings.maxFraudScore;
      payload.maxClaimsPredictionForSTP =
        localSettings.maxClaimsPredictionForSTP;
      payload.maxCoverageAutoApproval = localSettings.maxCoverageAutoApproval;
    } else if (tabId === "checklist") {
      payload.checklistToggles = localSettings.checklistToggles;
      payload.minCreditScore = localSettings.minCreditScore;
      payload.maxCoverageAutoApproval = localSettings.maxCoverageAutoApproval;
    } else if (tabId === "notifications") {
      payload.emailNotificationsEnabled = localSettings.emailNotificationsEnabled;
      payload.notifyOnNewApplication = localSettings.notifyOnNewApplication;
      payload.notifyOnHighPriorityFlag = localSettings.notifyOnHighPriorityFlag;
      payload.notifyOnSTPApproval = localSettings.notifyOnSTPApproval;
      payload.notifyOnHumanReviewRequired =
        localSettings.notifyOnHumanReviewRequired;
      payload.notifyOnInfoRequested = localSettings.notifyOnInfoRequested;
      payload.escalationTimeHours = localSettings.escalationTimeHours;
      payload.escalationRecipient = localSettings.escalationRecipient;
    } else if (tabId === "system") {
      payload.defaultAssignee = localSettings.defaultAssignee;
      payload.autoStartProcessing = localSettings.autoStartProcessing;
      payload.showTechnicalDetails = localSettings.showTechnicalDetails;
      payload.auditLogRetentionDays = localSettings.auditLogRetentionDays;
      payload.maxConcurrentReviews = localSettings.maxConcurrentReviews;
    }

    updateSettings(payload);
    setToastMessage("Settings saved successfully.");
  };

  const handleResetAll = () => {
    const confirmed = window.confirm(
      "Reset all settings to their default values? This cannot be undone."
    );
    if (!confirmed) return;
    resetSettings();
    setLocalSettings(defaultSettings);
    setToastMessage("All settings reset to defaults.");
  };

  const renderRiskTab = () => {
    return (
      <div className="space-y-4">
        <RangeRow
          id="stpThreshold"
          label="STP Confidence Threshold"
          description="Minimum confidence score required for straight-through processing (STP)."
          min={0}
          max={100}
          step={1}
          value={localSettings.stpThreshold}
          defaultValue={defaultSettings.stpThreshold}
          onChange={(val) => updateLocalField("stpThreshold", val)}
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="lowRiskMax"
          label="Low Risk Range Max"
          description="Upper bound for applications considered low risk."
          min={0}
          max={100}
          step={1}
          value={localSettings.lowRiskMax}
          defaultValue={defaultSettings.lowRiskMax}
          onChange={(val) => updateLocalField("lowRiskMax", val)}
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="mediumRiskMax"
          label="Medium Risk Range Max"
          description="Upper bound for applications considered medium risk."
          min={0}
          max={100}
          step={1}
          value={localSettings.mediumRiskMax}
          defaultValue={defaultSettings.mediumRiskMax}
          onChange={(val) => updateLocalField("mediumRiskMax", val)}
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="highRiskMax"
          label="High Risk Range Max"
          description="Upper bound for applications considered high risk."
          min={0}
          max={100}
          step={1}
          value={localSettings.highRiskMax}
          defaultValue={defaultSettings.highRiskMax}
          onChange={(val) => updateLocalField("highRiskMax", val)}
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="minCreditScore"
          label="Minimum Credit Score"
          description="Minimum credit score required for eligibility."
          min={300}
          max={850}
          step={5}
          value={localSettings.minCreditScore}
          defaultValue={defaultSettings.minCreditScore}
          onChange={(val) => updateLocalField("minCreditScore", val)}
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="maxFraudScore"
          label="Maximum Fraud Score"
          description="Maximum acceptable fraud risk score."
          min={0}
          max={100}
          step={1}
          value={localSettings.maxFraudScore}
          defaultValue={defaultSettings.maxFraudScore}
          onChange={(val) => updateLocalField("maxFraudScore", val)}
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="maxClaimsPredictionForSTP"
          label="Max Claims Prediction for STP"
          description="Upper bound on predicted claims frequency for STP eligibility."
          min={0}
          max={100}
          step={1}
          value={localSettings.maxClaimsPredictionForSTP}
          defaultValue={defaultSettings.maxClaimsPredictionForSTP}
          onChange={(val) =>
            updateLocalField("maxClaimsPredictionForSTP", val)
          }
          onReset={handleResetSingleThreshold}
        />
        <RangeRow
          id="maxCoverageAutoApproval"
          label="Max Coverage for Auto-Approval"
          description="Maximum coverage amount eligible for automatic approval."
          min={0}
          max={10000000}
          step={50000}
          value={localSettings.maxCoverageAutoApproval}
          defaultValue={defaultSettings.maxCoverageAutoApproval}
          onChange={(val) => updateLocalField("maxCoverageAutoApproval", val)}
          onReset={handleResetSingleThreshold}
        />
      </div>
    );
  };

  const renderChecklistTab = () => {
    return (
      <div className="space-y-3">
        <p className="text-xs text-gray-600">
          Toggle checklist items ON/OFF. Items turned OFF appear as &quot;N/A&quot;
          on the checklist screen and are excluded from pass rate calculations.
          Items with thresholds also expose an editable value.
        </p>
        <div className="space-y-3">
          {checklistEntries.map(([key, enabled]) => {
            const meta = checklistMeta[key] || { label: key };
            const thresholdField = meta.thresholdField;
            const thresholdLabel = meta.thresholdLabel;

            return (
              <div
                key={key}
                className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-gray-900">
                    {meta.label}
                  </span>
                  <span className="text-xs text-gray-500">
                    Key: <span className="font-mono">{key}</span>
                  </span>
                </div>
                <div className="flex flex-col items-start gap-2 md:flex-row md:items-center">
                  <Toggle
                    checked={enabled}
                    onChange={(val) => updateChecklistToggle(key, val)}
                  />
                  {thresholdField ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">
                        {thresholdLabel}
                      </span>
                      <NumberInput
                        value={localSettings[thresholdField]}
                        onChange={(val) =>
                          updateLocalField(thresholdField, val)
                        }
                        min={
                          thresholdField === "minCreditScore"
                            ? 300
                            : thresholdField === "maxCoverageAutoApproval"
                            ? 0
                            : undefined
                        }
                        step={
                          thresholdField === "minCreditScore"
                            ? 5
                            : thresholdField === "maxCoverageAutoApproval"
                            ? 50000
                            : 1
                        }
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderNotificationsTab = () => {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-900">
            Email & Escalation Notifications
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Configure which events generate notifications. These values are
            stored in settings and can be wired to a real notification system.
          </p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Toggle
              checked={localSettings.emailNotificationsEnabled}
              onChange={(val) =>
                updateLocalField("emailNotificationsEnabled", val)
              }
              label="Enable Email Notifications"
            />
            <Toggle
              checked={localSettings.notifyOnNewApplication}
              onChange={(val) =>
                updateLocalField("notifyOnNewApplication", val)
              }
              label="New Application Submitted"
            />
            <Toggle
              checked={localSettings.notifyOnHighPriorityFlag}
              onChange={(val) =>
                updateLocalField("notifyOnHighPriorityFlag", val)
              }
              label="High Priority Flag Raised"
            />
            <Toggle
              checked={localSettings.notifyOnSTPApproval}
              onChange={(val) => updateLocalField("notifyOnSTPApproval", val)}
              label="STP Auto-Approval"
            />
            <Toggle
              checked={localSettings.notifyOnHumanReviewRequired}
              onChange={(val) =>
                updateLocalField("notifyOnHumanReviewRequired", val)
              }
              label="Human Review Required"
            />
            <Toggle
              checked={localSettings.notifyOnInfoRequested}
              onChange={(val) =>
                updateLocalField("notifyOnInfoRequested", val)
              }
              label="Additional Information Requested"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-700">
                Escalation Time
              </span>
              <NumberInput
                value={localSettings.escalationTimeHours}
                onChange={(val) => updateLocalField("escalationTimeHours", val)}
                min={1}
                step={1}
                suffix="hours"
              />
            </div>
            <div className="flex flex-1 items-center gap-2">
              <span className="text-xs font-medium text-gray-700">
                Escalation Recipient
              </span>
              <input
                type="email"
                className="min-w-0 flex-1 rounded-md border border-gray-300 px-2 py-1 text-xs shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={localSettings.escalationRecipient || ""}
                onChange={(e) =>
                  updateLocalField("escalationRecipient", e.target.value)
                }
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSystemTab = () => {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-900">
            Workflow & Display Preferences
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Control how applications are routed and how much technical detail is
            exposed to reviewers.
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700">
                Default Assignee
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={localSettings.defaultAssignee}
                onChange={(e) =>
                  updateLocalField("defaultAssignee", e.target.value)
                }
              >
                <option value="Unassigned">Unassigned</option>
                <option value="Queue Owner">Queue Owner</option>
                <option value="AI Router">AI Router</option>
                <option value="Senior Underwriter">Senior Underwriter</option>
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <Toggle
                checked={localSettings.autoStartProcessing}
                onChange={(val) =>
                  updateLocalField("autoStartProcessing", val)
                }
                label="Auto-Start Processing on Submission"
              />
              <Toggle
                checked={localSettings.showTechnicalDetails}
                onChange={(val) =>
                  updateLocalField("showTechnicalDetails", val)
                }
                label="Show Technical Details in UI"
              />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-900">
            Audit & Capacity Limits
          </h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-700">
                Audit Log Retention
              </span>
              <NumberInput
                value={localSettings.auditLogRetentionDays}
                onChange={(val) =>
                  updateLocalField("auditLogRetentionDays", val)
                }
                min={1}
                step={1}
                suffix="days"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-700">
                Max Concurrent Reviews
              </span>
              <NumberInput
                value={localSettings.maxConcurrentReviews}
                onChange={(val) =>
                  updateLocalField("maxConcurrentReviews", val)
                }
                min={1}
                step={1}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  let tabContent = null;
  if (activeTab === "risk") {
    tabContent = renderRiskTab();
  } else if (activeTab === "checklist") {
    tabContent = renderChecklistTab();
  } else if (activeTab === "notifications") {
    tabContent = renderNotificationsTab();
  } else if (activeTab === "system") {
    tabContent = renderSystemTab();
  }

  return (
    <div className="text-gray-900">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Settings</h2>
          <p className="mt-1 text-sm text-gray-600">
            Global configuration for risk thresholds, checklist behavior,
            notifications, and system preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 shadow-sm transition-colors hover:border-red-300 hover:bg-red-50"
        >
          Reset All to Defaults
        </button>
      </div>

      <div className="mb-4 border-b border-gray-200">
        <nav className="-mb-px flex flex-wrap gap-2" aria-label="Settings Tabs">
          {TABS.map((tab) => (
            <TabButton
              key={tab.id}
              id={tab.id}
              label={tab.label}
              active={activeTab === tab.id}
              onClick={setActiveTab}
            />
          ))}
        </nav>
      </div>

      <div className="space-y-6">
        {tabContent}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleSaveForTab(activeTab)}
            className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            Save Changes
          </button>
        </div>
      </div>

      <Toast message={toastMessage} onClose={() => setToastMessage("")} />
    </div>
  );
};

export default SettingsPage;

