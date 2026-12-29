import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { AdminRoute } from "./components/admin/AdminWorkspace";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { LoginModal } from "./components/layout/LoginModal";
import { CartDrawer } from "./components/storefront/CartDrawer";
import { DishDetail } from "./components/storefront/DishDetail";
import { OrderHistory } from "./components/storefront/OrderHistory";
import { Storefront } from "./components/storefront/Storefront";
import { CustomCursor } from "./components/ui/CustomCursor";
import { Toaster } from "./components/ui/Toaster";
import { useGlassSpecular } from "./lib/glass";
import { ease } from "./lib/motion";
import { ThemeProvider } from "./lib/theme";
import { FlyProvider } from "./store/fly";
import { StoreProvider } from "./store/store";
import { UIProvider, useUI } from "./store/ui";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <StoreProvider>
          <UIProvider>
            <FlyProvider>
              <Shell />
            </FlyProvider>
          </UIProvider>
        </StoreProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

function Shell() {
  const { view, pendingAnchor } = useUI();
  useGlassSpecular();

  return (
    <>
      <a href="#main" className="sr-only z-[95] rounded-full bg-ink px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Header />
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (!pendingAnchor) window.scrollTo({ top: 0 });
        }}
      >
        <motion.main
          key={view}
          id="main"
          tabIndex={-1}
          className="outline-none"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.45, ease: ease.inOut }}
        >
          {view === "store" ? <Storefront /> : view === "admin" ? <AdminRoute /> : <OrderHistory />}
        </motion.main>
      </AnimatePresence>
      <Footer />

      <CartDrawer />
      <DishDetail />
      <LoginModal />
      <Toaster />
      <CustomCursor />
    </>
  );
}
