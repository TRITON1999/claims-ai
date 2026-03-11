import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ClaimsProvider } from "./context/ClaimsContext";
import { SettingsProvider } from "./context/SettingsContext";
import Layout from "./components/Layout/Layout";
import DashboardPage from "./components/Dashboard/DashboardPage";
import ApplicationFormPage from "./components/ApplicationForm/ApplicationFormPage";
import DocumentIntakePage from "./components/DocumentIntake/DocumentIntakePage";
import ValidationPage from "./components/Validation/ValidationPage";
import ExternalDataPage from "./components/ExternalData/ExternalDataPage";
import ChecklistPage from "./components/Checklist/ChecklistPage";
import RiskAssessmentPage from "./components/RiskAssessment/RiskAssessmentPage";
import STPPage from "./components/STP/STPPage";
import ProcessingPage from "./components/Processing/ProcessingPage";
import AISummaryPage from "./components/AISummary/AISummaryPage";
import ReviewQueuePage from "./components/ReviewQueue/ReviewQueuePage";
import HumanReviewDetailPage from "./components/HumanReview/HumanReviewDetailPage";
import SettlementPage from "./components/Settlement/SettlementPage";
import AuditLogPage from "./components/AuditLog/AuditLogPage";
import FeedbackPage from "./components/Feedback/FeedbackPage";
import SettingsPage from "./components/Settings/SettingsPage";

function App() {
  return (
    <SettingsProvider>
      <ClaimsProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              {/* Claim submission and pipeline routes */}
              <Route path="/claims/new" element={<ApplicationFormPage />} />
              <Route
                path="/claims/:claimId/documents"
                element={<DocumentIntakePage />}
              />
              <Route
                path="/claims/:claimId/processing"
                element={<ProcessingPage />}
              />
              <Route
                path="/claims/:claimId/validation"
                element={<ValidationPage />}
              />
              <Route
                path="/claims/:claimId/external-data"
                element={<ExternalDataPage />}
              />
              <Route
                path="/claims/:claimId/checklist"
                element={<ChecklistPage />}
              />
              {/* Fraud detection and payout estimation */}
              <Route
                path="/claims/:claimId/risk-assessment"
                element={<RiskAssessmentPage />}
              />
              {/* Alias route matching spec: /fraud-detection */}
              <Route
                path="/claims/:claimId/fraud-detection"
                element={<RiskAssessmentPage />}
              />
              <Route path="/claims/:claimId/stp" element={<STPPage />} />
              {/* Alias route matching spec: /payout-estimation */}
              <Route
                path="/claims/:claimId/payout-estimation"
                element={<STPPage />}
              />
              <Route
                path="/claims/:claimId/ai-summary"
                element={<AISummaryPage />}
              />
              <Route path="/review-queue" element={<ReviewQueuePage />} />
              <Route path="/review/:claimId" element={<HumanReviewDetailPage />} />
              <Route
                path="/claims/:claimId/settlement"
                element={<SettlementPage />}
              />
              <Route path="/audit-log" element={<AuditLogPage />} />
              <Route path="/claims/:claimId/audit" element={<AuditLogPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </Layout>
        </Router>
      </ClaimsProvider>
    </SettingsProvider>
  );
}

export default App;


