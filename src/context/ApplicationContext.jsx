import { createContext, useContext, useState } from "react";
import { initialApplications } from "../data/mockData";

const ApplicationContext = createContext();

export const ApplicationProvider = ({ children }) => {
  const [applications, setApplications] = useState(initialApplications);

  const addApplication = (newApp) => {
    setApplications((prev) => [newApp, ...prev]);
  };

  const updateApplication = (appId, updates) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        if (typeof updates === "function") {
          return { ...app, ...updates(app) };
        }
        return { ...app, ...updates };
      })
    );
  };

  const getApplication = (appId) => {
    return applications.find((app) => app.id === appId) || null;
  };

  const addAuditLogEntry = (appId, entry) => {
    updateApplication(appId, (app) => ({
      auditLog: [
        ...(app.auditLog || []),
        {
          ...entry,
          timestamp: entry.timestamp || new Date().toISOString()
        }
      ]
    }));
  };

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        addApplication,
        updateApplication,
        getApplication,
        addAuditLogEntry
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplications = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error("useApplications must be used within ApplicationProvider");
  }
  return context;
};

