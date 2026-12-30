import { useConfig } from "@/features/invitation/hooks/use-config";
import { Phone } from "lucide-react";
import { motion } from "motion/react";
import { useMotionPreset, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";
import componentStyles from "@/config/components.json";

export default function Contact() {
  const config = useConfig();
  const fadeUp = useMotionPreset("fadeUp");
  const contacts = config.contacts || [];

  if (contacts.length === 0) return null;

  return (
    <section id="contact" className={cn("relative overflow-hidden scroll-mt-4")}>
      <div className="container relative z-10 mx-auto px-4 py-20">
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <motion.p
            variants={fadeUp}
            className="mb-3 font-medium text-rose-500"
          >
            We would love to hear from you
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="font-serif text-4xl leading-tight text-stone-900 sm:text-5xl"
          >
            Contact Us
          </motion.h2>

          <motion.div
            variants={fadeUp}
            className="mt-7 flex items-center justify-center gap-4"
            aria-hidden="true"
          >
            <span className="h-px w-12 bg-rose-200 sm:w-16" />
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-500">
              <Phone className="h-4 w-4" />
            </span>
            <span className="h-px w-12 bg-rose-200 sm:w-16" />
          </motion.div>
        </motion.div>

        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto grid max-w-3xl grid-cols-1 gap-5"
        >
          {contacts.map((contact) => (
            <motion.div
              key={contact.href}
              variants={fadeUp}
              className={cn(
                "flex flex-col items-center text-center",
                componentStyles.cards.radius,
                componentStyles.cards.padding,
                componentStyles.cards.border,
                componentStyles.cards.background,
                componentStyles.cards.shadow,
                componentStyles.cards.hoverShadow,
                "transition-shadow duration-300",
              )}
            >
              <h3 className="mb-4 font-serif text-2xl text-stone-900 sm:text-3xl">
                {contact.label}
              </h3>

              <div className="mb-5 inline-flex items-center justify-center gap-2 text-stone-600">
                <Phone className="h-4 w-4 shrink-0 text-rose-500" />
                <span className="text-base font-medium sm:text-lg">
                  {contact.display}
                </span>
              </div>

              <motion.a
                href={contact.href}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  "inline-flex min-w-36 items-center justify-center gap-2 border border-rose-200 bg-white text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50",
                  componentStyles.buttons.secondary.radius,
                  componentStyles.buttons.secondary.height,
                  componentStyles.buttons.secondary.padding,
                  componentStyles.buttons.secondary.active,
                  "text-sm font-medium",
                )}
              >
                <Phone className="h-4 w-4" />
                Call Now
              </motion.a>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
