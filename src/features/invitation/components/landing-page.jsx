import { useTranslation } from "@/lib/i18n";
import { useConfig } from "@/features/invitation/hooks/use-config";
import { formatEventDate } from "@/lib/format-event-date";
import { motion } from "motion/react";
import { Calendar, Clock } from "lucide-react";
import {
  useMotionPreset,
  staggerContainer,
  LOOP,
  useReducedMotionFlag,
} from "@/lib/motion";
import { cn } from "@/lib/utils";
import componentStyles from "@/config/components.json";

const LandingPage = ({ onOpenInvitation }) => {
  const config = useConfig(); // Use hook to get config from API or fallback to static
  const reduceMotion = useReducedMotionFlag();
  const fade = useMotionPreset("fade");
  const fadeUp = useMotionPreset("fadeUp");
  const { t } = useTranslation();

  return (
    <motion.div
      variants={fade}
      initial="hidden"
      animate="visible"
      className={cn("min-h-screen relative overflow-hidden bg-[#fdfbf7]")}
    >
      {/* Decorative Background */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-b from-[#fdfbf7] via-white to-[#fdfbf7]",
        )}
      />
      <div
        className={cn(
          "absolute top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-rose-100/30 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2",
        )}
      />
      <div
        className={cn(
          "absolute bottom-0 left-0 w-64 h-64 md:w-96 md:h-96 bg-rose-100/30 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2",
        )}
      />

      {/* Main Content */}
      <div
        className={cn(
          "relative z-10 min-h-screen flex flex-col items-center justify-center px-4",
        )}
      >
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          animate="visible"
          className={cn("w-full max-w-md")}
        >
          {/* Card Container */}
          <div
            className={cn(
              componentStyles.cards.radius,
              componentStyles.cards.padding,
              componentStyles.cards.border,
              componentStyles.cards.background,
              componentStyles.cards.shadow,
              componentStyles.cards.hoverShadow,
              "transition-shadow duration-300",
            )}
          >
            <p className={cn("font-serif text-xl text-rose-600 text-center mb-6")}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <div className={cn("text-center mb-6 space-y-2")}>
              <p className={cn("text-xs sm:text-sm uppercase tracking-[0.22em] text-rose-500 font-semibold")}>
                The Wedding of
              </p>
              <h1 className={cn("font-serif text-3xl sm:text-4xl text-stone-800 leading-tight")}>
                {config.groomName}
              </h1>
              {config.parentGroom && (
                <p className={cn("text-sm sm:text-base text-stone-500")}>
                  Son of {config.parentGroom}
                </p>
              )}
            </div>
            {/* Top Decorative Line */}
            <div
              className={cn(
                "flex items-center justify-center gap-3 mb-6 sm:mb-8",
              )}
            >
              <div className={cn("h-px w-12 sm:w-16 bg-rose-200/70")} />
              <div className={cn("w-2 h-2 rounded-full bg-rose-400")} />
              <div className={cn("h-px w-12 sm:w-16 bg-rose-200/70")} />
            </div>

            {/* Date and Time */}
            <motion.div
              variants={fadeUp}
              className={cn("flex flex-col gap-4 mb-6 sm:mb-8 items-center")}
            >
              <div
                className={cn(
                  "inline-flex flex-col items-center space-y-1 bg-stone-50 px-4 sm:px-6 py-2 sm:py-3 rounded-xl",
                )}
              >
                <Calendar className={cn("w-5 h-5 text-rose-500")} />
                <p className={cn("text-stone-700 font-medium")}>
                  {formatEventDate(config.date)}
                </p>
              </div>

              <div
                className={cn(
                  "inline-flex flex-col items-center space-y-1 bg-stone-50 px-4 sm:px-6 py-2 sm:py-3 rounded-xl",
                )}
              >
                <Clock className={cn("w-5 h-5 text-rose-500")} />
                <p className={cn("text-stone-700 font-medium")}>{config.time}</p>
              </div>
            </motion.div>

            <div className={cn("h-px w-16 sm:w-24 mx-auto bg-rose-200 mb-2")} />

            {/* Open Invitation Button */}
            <motion.div variants={fadeUp} className={cn("mt-6 sm:mt-8")}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenInvitation}
                className={cn(
                  "group relative w-full overflow-hidden inline-flex items-center justify-center transition-all duration-200",
                  componentStyles.buttons.primary.radius,
                  componentStyles.buttons.primary.height,
                  componentStyles.buttons.primary.padding,
                  componentStyles.buttons.primary.background,
                  componentStyles.buttons.primary.hover,
                  componentStyles.buttons.primary.shadow,
                  componentStyles.buttons.primary.text,
                  componentStyles.buttons.primary.active,
                )}
              >
                <span
                  className={cn(
                    "relative z-10 flex items-center justify-center gap-2",
                  )}
                >
                  <span>{t("landing.openInvitation")}</span>
                  <motion.span
                    animate={reduceMotion ? undefined : { x: [0, 4, 0] }}
                    transition={
                      reduceMotion
                        ? undefined
                        : { repeat: Infinity, duration: LOOP.nudge }
                    }
                  >
                    →
                  </motion.span>
                </span>
                <div
                  className={cn(
                    "absolute inset-0 bg-gradient-to-r from-rose-600 to-rose-500 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                  )}
                />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LandingPage;
