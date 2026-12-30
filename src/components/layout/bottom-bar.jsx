// Fixed bottom navigation for the wedding invitation.
import React, { useEffect, useCallback, useMemo } from "react";
import { motion } from "motion/react";
import {
  Home,
  CalendarHeart,
  Gift,
  MessageCircleHeart,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useConfig } from "@/features/invitation/hooks/use-config";
import { DURATION, useReducedMotionFlag } from "@/lib/motion";
import { useTranslation } from "@/lib/i18n";
import componentStyles from "@/config/components.json";

const baseMenuItems = [
  { icon: Home, labelKey: "nav.home", href: "#home", id: "home" },
  { icon: CalendarHeart, labelKey: "nav.event", href: "#event", id: "event" },
  {
    icon: Gift,
    labelKey: "nav.gifts",
    href: "#gifts",
    id: "gifts",
    requiresBanks: true,
  },
  {
    icon: MessageCircleHeart,
    labelKey: "nav.wishes",
    href: "#wishes",
    id: "wishes",
  },
  { icon: Phone, labelKey: "nav.contact", href: "#contact", id: "contact" },
];

const BottomBar = () => {
  const config = useConfig();
  const { t } = useTranslation();
  const [active, setActive] = React.useState("home");
  const reduceMotion = useReducedMotionFlag();

  const menuItems = useMemo(() => {
    const hasBanks = config?.banks && config.banks.length > 0;
    return baseMenuItems.filter(
      (item) => !item.requiresBanks || hasBanks,
    );
  }, [config?.banks]);

  const updateActiveSection = useCallback(() => {
    const marker = window.innerHeight * 0.38;
    let currentId = menuItems[0]?.id || "home";

    menuItems.forEach((item) => {
      const section = document.getElementById(item.id);
      if (section && section.getBoundingClientRect().top <= marker) {
        currentId = item.id;
      }
    });

    // Short final sections may never cross an IntersectionObserver threshold
    // near the document bottom. Explicitly activate the last nav item there.
    const pageBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 12;

    if (pageBottom && menuItems.length > 0) {
      currentId = menuItems[menuItems.length - 1].id;
    }

    setActive(currentId);
  }, [menuItems]);

  const handleMenuClick = useCallback(
    (event, id) => {
      event.preventDefault();
      const section = document.getElementById(id);
      if (!section) return;

      setActive(id);
      const targetTop =
        section.getBoundingClientRect().top + window.scrollY - 8;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [reduceMotion],
  );

  useEffect(() => {
    let frame = null;
    const handleScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        updateActiveSection();
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    updateActiveSection();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [updateActiveSection]);

  return (
    <div className="pointer-events-none fixed bottom-4 left-0 right-0 z-50 flex justify-center px-3">
      <motion.div
        className="pointer-events-auto w-full max-w-[430px]"
        initial={reduceMotion ? { opacity: 0 } : { y: 100, opacity: 0 }}
        animate={reduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
        transition={
          reduceMotion
            ? { duration: DURATION.base }
            : { duration: DURATION.base, type: "spring", stiffness: 100 }
        }
      >
        <nav
          aria-label="Main navigation"
          className={cn(
            "grid w-full items-center gap-1 backdrop-blur-md",
            componentStyles.navigation.mobileBar.radius,
            componentStyles.navigation.mobileBar.padding,
            componentStyles.navigation.mobileBar.border,
            componentStyles.navigation.mobileBar.background,
            componentStyles.navigation.mobileBar.shadow,
          )}
          style={{
            gridTemplateColumns: `repeat(${menuItems.length}, minmax(0, 1fr))`,
          }}
        >
          {menuItems.map((item) => (
            <motion.a
              key={item.id}
              href={item.href}
              aria-label={t(item.labelKey)}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "flex h-[52px] w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 transition-all duration-300",
                active === item.id
                  ? "-translate-y-0.5 bg-rose-500/5 text-rose-500"
                  : "text-stone-400 hover:bg-stone-50/80",
              )}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={(event) => handleMenuClick(event, item.id)}
            >
              <motion.div
                animate={{ scale: active === item.id ? 1.1 : 1 }}
                transition={{ duration: DURATION.fast }}
                className="flex shrink-0 items-center justify-center"
              >
                <item.icon
                  className={cn(
                    "h-[18px] w-[18px] transition-all duration-300",
                    active === item.id
                      ? "stroke-rose-500 stroke-[2.5px]"
                      : "stroke-stone-400 stroke-2",
                  )}
                />
              </motion.div>
              <motion.span
                className={cn(
                  "w-full truncate text-center text-[10px] font-medium leading-tight transition-all duration-300 sm:text-[11px]",
                  active === item.id
                    ? "font-semibold text-rose-500"
                    : "text-stone-400",
                )}
                animate={{ scale: active === item.id ? 1.03 : 1 }}
                transition={{ duration: DURATION.fast }}
              >
                {t(item.labelKey)}
              </motion.span>
            </motion.a>
          ))}
        </nav>
      </motion.div>
    </div>
  );
};

export default BottomBar;
