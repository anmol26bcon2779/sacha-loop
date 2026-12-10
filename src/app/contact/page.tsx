"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { InstagramIcon } from "@/components/brand/Icons";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Custom Order / Gifting Inquiry");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Unable to send message" });
      } else {
        setStatus({ type: "ok", text: data.message });
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setStatus({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-xs uppercase tracking-[0.2em] text-[#641F25] font-medium">
          Write to the Atelier
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-[#393632]">
          Let&apos;s Craft Something Personal
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#635D56]">
          Whether you&apos;re planning custom wedding favors, requesting a specific yarn palette, or checking on an existing parcel, we&apos;d love to hear from you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Info Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-8 space-y-6">
            <h2 className="font-serif text-2xl text-[#641F25]">
              Sacha Loop Studio
            </h2>
            <div className="space-y-4 text-sm text-[#635D56]">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#641F25] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#393632]">Email</p>
                  <p>hello@sachaloop.in</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#641F25] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#393632]">Studio Concierge</p>
                  <p>+91 98290 11234 (Mon–Sat, 10 AM – 6 PM IST)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#641F25] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#393632]">Workshop Address</p>
                  <p>C-Scheme Atelier, Jaipur, Rajasthan 302001, India</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <InstagramIcon className="h-4 w-4 text-[#641F25] mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-[#393632]">Instagram</p>
                  <p>@sachaloop.studio</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#EAE0D2]/60 border border-[#D9B9B4]/60 p-7">
            <h3 className="font-serif text-xl text-[#641F25]">
              Bulk &amp; Trousseau Gifting
            </h3>
            <p className="mt-2 text-sm text-[#635D56] leading-relaxed">
              We take limited custom commissions each month for bridesmaid bouquets, baby showers, and curated gift hampers. Please reach out 2–3 weeks before your celebration date.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-[#FCF9F4] border border-[#EAE0D2] p-8 sm:p-10 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#393632] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1.5">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              >
                <option>Custom Order / Gifting Inquiry</option>
                <option>Order Status &amp; Delivery</option>
                <option>Yarn &amp; Care Question</option>
                <option>Wedding / Bulk Favors</option>
                <option>General Hello</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#393632] mb-1.5">
                Message
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about the colors, occasion, or piece you have in mind..."
                className="w-full rounded-xl border border-[#EAE0D2] bg-[#F8F3E9] px-4 py-3 text-sm focus:border-[#641F25] focus:outline-none"
              />
            </div>

            {status && (
              <div
                className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${
                  status.type === "ok"
                    ? "bg-[#A7B29A]/25 text-[#393632]"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {status.type === "ok" && (
                  <CheckCircle2 className="h-4 w-4 text-[#641F25] shrink-0" />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={sending}
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#641F25] px-8 py-3.5 text-sm font-medium text-[#F8F3E9] hover:bg-[#4C151A] disabled:opacity-60 transition-colors"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending Note..." : "Send Message"}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}
