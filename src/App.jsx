import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { MainLayout } from './components/layout/MainLayout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const DiseaseDetection = lazy(() => import('./pages/DiseaseDetection'));
const PlantHealth = lazy(() => import('./pages/PlantHealth'));
const CropInformation = lazy(() => import('./pages/CropInformation'));
const SoilAnalyzer = lazy(() => import('./pages/SoilAnalyzer'));
const IrrigationCalculator = lazy(() => import('./pages/IrrigationCalculator'));
const FertilizerGuidance = lazy(() => import('./pages/FertilizerGuidance'));
const GrowthSimulator = lazy(() => import('./pages/GrowthSimulator'));
const CropMonitoring = lazy(() => import('./pages/CropMonitoring'));
const FarmAnalytics = lazy(() => import('./pages/FarmAnalytics'));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="flex items-center gap-2.5 text-sm font-medium text-[#16865B]">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading module...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/disease-detection" element={<DiseaseDetection />} />
                <Route path="/plant-health" element={<PlantHealth />} />
                <Route path="/crops" element={<CropInformation />} />
                <Route path="/soil-analyzer" element={<SoilAnalyzer />} />
                <Route path="/irrigation" element={<IrrigationCalculator />} />
                <Route path="/fertilizer" element={<FertilizerGuidance />} />
                <Route path="/growth-simulator" element={<GrowthSimulator />} />
                <Route path="/monitoring" element={<CropMonitoring />} />
                <Route path="/analytics" element={<FarmAnalytics />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
