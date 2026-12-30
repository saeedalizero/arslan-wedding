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
    </>
  );
}
