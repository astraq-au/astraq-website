import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import NotFound from "./pages/NotFound";
import { Redirect, Route, Switch, useRoute, useSearch } from "wouter";
import { SHOW_AI_PAGES } from "./siteConfig";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./i18n/LanguageContext";
import Home from "./pages/Home";
import DieselTruckDetail from "./pages/DieselTruckDetail";
import DieselTruck2Detail from "./pages/DieselTruck2Detail";
import ElectricTruckDetail from "./pages/ElectricTruckDetail";
import ElectricTruck2Detail from "./pages/ElectricTruck2Detail";
import SolarChargingStationDetail from "./pages/SolarChargingStationDetail";
import HumanoidRobotDetail from "./pages/HumanoidRobotDetail";
import IntelligentDriving from "./pages/IntelligentDriving";
import { INTELLIGENT_DRIVING_PATH } from "./i18n/intelligentDriving";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import About from "./pages/About";
import Store from "./pages/Store";
import News from "./pages/News";
import { FONT_FAMILY } from "./lib/typography";
import { lazy, Suspense } from "react";
import { ALLIANCE_PATH } from "./lib/allianceNavigation";
import { ASTRAQ_HOME_URL, readSupplierAccess, SUPPLIER_APPLICATION_PATH, SUPPLIER_PATH } from "./lib/aboutNavigation";
import { WORKSPACE_PATH } from "./lib/supplierWorkspace";
import { PRIVACY_PATH } from "./lib/siteDocuments";

const Alliance = lazy(() => import("./pages/Alliance"));
const SupplierRegistration = lazy(() => import("./pages/SupplierRegistration"));
const SupplierLogin = lazy(() => import("./pages/SupplierLogin"));
const SupplierApplication = lazy(() => import("./pages/SupplierApplication"));
const SupplierWorkspace = lazy(() => import("./pages/SupplierWorkspace"));
const Privacy = lazy(() => import("./pages/Privacy"));

function Router() {
  const [supplierPage] = useRoute(SUPPLIER_PATH);
  const [supplierApplication] = useRoute(SUPPLIER_APPLICATION_PATH);
  const [supplierWorkspace] = useRoute(WORKSPACE_PATH);
  const search = useSearch();
  if (supplierPage || supplierApplication || supplierWorkspace) {
    const access = supplierPage && readSupplierAccess(new URLSearchParams(search));
    return (
      <Suspense fallback={<main className="min-h-screen bg-white" aria-busy="true" />}>
        {access ? <SupplierLogin key={access.role} access={access} /> : <>
          {supplierWorkspace ? <SupplierWorkspace /> : supplierApplication ? <SupplierApplication /> : <SupplierRegistration />}
          <Footer logoHref={ASTRAQ_HOME_URL} />
        </>}
      </Suspense>
    );
  }

  return (
    <>
      <Navbar />

      <Switch>
        <Route path="/products/diesel-truck" component={DieselTruckDetail} />
        <Route path="/products/diesel-truck-2" component={DieselTruck2Detail} />

        <Route path="/products/electric-truck" component={ElectricTruckDetail} />
        <Route
          path="/products/electric-truck-2"
          component={ElectricTruck2Detail}
        />

        <Route
          path="/products/solar-charging-station"
          component={SolarChargingStationDetail}
        />

        {SHOW_AI_PAGES && (
          <Route
            path="/products/humanoid-robot"
            component={HumanoidRobotDetail}
          />
        )}

        <Route path={INTELLIGENT_DRIVING_PATH} component={IntelligentDriving} />
        <Route path="/products/massage-robot"><Redirect to={INTELLIGENT_DRIVING_PATH} /></Route>
        <Route path="/massage-ai"><Redirect to={INTELLIGENT_DRIVING_PATH} /></Route>

        <Route path="/about" component={About} />
        <Route path={PRIVACY_PATH}>
          <Suspense fallback={<main className="min-h-screen bg-white" aria-busy="true" />}>
            <Privacy />
          </Suspense>
        </Route>
        <Route path={ALLIANCE_PATH}>
          <Suspense fallback={<main className="min-h-screen bg-white" aria-busy="true" />}>
            <Alliance />
          </Suspense>
        </Route>
        <Route path="/store" component={Store} />
        <Route path="/news" component={News} />
        <Route path="/news/:id" component={News} />
        <Route path="/" component={Home} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster
              theme="dark"
              toastOptions={{
                style: {
                  background: "#111111",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#ffffff",
                  fontFamily: FONT_FAMILY,
                },
              }}
            />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
