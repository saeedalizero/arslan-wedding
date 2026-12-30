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

  const handleMenuClick = useCallback((e, href, id) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (!element) return;

    setActive(id);
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && menuItems.some((item) => item.id === entry.target.id)) {
            setActive(entry.target.id);
          }
        });
      },
      { root: null, rootMargin: "-20% 0px -80% 0px", threshold: 0 },
    );

    menuItems.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [menuItems]);

  return (
    <div className={cn("fixed bottom-4 left-0 right-0 z-50 flex justify-center px-3")}>
      <motion.div
        className={cn("w-auto max-w-full")}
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
            "flex items-center gap-0.5 sm:gap-1 backdrop-blur-md px-2",
            componentStyles.navigation.mobileBar.radius,
            componentStyles.navigation.mobileBar.padding,
            componentStyles.navigation.mobileBar.border,
            componentStyles.navigation.mobileBar.background,
            componentStyles.navigation.mobileBar.shadow,
          )}
        >
          {menuItems.map((item) => (
            <motion.a
              key={item.id}
              href={item.href}
              aria-label={t(item.labelKey)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 px-2 sm:px-3 rounded-xl transition-all duration-300 min-w-[48px] sm:min-w-[52px]",
                active === item.id
                  ? "-translate-y-0.5 text-rose-500 bg-rose-500/5"
                  : "text-stone-400 hover:bg-stone-50/80",
              )}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => handleMenuClick(e, item.href, item.id)}
            >
              <motion.div
                animate={{ scale: active === item.id ? 1.1 : 1 }}
                transition={{ duration: DURATION.fast }}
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
                  "text-[10px] font-medium transition-all duration-300 line-clamp-1 whitespace-nowrap",
                  active === item.id
                    ? "text-rose-500 font-semibold"
                    : "text-stone-400",
                )}
                animate={{ scale: active === item.id ? 1.05 : 1 }}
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
