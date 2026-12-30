import { useConfig } from "@/features/invitation/hooks/use-config";
import { Phone } from "lucide-react";
import { motion } from "motion/react";
import { useMotionPreset } from "@/lib/motion";
import { cn } from "@/lib/utils";
import componentStyles from "@/config/components.json";

export default function Contact() {
  const config = useConfig();
  const fadeUp = useMotionPreset("fadeUp");
  const contacts = config.contacts || [];

  if (contacts.length === 0) return null;

  return (
    <section id="contact" className={cn("relative overflow-hidden scroll-mt-4")}>
      <div className={cn("container relative z-10 mx-auto px-4 py-20")}>
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className={cn(
            "mx-auto max-w-3xl text-center",
            componentStyles.cards.radius,
            componentStyles.cards.padding,
            componentStyles.cards.border,
            componentStyles.cards.background,
            componentStyles.cards.shadow,
          )}
        >
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50">
            <Phone className="h-5 w-5 text-rose-500" />
          </div>
          <p className="mb-2 font-medium text-rose-500">
            We would love to hear from you
          </p>
          <h2 className="mb-3 font-serif text-3xl text-stone-800 sm:text-4xl">
            Contact
          </h2>
          <p className="mb-6 text-stone-500">
            For any questions or assistance, please contact:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {contacts.map((contact) => (
              <a
                key={contact.href}
                href={contact.href}
                className={cn(
                  "flex min-h-[76px] items-center justify-center gap-3 rounded-2xl border border-stone-200/70 bg-stone-50/70 px-4 py-4 text-stone-700 transition-colors hover:bg-stone-100",
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="flex min-w-0 flex-col items-start text-left">
                  <span className="font-semibold text-stone-800">
                    {contact.label}
                  </span>
                  <span className="text-sm text-stone-500">
                    {contact.display}
                  </span>
                </span>
              </a>
            ))}
          </div>
          <p className="mt-7 text-sm italic text-stone-500">
            With warm regards, Arslan Ali and family
          </p>
        </motion.div>
      </div>
    </section>
  );
}
