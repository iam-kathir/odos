import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Video } from "lucide-react";
import { getPublicSettings } from "@/lib/data/publicQueries";
import { ODOS_SITE } from "@/data/odos";

export const metadata = {
  title: "Register",
  description:
    "Register your startup idea for One Day One Startup (ODOS) by EDC, CIT.",
  alternates: {
    canonical: "/register",
  },
};

export default async function RegisterPage() {
  const settings = await getPublicSettings();
  const registrationUrl =
    settings.registration_form_url || ODOS_SITE.defaultRegistrationUrl;
  const interviewFormat =
    settings.interview_format_label || ODOS_SITE.interviewFormat;

  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] flex items-center justify-center px-5 py-16">
      <div className="max-w-xl w-full rounded-3xl bg-[#181818] border border-[#F5F0E8]/10 p-8 sm:p-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-[#A5A19A] hover:text-[#F47735] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to ODOS
        </Link>

        <div className="space-y-3">
          <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
            Registration // EDC, CIT
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Pitch your idea to ODOS.
          </h1>
          <p className="text-sm sm:text-base text-[#A5A19A] leading-relaxed">
            {ODOS_SITE.eligibility}
          </p>
        </div>

        <div className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 p-4 flex items-start gap-3">
          <Video className="w-4 h-4 text-[#F47735] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#F47735]">
              Interview Format
            </p>
            <p className="text-xs sm:text-sm text-[#F5F0E8]">{interviewFormat}</p>
          </div>
        </div>

        <div className="rounded-xl bg-[#101010] border border-[#F47735]/25 p-4 text-xs sm:text-sm text-[#A5A19A] leading-relaxed">
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[#F47735] block mb-1">
            Recording Notice
          </span>
          {ODOS_SITE.recordingNotice}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
          <a
            href={registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-sm tracking-wide transition-colors min-h-[48px]"
          >
            Continue to Registration Form <ArrowUpRight className="w-4 h-4" />
          </a>
          <Link
            href="/episodes"
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-[#F5F0E8]/15 hover:border-[#F47735] text-xs font-mono-tech uppercase tracking-widest text-[#F5F0E8] transition-colors min-h-[48px]"
          >
            Browse Episodes
          </Link>
        </div>
      </div>
    </main>
  );
}
