import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Start a Project",
  description: "Tell PlantMamaLabs about the product you want to grow.",
};

export default function ContactPage() {
  return (
    <section className="px-5 py-16 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <SectionHeading
            eyebrow="Start a project"
            title="Tell us what you&apos;re growing."
            copy="A few details are enough to get the conversation started. We’ll be in touch within two business days."
          />
          <a
            href="mailto:plantmamalabs@gmail.com"
            className="mt-10 flex items-center gap-3 text-sm font-bold"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#edf4e9]">
              <Mail className="h-4 w-4 text-plant" />
            </span>
            plantmamalabs@gmail.com
          </a>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
