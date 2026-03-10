import { createContext, useContext, useState } from "react";
import { initialClaims } from "../data/mockData";

const ClaimsContext = createContext();

export const ClaimsProvider = ({ children }) => {
  const [claims, setClaims] = useState(initialClaims);

  const addClaim = (newClaim) => {
    setClaims((prev) => [newClaim, ...prev]);
  };

  const updateClaim = (claimId, updates) => {
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id !== claimId) return claim;
        if (typeof updates === "function") {
          return { ...claim, ...updates(claim) };
        }
        return { ...claim, ...updates };
      })
    );
  };

  const getClaim = (claimId) => {
    return claims.find((c) => c.id === claimId) || null;
  };

  const addAuditLogEntry = (claimId, entry) => {
    updateClaim(claimId, (claim) => ({
      auditLog: [
        ...(claim.auditLog || []),
        {
          ...entry,
          timestamp: entry.timestamp || new Date().toISOString(),
        },
      ],
    }));
  };

  return (
    <ClaimsContext.Provider
      value={{ claims, addClaim, updateClaim, getClaim, addAuditLogEntry }}
    >
      {children}
    </ClaimsContext.Provider>
  );
};

export const useClaims = () => {
  const context = useContext(ClaimsContext);
  if (!context) throw new Error("useClaims must be used within ClaimsProvider");
  return context;
};

