
import { motion, AnimatePresence } from "motion/react";
import { useConfig } from "@/features/invitation/hooks/use-config";
import BottomBar from "@/components/layout/bottom-bar";
import { useMotionPreset } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Layout component that wraps the main invitation content.
 * Handles music playback controls and navigation.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components to render
 * @param {Object} props.audioControls - Audio controls from useAudio hook
 * @param {boolean} props.audioControls.isPlaying - Whether audio is playing
 * @param {Function} props.audioControls.toggle - Toggle audio play/pause
 */
const Layout = ({ children }) => {
  const fade = useMotionPreset("fade");

  return (
    <div
      className={cn(
        "relative min-h-screen w-full bg-[#fdfbf7] flex items-center justify-center",
      )}
    >
      <motion.div
        className={cn(
          "canvas mx-auto w-full max-w-[430px] min-h-screen bg-white relative overflow-hidden border border-stone-200 shadow-lg",
        )}
        variants={fade}
        initial="hidden"
        animate="visible"
      >
        <main className={cn("relative h-full w-full pb-[100px] bg-white")}>
          {children}
        </main>
        <BottomBar />

      </motion.div>
    </div>
  );
};

export default Layout;
