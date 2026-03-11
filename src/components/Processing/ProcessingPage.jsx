import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useClaims } from "../../context/ClaimsContext";

const ProcessingPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const { getClaim, updateClaim, addAuditLogEntry } = useClaims();

  const [claim, setClaim] = useState(null);

  useEffect(() => {
    const c = getClaim(claimId);
    if (!c) return;
    setClaim(c);

    const timer = setTimeout(() => {
      const docs = c.documents || [];
      const names = docs.map((d) => d.fileName?.toLowerCase() || "");

      let status = "Under Review";
      let outcome = "needs_review";

      if (names.some((n) => n.includes("invalid"))) {
        status = "Denied";
        outcome = "denied";
      } else if (names.some((n) => n.includes("valid"))) {
        status = "Approved";
        outcome = "approved";
      }

      updateClaim(claimId, { status });
      addAuditLogEntry(claimId, {
        action: "auto_status_from_files",
        details: `Initial decision from uploaded files: ${outcome}.`,
        actor: "AI System",
      });

      navigate("/");
    }, 2000);

    return () => clearTimeout(timer);
  }, [claimId, getClaim, updateClaim, addAuditLogEntry, navigate]);

  if (!claim) {
    return (
      <div className="text-gray-900">
        <h2 className="text-2xl font-semibold mb-2">Processing Claim</h2>
        <p className="text-sm text-gray-600">Loading claim data...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center text-gray-900">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-semibold mb-1">
          Running AI Checks on Claim
        </h2>
        <p className="text-sm text-gray-600 max-w-md">
          ClaimsAI is quickly reviewing uploaded documents and basic details to
          determine if this claim can be auto-approved, denied, or needs human
          review.
        </p>
      </div>
      <div className="relative mb-6">
        <div className="h-24 w-24 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-semibold text-blue-700">
            Analyzing…
          </span>
        </div>
      </div>
      <div className="mt-2 text-xs text-gray-600">
        Claim ID:{" "}
        <span className="font-semibold text-gray-900">{claim.id}</span> •{" "}
        {claim.name} • {claim.type}
      </div>
    </div>
  );
};

export default ProcessingPage;

