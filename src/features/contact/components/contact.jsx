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
    <section id="contact" className={cn("relative overflow-hidden")}>
      <div className={cn("container mx-auto px-4 py-20 relative z-10")}>
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className={cn("max-w-xl mx-auto text-center bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-gray-100")}
        >
          <div className={cn("w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center mx-auto mb-5")}>
            <Phone className={cn("w-5 h-5 text-rose-500")} />
          </div>
          <p className={cn("text-rose-500 font-medium mb-2")}>We would love to hear from you</p>
          <h2 className={cn("text-3xl sm:text-4xl font-serif text-gray-800 mb-3")}>Contact</h2>
          <p className={cn("text-gray-500 mb-6")}>
            For any questions or assistance, please contact:
          </p>
          <div className={cn("grid gap-3 sm:grid-cols-2")}>
            {contacts.map((contact) => (
              <a
                key={contact.href}
                href={contact.href}
                className={cn("flex items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50/50 px-4 py-4 text-gray-700 font-semibold hover:bg-rose-50 transition-colors")}
              >
                <Phone className={cn("w-4 h-4 text-rose-500")} />
                <span>{contact.display}</span>
              </a>
            ))}
          </div>
          <p className={cn("text-sm text-gray-500 italic mt-7")}>
            With warm regards, Arslan Ali and family
          </p>
        </motion.div>
      </div>
    </section>
  );
}
