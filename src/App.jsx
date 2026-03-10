import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ApplicationProvider } from "./context/ApplicationContext";
import { SettingsProvider } from "./context/SettingsContext";
import Layout from "./components/Layout/Layout";

// Page stubs (to be implemented later)
import DashboardPage from "./components/Dashboard/DashboardPage";
import ApplicationFormPage from "./components/ApplicationForm/ApplicationFormPage";
import DocumentIntakePage from "./components/DocumentIntake/DocumentIntakePage";
import ValidationPage from "./components/Validation/ValidationPage";
import ExternalDataPage from "./components/ExternalData/ExternalDataPage";
import ChecklistPage from "./components/Checklist/ChecklistPage";
import RiskAssessmentPage from "./components/RiskAssessment/RiskAssessmentPage";
import STPPage from "./components/STP/STPPage";
import ReviewQueuePage from "./components/ReviewQueue/ReviewQueuePage";
import HumanReviewDetailPage from "./components/HumanReview/HumanReviewDetailPage";
import PolicyIssuancePage from "./components/PolicyIssuance/PolicyIssuancePage";
import AuditLogPage from "./components/AuditLog/AuditLogPage";
import FeedbackPage from "./components/Feedback/FeedbackPage";
import SettingsPage from "./components/Settings/SettingsPage";

function App() {
  return (
    <SettingsProvider>
      <ApplicationProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/applications/new" element={<ApplicationFormPage />} />
              <Route
                path="/applications/:appId/documents"
                element={<DocumentIntakePage />}
              />
              <Route
                path="/applications/:appId/validation"
                element={<ValidationPage />}
              />
              <Route
                path="/applications/:appId/external-data"
                element={<ExternalDataPage />}
              />
              <Route
                path="/applications/:appId/checklist"
                element={<ChecklistPage />}
              />
              <Route
                path="/applications/:appId/risk-assessment"
                element={<RiskAssessmentPage />}
              />
              <Route path="/applications/:appId/stp" element={<STPPage />} />
              <Route path="/review-queue" element={<ReviewQueuePage />} />
              <Route path="/review/:appId" element={<HumanReviewDetailPage />} />
              <Route
                path="/applications/:appId/policy-issuance"
                element={<PolicyIssuancePage />}
              />
              <Route path="/audit-log" element={<AuditLogPage />} />
              <Route path="/applications/:appId/audit" element={<AuditLogPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </Layout>
        </Router>
      </ApplicationProvider>
    </SettingsProvider>
  );
}

export default App;

