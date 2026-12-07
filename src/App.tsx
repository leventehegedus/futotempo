import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { useFocusClearsHeader } from '@/hooks/useFocusClearsHeader';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const HeartPage = lazy(() => import('@/pages/tools/HeartPage'));
const WeatherPage = lazy(() => import('@/pages/tools/WeatherPage'));
const Vo2Page = lazy(() => import('@/pages/tools/Vo2Page'));
const EnergyPage = lazy(() => import('@/pages/tools/EnergyPage'));
const WindPage = lazy(() => import('@/pages/tools/WindPage'));
const GradientPage = lazy(() => import('@/pages/tools/GradientPage'));
const AgeGradePage = lazy(() => import('@/pages/tools/AgeGradePage'));
const HubPage = lazy(() => import('@/pages/HubPage'));
const CoachPage = lazy(() => import('@/pages/CoachPage'));

export function App() {
  useFocusClearsHeader();
  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main id="main" className="flex-1">
          <Suspense fallback={<div className="min-h-dvh" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/pulzus" element={<HeartPage />} />
              <Route path="/idojaras" element={<WeatherPage />} />
              <Route path="/vo2max" element={<Vo2Page />} />
              <Route path="/kaloria" element={<EnergyPage />} />
              <Route path="/szel" element={<WindPage />} />
              <Route path="/lejto" element={<GradientPage />} />
              <Route path="/korosztaly" element={<AgeGradePage />} />
              <Route path="/kalkulatorok" element={<HubPage />} />
              <Route path="/edzestervezes" element={<CoachPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
