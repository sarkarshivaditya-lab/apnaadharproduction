import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { DefaultProviders } from "./components/providers/default.tsx";
import AuthCallback from "./pages/auth/Callback.tsx";
import Index from "./pages/Index.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import EnrolmentGap from "./pages/dashboard/EnrolmentGap.tsx";
import AnomalyDetection from "./pages/dashboard/AnomalyDetection.tsx";
import CentreEfficiency from "./pages/dashboard/CentreEfficiency.tsx";
import Predictive from "./pages/dashboard/Predictive.tsx";
import RiskScoring from "./pages/dashboard/RiskScoring.tsx";
import Reports from "./pages/dashboard/Reports.tsx";
import AdminPanel from "./pages/dashboard/AdminPanel.tsx";
import NotFound from "./pages/NotFound.tsx";

export default function App() {
  return (
    <DefaultProviders>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<Navigate to="/dashboard/enrolment-gap" replace />} />
            <Route path="enrolment-gap" element={<EnrolmentGap />} />
            <Route path="anomaly-detection" element={<AnomalyDetection />} />
            <Route path="centre-efficiency" element={<CentreEfficiency />} />
            <Route path="predictive" element={<Predictive />} />
            <Route path="risk-scoring" element={<RiskScoring />} />
            <Route path="reports" element={<Reports />} />
            <Route path="admin" element={<AdminPanel />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </DefaultProviders>
  );
}
