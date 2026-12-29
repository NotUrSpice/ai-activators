import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { CurtainPreloader } from "@/components/common/CurtainPreloader";
import { ToastViewport } from "@/components/ui/toast";
import { AppProvider } from "@/context/AppContext";
import { AppRoutes } from "@/routes/AppRoutes";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <AppProvider>
      <CurtainPreloader />
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
        <ToastViewport />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
