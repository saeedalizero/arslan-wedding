import Hero from "@/features/invitation/components/hero";
import { Events } from "@/features/events";
import { Wishes } from "@/features/wishes";
import { Gifts } from "@/features/gifts";
import Contact from "@/features/contact/components/contact";

export default function MainContent() {
  return (
    <>
      <Hero />
      <Events />
      <Gifts />
      <Wishes />
      <Contact />
      <footer className="px-4 pb-28 pt-2 text-center">
        <p className="text-xs text-stone-400">
          A little thanks to <span className="font-medium text-stone-600">Saeed Ali</span> for building this website.
        </p>
      </footer>
    </>
  );
}
