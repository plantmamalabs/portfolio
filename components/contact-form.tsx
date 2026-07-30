"use client";

import { useState, type FormEvent } from "react";

const fieldClass =
  "w-full rounded-xl border border-zinc-200 bg-[#fafafa] px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-plant focus:ring-2 focus:ring-plant/20";

const selectClass =
  "w-full rounded-xl border border-zinc-200 bg-[#fafafa] px-4 py-3 text-sm text-zinc-600 outline-none focus:border-plant";

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

    if (!accessKey) {
      setStatus("error");
      setErrorMessage("Form is not configured yet. Please email plantmamalabs@gmail.com.");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: "New project inquiry from PlantMamaLabs",
          from_name: "PlantMamaLabs Website",
          ...payload,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setStatus("success");
        form.reset();
        return;
      }

      setStatus("error");
      setErrorMessage(result.message || "Something went wrong. Please try again.");
    } catch {
      setStatus("error");
      setErrorMessage("Couldn’t send your inquiry. Please try again or email us directly.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-soft sm:p-9">
        <p className="mono text-[11px] uppercase tracking-[.14em] text-plant">Inquiry received</p>
        <h3 className="mt-3 text-2xl font-extrabold tracking-[-.04em]">Thanks — we’ll be in touch soon.</h3>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          We usually reply within two business days. If it’s urgent, email plantmamalabs@gmail.com.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-7 rounded-full border border-zinc-300 px-5 py-3 text-sm font-bold transition hover:border-zinc-400"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-soft sm:p-9"
    >
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-bold">Name</span>
          <input required name="name" type="text" placeholder="Your name" className={fieldClass} />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Email</span>
          <input required name="email" type="email" placeholder="you@company.com" className={fieldClass} />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Company</span>
          <input name="company" type="text" placeholder="Company name" className={fieldClass} />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm font-bold">Project</span>
          <input
            required
            name="project"
            type="text"
            placeholder="What are you building?"
            className={fieldClass}
          />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Budget</span>
          <select required name="budget" defaultValue="" className={selectClass}>
            <option value="" disabled>
              Select a range
            </option>
            <option>Under $25k</option>
            <option>$25k – $75k</option>
            <option>$75k – $150k</option>
            <option>$150k+</option>
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold">Timeline</span>
          <select required name="timeline" defaultValue="" className={selectClass}>
            <option value="" disabled>
              When would you like to start?
            </option>
            <option>Right away</option>
            <option>Within 1–2 months</option>
            <option>In 3+ months</option>
            <option>Still exploring</option>
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className="mb-2 block text-sm font-bold">Message</span>
          <textarea
            required
            name="message"
            rows={5}
            placeholder="Tell us a little about the challenge, opportunity or idea."
            className={fieldClass}
          />
        </label>
      </div>

      {status === "error" && (
        <p className="mt-5 text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-7 rounded-full bg-[#111] px-5 py-3 text-sm font-bold text-white transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plant disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
