"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowRight, FileText, IdCard, Settings2 } from "lucide-react";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { coachConfig as C } from "@/config/coach.config";

export default function Me() {
  const profile = useLiveQuery(() => db().profiles.get("me"), []);
  const pending = useLiveQuery(() => db().memoryProposals.where("status").equals("pending").count(), []);
  const links = [
    { href: "/app/card", icon: IdCard, title: "Your Corner Card", body: pending ? `${pending} suggestion${pending > 1 ? "s" : ""} to review` : "What your corner knows about you" },
    { href: "/app/brief", icon: FileText, title: "Walk-in Brief", body: "Prepare for the next session" },
    { href: "/app/settings", icon: Settings2, title: "Settings", body: "Local AI, privacy, demo" },
  ];
  return (
    <div className="animate-rise">
      <PageHeader label={profile?.name || "Member"} title="Me" />
      {profile?.goal && (
        <div className="mb-8 rounded-2xl border border-gold-deep/60 bg-gold/[0.04] p-5">
          <p className="label">Audacious goal</p>
          <p className="mt-2 font-serif text-[22px] leading-snug">{profile.goal}</p>
        </div>
      )}
      <div className="space-y-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="card flex items-center gap-4 p-5 hover:border-gold-deep">
            <l.icon className="h-5 w-5 text-gold" strokeWidth={1.5} />
            <div className="flex-1"><p className="font-medium">{l.title}</p><p className="text-[13px] text-sub">{l.body}</p></div>
            <ArrowRight className="h-4 w-4 text-muted" />
          </Link>
        ))}
      </div>
      <div className="mt-10 flex items-center gap-4 border-t border-line pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/clifford-avatar.jpg" alt="" className="h-12 w-12 rounded-full object-cover grayscale" />
        <p className="text-[13px] text-muted">{C.coach.disclaimer}</p>
      </div>
    </div>
  );
}
