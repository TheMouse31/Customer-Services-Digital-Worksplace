import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "./auth/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="page-shell" aria-busy="true" />;
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function App() {
  const location = useLocation();
  const reduced = usePrefersReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={
          reduced
            ? false
            : { opacity: 0, y: 18, filter: "blur(8px)", scale: 0.985 }
        }
        animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
        exit={
          reduced
            ? undefined
            : { opacity: 0, y: -12, filter: "blur(6px)", scale: 0.99 }
        }
        transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <Protected>
                <HomePage />
              </Protected>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}
