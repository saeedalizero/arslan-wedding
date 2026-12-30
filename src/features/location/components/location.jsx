import { useConfig } from "@/features/invitation/hooks/use-config";
import { useTranslation } from "@/lib/i18n";
import { Clock, MapPin, CalendarCheck, ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import { formatEventDate } from "@/lib/format-event-date";
import { useMotionPreset, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";

export default function Location() {
  const config = useConfig();
  const { t } = useTranslation();
  const fadeUp = useMotionPreset("fadeUp");
  const scaleIn = useMotionPreset("scaleIn");

  return (
    <section id="location" className={cn("relative overflow-hidden")}>
      <div className={cn("container mx-auto px-4 py-20 relative z-10")}>
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className={cn("text-center space-y-4 mb-12")}
        >
          <motion.span
            variants={fadeUp}
            className={cn("inline-block text-rose-500 font-medium")}
          >
            {t("location.eventVenue")}
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className={cn("text-4xl md:text-5xl font-serif text-gray-800")}
          >
            {t("location.title")}
          </motion.h2>
          <motion.div
            variants={scaleIn}
            className={cn("flex items-center justify-center gap-4 pt-4")}
          >
            <div className={cn("h-px w-12 bg-rose-200")} />
            <MapPin className={cn("w-5 h-5 text-rose-400")} />
            <div className={cn("h-px w-12 bg-rose-200")} />
          </motion.div>
        </motion.div>

        <div className={cn("max-w-5xl mx-auto grid gap-6 md:grid-cols-2")}>
          {(config.agenda || []).map((event, index) => (
            <motion.article
              key={event.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className={cn(
                "bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 space-y-4",
                index === 2 ? "md:col-span-2 md:max-w-2xl md:w-full md:mx-auto" : "",
              )}
            >
              <div className={cn("flex items-center justify-between gap-3")}>
                <h3 className={cn("text-2xl font-serif text-gray-800")}>
                  {event.title}
                </h3>
                <span
                  className={cn(
                    "text-xs font-semibold tracking-wide uppercase text-rose-600 bg-rose-50 px-3 py-1 rounded-full",
                  )}
                >
                  {index + 1} / {(config.agenda || []).length}
                </span>
              </div>

              <div className={cn("space-y-3 text-gray-600")}>
                <div className={cn("flex items-start gap-3")}>
                  <CalendarCheck className={cn("w-5 h-5 text-rose-500 mt-0.5")} />
                  <span>{formatEventDate(event.date, "full")}</span>
                </div>
                <div className={cn("flex items-start gap-3")}>
                  <Clock className={cn("w-5 h-5 text-rose-500 mt-0.5")} />
                  <span>{event.displayTime || config.time}</span>
                </div>
                <div className={cn("flex items-start gap-3")}>
                  <MapPin className={cn("w-5 h-5 text-rose-500 mt-0.5")} />
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800">{event.location}</p>
                    <p className="text-sm leading-relaxed">{event.address}</p>
                  </div>
                </div>
              </div>

              {event.mapsUrl && (
                <motion.a
                  href={event.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "w-full flex items-center justify-center gap-2 bg-white text-gray-700 px-4 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors text-sm font-semibold",
                  )}
                >
                  <ExternalLink className={cn("w-4 h-4 text-rose-500")} />
                  {t("location.viewMap")}
                </motion.a>
              )}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
