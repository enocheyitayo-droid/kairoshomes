"use client";

import { useState } from "react";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { Phone, Mail, CheckCircle2 } from "lucide-react";

export function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <section id="contact" className="py-28 lg:py-36">
      <Container className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Let&rsquo;s Talk
          </span>
          <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
            Want to see it in person?
          </h2>
          <p className="mt-6 max-w-md text-ink-muted">
            Tell me what you&rsquo;re looking for &mdash; buying, selling, or just
            exploring &mdash; and I&rsquo;ll get back to you within one business
            day.
          </p>
          <div className="mt-8 space-y-4 text-sm text-ink-muted">
            <p className="inline-flex items-center gap-3">
              <Phone className="h-4 w-4 text-accent" /> +1 (415) 555-0128
            </p>
            <p className="inline-flex items-center gap-3">
              <Mail className="h-4 w-4 text-accent" /> hello@kairoshomes.com
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="rounded-3xl border border-hairline bg-surface-2 p-8">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
              <CheckCircle2 className="h-10 w-10 text-accent" />
              <p className="font-display text-xl">Thank you &mdash; message sent.</p>
              <p className="max-w-xs text-sm text-ink-muted">
                I&rsquo;ll be in touch shortly to schedule a time that works for you.
              </p>
            </div>
          ) : (
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label>Name</Label>
                  <Input required placeholder="Jordan Avery" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input required type="email" placeholder="jordan@email.com" />
                </div>
              </div>
              <div>
                <Label>I&rsquo;m interested in</Label>
                <select
                  required
                  defaultValue=""
                  className="w-full rounded-xl border border-hairline bg-surface-2 px-4 py-2.5 text-sm outline-none focus:border-accent/70"
                >
                  <option value="" disabled>
                    Select one
                  </option>
                  <option>Buying a home</option>
                  <option>Selling a home</option>
                  <option>Advisory / investment</option>
                  <option>Just exploring</option>
                </select>
              </div>
              <div>
                <Label>Message</Label>
                <Textarea required rows={4} placeholder="Tell me a little about what you're looking for..." />
              </div>
              <Button type="submit" className="w-full" size="lg">
                Send message
              </Button>
            </form>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
