import React from "react";
import ReactDOM from "react-dom/client";
import * as DashboardModule from "./dashboard";

const App: React.ComponentType<any> =
  (DashboardModule as any).default ??
  (DashboardModule as any).Dashboard ??
  (DashboardModule as any).CitizenshipDashboard ??
  (Object.values(DashboardModule).find((v) => typeof v === "function") as any) ??
  (() => null);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
