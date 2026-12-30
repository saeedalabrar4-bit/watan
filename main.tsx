import React from "react";
import ReactDOM from "react-dom/client";
import * as DashboardModule from "./dashboard";
if (typeof document !== "undefined" && !document.getElementById("tw-cdn")) {
  const tw = document.createElement("script");
  tw.id = "tw-cdn";
  tw.src = "https://tailwindcss.com";
  document.head.appendChild(tw);

  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://googleapis.com";
  document.head.appendChild(font);
}

const App: React.ComponentType<any> =
  (DashboardModule as any).default ??
  (DashboardModule as any).Dashboard ??
  (DashboardModule as any).CitizenshipDashboard ??
  (Object.values(DashboardModule).find((v) => typeof v === "function") as any) ??
  (() => <div>لم يتم العثور على مكوّن اللوحة داخل dashboard.tsx</div>);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: any) {
    super(props);
src={`${import.meta.env.BASE_URL}moe-logo.png`}
  }
  static getDerivedStateFromError(err: any) {
    return { error: String(err?.stack || err?.message || err) };
  }
  render() {
    if (this.state.error) {
      return (
        <pre
          dir="ltr"
          style={{
            margin: 24,
            padding: 20,
            background: "#fef2f2",
            color: "#991b1b",
            border: "1px solid #fecaca",
            borderRadius: 12,
            whiteSpace: "pre-wrap",
            fontSize: 13,
          }}
        >
          {this.state.error}
        </pre>
      );
    }
    return this.props.children;
  }
}

window.addEventListener("error", (e) => {
  const root = document.getElementById("root");
  if (root && !root.innerHTML.trim()) {
    root.innerHTML = `<pre dir="ltr" style="margin:24px;padding:20px;background:#fef2f2;color:#991b1b;border-radius:12px;white-space:pre-wrap;">${e.message}</pre>`;
  }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
