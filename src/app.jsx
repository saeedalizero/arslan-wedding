/**
 * Copyright (c) 2024-present mrofisr
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { useState, lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useInvitation } from "@/features/invitation";
import { AdminPage } from "@/features/admin";
import { useMeta } from "@/hooks/use-meta";
import { useAudio } from "@/hooks/use-audio";
import staticConfig from "@/config/config";
import { LanguageProvider } from "@/lib/i18n";
import { useMotionPreset } from "@/lib/motion";
import { cn } from "@/lib/utils";

const Layout = lazy(() => import("@/components/layout/layout"));
const MainContent = lazy(() => import("@/features/invitation/components/main-content"));
const LandingPage = lazy(() => import("@/features/invitation/components/landing-page"));

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.replace(/\/+$/, "") === "/admin";
  const [isInvitationOpen, setIsInvitationOpen] = useState(false);
  const { config, isLoading, error } = useInvitation();
  const pageEnter = useMotionPreset("pageEnter");
  const pageExit = useMotionPreset("pageExit");

  const activeConfig = config || staticConfig.data;
  const audioControls = useAudio({
    src: activeConfig?.audio?.src || "/audio/fulfilling-humming.mp3",
    loop: activeConfig?.audio?.loop !== false,
  });

  const handleOpenInvitation = async () => {
    await audioControls.play();
    setIsInvitationOpen(true);
  };

  useMeta(activeConfig);

  if (isAdminRoute) return <AdminPage />;

  if (error) {
    return (
      <div className={cn("min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-pink-50")}>
        <div className={cn("text-center max-w-md mx-auto p-6")}>
          <div className={cn("text-rose-500 text-6xl mb-4")}>!</div>
          <h1 className={cn("text-2xl font-serif text-gray-800 mb-2")}>Invitation Not Found</h1>
          <p className={cn("text-gray-600 mb-4")}>{error}</p>
          <p className={cn("text-sm text-gray-500")}>Please check your URL or contact the organizer.</p>
        </div>
      </div>
    );
  }

  return (
    <LanguageProvider language={activeConfig?.language || "en"}>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loading-screen"
            initial={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className={cn("fixed inset-0 z-50 flex items-center justify-center bg-[#faf9f7]")}
            role="status"
            aria-label="Loading invitation"
          >
            <div className="text-center">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 1, ease: "easeOut" }}
                className="font-serif text-xs tracking-[6px] text-gray-400 uppercase"
              >
                Preparing
              </motion.p>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: 44 }}
                transition={{ delay: 0.7, duration: 1.2, ease: "easeOut" }}
                className="mx-auto mt-4 h-px bg-rose-600"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Suspense
        fallback={
          <div className={cn("fixed inset-0 z-50 flex items-center justify-center bg-[#faf9f7]")} role="status" aria-label="Loading">
            <div className="text-center">
              <p className="font-serif text-xs tracking-[6px] text-gray-400 uppercase">Preparing</p>
              <div className="mx-auto mt-4 h-px w-[44px] bg-rose-600" />
            </div>
          </div>
        }
      >
        <AnimatePresence mode="wait">
          {!isInvitationOpen ? (
            <motion.div key="landing" variants={pageEnter} initial="hidden" animate="visible" exit={pageExit}>
              <LandingPage onOpenInvitation={handleOpenInvitation} />
            </motion.div>
          ) : (
            <motion.div key="main" variants={pageEnter} initial="hidden" animate="visible" exit={pageExit}>
              <Layout audioControls={audioControls}>
                <MainContent />
              </Layout>
            </motion.div>
          )}
        </AnimatePresence>
      </Suspense>
    </LanguageProvider>
  );
}

export default App;
