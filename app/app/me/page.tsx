"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, FileText, IdCard, Settings2, Target, Handshake } from "lucide-react";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { coachConfig as C } from "@/config/coach.config";

export default function Me() {
  const profile = useLiveQuery(() => db().profiles.get("me"), []);
  const pending = useLiveQuery(() => db().memoryProposals.where("status").equals("pending").count(), []);
  const due = useLiveQuery(() => db().commitments.where("status").equals("open").filter((c) => c.dueDate <= new Date().toLocaleDateString("en-CA")).count(), []);
  const links = [
    { href: "/app/commitments", icon: Target, title: "Moves", body: due ? `${due} waiting for a report-back` : "Commitments and report-backs" },
    { href: "/app/card", icon: IdCard, title: "Your Corner Card", body: pending ? `${pending} suggestion${pending > 1 ? "s" : ""} to review` : "What your corner knows about you" },
    { href: "/app/brief", icon: FileText, title: "Walk-in Brief", body: "Prepare for the next session" },
    { href: "/app/clifford", icon: Handshake, title: "Work with Clifford", body: "The Training Room, the course, the book" },
    { href: "/app/settings", icon: Settings2, title: "Settings", body: "Local AI, privacy, demo" },
  ];
  return (
    <div className="animate-rise">
      <PageHeader label={profile?.name || "Member"} title="Me" />
      <div className="space-y-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="card flex items-center gap-4 p-5 hover:border-gold-deep">
            <l.icon className="h-5 w-5 text-gold" strokeWidth={1.5} />
            <div className="flex-1"><p className="font-medium">{l.title}</p><p className="text-[13px] text-sub">{l.body}</p></div>
            <ArrowRight className="h-4 w-4 text-muted" />
          </Link>
        ))}
      </div>
      <Link href="/" className="mt-8 block text-[14px] text-sub hover:text-fg">← Back to site</Link>
      <div className="mt-6 flex items-center gap-4 border-t border-line pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/clifford-avatar.jpg" alt="" className="h-12 w-12 rounded-full object-cover grayscale" />
        <p className="text-[13px] text-muted">{C.coach.disclaimer}</p>
      </div>
    </div>
  );
}
