import "./styles.css";
import React from "react";
import ReactDOM from "react-dom/client";
import * as DashboardModule from "./dashboard";

const App: React.ComponentType<any> =
  (DashboardModule as any).default ??
  (DashboardModule as any).Dashboard ??
  (DashboardModule as any).CitizenshipDashboard ??
  (Object.values(DashboardModule).find((v) => typeof v === "function") as any) ??
  (() => <div>لم يتم العثور على مكون لوحة العمل داخل dashboard.tsx</div>);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err: any) {
    return { error: String(err?.stack || err?.message || err) };
  }
  render() {
    if (this.state.error) {
      return <pre style={{ direction: "ltr", padding: 16 }}>{this.state.error}</pre>;
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
