import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Download,
  Globe,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { Navbar } from "./Navbar";
import { SpaceBackground } from "./SpaceBackground";

// ─── Data ─────────────────────────────────────────────────────────────────────
interface PlanDoc {
  id: string;
  lang: string;
  native: string;
  glyph: string;
  region: string;
  description: string;
  pdfSrc: string;
  langCode: string;
  dir?: "ltr" | "rtl";
}

const DOCUMENTS: PlanDoc[] = [
  {
    id: "english",
    lang: "English",
    native: "English",
    glyph: "En",
    region: "Global",
    description: "Complete smart contract plan in English — covering all matrix levels.",
    pdfSrc: "/future-ride-plan-english.pdf",
    langCode: "en",
  },
  {
    id: "hindi",
    lang: "Hindi",
    native: "हिन्दी",
    glyph: "अ",
    region: "India",
    description: "Complete smart contract plan in Hindi — covering all matrix levels.",
    pdfSrc: "/future-ride-plan-hindi.pdf",
    langCode: "hi",
  },
  {
    id: "arabic",
    lang: "Arabic",
    native: "العربية",
    glyph: "ع",
    region: "Middle East & North Africa",
    description: "Complete smart contract plan in Arabic — covering all matrix levels.",
    pdfSrc: "/future-ride-plan-arabic.pdf",
    langCode: "ar",
    dir: "rtl",
  },
  {
    id: "french",
    lang: "French",
    native: "Français",
    glyph: "Fr",
    region: "Europe & Africa",
    description: "Complete smart contract plan in French — covering all matrix levels.",
    pdfSrc: "/future-ride-plan-french.pdf",
    langCode: "fr",
  },
  {
    id: "filipino",
    lang: "Filipino",
    native: "Filipino",
    glyph: "Ph",
    region: "Philippines",
    description: "Complete smart contract plan in Filipino — covering all matrix levels.",
    pdfSrc: "/future-ride-plan-filipino.pdf",
    langCode: "fil",
  },
  {
    id: "swahili",
    lang: "Swahili",
    native: "Kiswahili",
    glyph: "Sw",
    region: "East Africa",
    description: "Complete smart contract plan in Swahili — covering all matrix levels.",
    pdfSrc: "/future-ride-plan-swahili.pdf",
    langCode: "sw",
  },
];

const LANGUAGE_COUNT = DOCUMENTS.length;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

// ─── Shared pieces ────────────────────────────────────────────────────────────
function GlowOrb({ className }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-[140px] opacity-20 ${className}`}
    />
  );
}

function SectionLabel({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-white/[0.06] pb-4">
      <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">{title}</h2>
      <span className="hidden sm:block text-xs text-slate-400">{hint}</span>
    </div>
  );
}

function DocActions({ pdfSrc, label }: { pdfSrc: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <a
        href={pdfSrc}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View ${label} PDF`}
        className="group/btn relative flex-1 inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl
          bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white
          shadow-[0_8px_24px_-8px_rgba(56,189,248,0.55)] ring-1 ring-inset ring-white/15
          hover:shadow-[0_10px_32px_-6px_rgba(56,189,248,0.75)] active:scale-[0.98] transition-all duration-300"
      >
        <span className="relative z-10">View PDF</span>
        <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
      </a>
      <a
        href={pdfSrc}
        download
        aria-label={`Download ${label} PDF`}
        title="Download"
        className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl border border-white/10
          bg-white/[0.03] text-slate-300 hover:border-sky-400/40 hover:bg-sky-400/10 hover:text-sky-200 transition-colors duration-300"
      >
        <Download className="h-4 w-4" />
      </a>
    </div>
  );
}

// Card shell: gradient hairline border + glass body
function CardShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`group relative h-full rounded-2xl bg-gradient-to-b from-sky-300/25 via-white/[0.06] to-white/[0.02] p-px
        transition-all duration-500 hover:from-sky-300/50 hover:via-sky-400/15 hover:-translate-y-1
        hover:shadow-[0_24px_60px_-20px_rgba(56,189,248,0.35)] ${className}`}
    >
      <div className="relative h-full overflow-hidden rounded-[15px] bg-[#07122a]/90 backdrop-blur-xl">
        {/* top sheen */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        {children}
      </div>
    </div>
  );
}

// ─── PDF card ──────────────────────────────────────────────────────────────
function PdfCard({ doc }: { doc: PlanDoc }) {
  return (
    <CardShell>
      <div className="relative flex h-full flex-col gap-5 p-6">
        {/* Oversized watermark glyph */}
        <span
          aria-hidden
          lang={doc.langCode}
          className="pointer-events-none absolute -right-2 -top-6 select-none text-[120px] font-bold leading-none text-white/[0.035] transition-colors duration-500 group-hover:text-sky-300/[0.07]"
        >
          {doc.glyph}
        </span>

        <div className="relative flex items-center gap-4">
          <div
            lang={doc.langCode}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.04] text-lg font-semibold text-sky-200 ring-1 ring-inset ring-white/10 transition-all duration-500 group-hover:bg-sky-400/10 group-hover:ring-sky-400/30"
          >
            {doc.glyph}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-white">{doc.lang}</h3>
              {doc.dir === "rtl" && (
                <span className="rounded-md border border-amber-300/25 bg-amber-300/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-200">
                  RTL
                </span>
              )}
            </div>
            <p dir={doc.dir ?? "ltr"} className="truncate text-sm text-sky-300/80">
              {doc.native}
            </p>
          </div>
        </div>

        <p className="relative text-sm leading-relaxed text-slate-300/75">{doc.description}</p>

        <div className="relative mt-auto flex flex-col gap-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Globe className="h-3.5 w-3.5" />
            {doc.region}
          </div>
          <DocActions pdfSrc={doc.pdfSrc} label={doc.lang} />
        </div>
      </div>
    </CardShell>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MarketingPage() {
  const stats = [
    { value: LANGUAGE_COUNT, label: "Languages" },
    { value: "BNB", label: "Chain" },
    { value: "100%", label: "On-Chain Rules" },
  ];

  return (
    <div className="relative">
      <SpaceBackground />
      <Navbar />

      <div className="relative min-h-screen overflow-hidden font-sans">
        <GlowOrb className="w-[560px] h-[560px] bg-sky-500 top-[-220px] left-1/2 -translate-x-1/2" />
        <GlowOrb className="w-[420px] h-[420px] bg-blue-700 top-[40%] right-[-160px]" />
        <GlowOrb className="w-[360px] h-[360px] bg-indigo-600 bottom-[0%] left-[-140px]" />

        <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          {/* ── Hero ── */}
          <motion.header
            initial="hidden"
            animate="show"
            className="flex flex-col items-center gap-6 text-center"
          >
            <motion.div
              variants={fadeUp}
              custom={0}
              className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/[0.06] px-4 py-1.5 backdrop-blur"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="text-xs font-medium tracking-wide text-sky-200/90">
                Verified On-Chain · BNB Chain Smart Contract
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
            >
              <span className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
                Future Ride
              </span>{" "}
              <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
                Matrix Plan
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="max-w-2xl text-base leading-relaxed text-slate-300/80 sm:text-lg"
            >
              The official smart contract documentation for the Future Ride Matrix referral
              program — available in {LANGUAGE_COUNT} languages so everyone can review
              the rules in the language they read best.
            </motion.p>

            {/* Stats */}
            <motion.dl
              variants={fadeUp}
              custom={3}
              className="mt-2 grid w-full max-w-lg grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md"
            >
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-1 px-3 py-4">
                  <dt className="order-2 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:text-xs">
                    {s.label}
                  </dt>
                  <dd className="order-1 text-2xl font-bold text-white sm:text-3xl">{s.value}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.header>

          {/* ── Documents ── */}
          <section aria-labelledby="plan-docs" className="flex flex-col gap-6">
            <SectionLabel title="Choose Your Language" hint={`${LANGUAGE_COUNT} languages · PDF`} />
            <div id="plan-docs" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {DOCUMENTS.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  variants={fadeUp}
                  custom={i}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                >
                  <PdfCard doc={doc} />
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── Trust footer ── */}
          <footer className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-md sm:grid-cols-3 sm:p-8">
            {[
              {
                icon: ShieldCheck,
                title: "Ownership renounced",
                text: "No admin keys — the contract can't be changed by anyone.",
              },
              {
                icon: Lock,
                title: "Immutable rules",
                text: "Every rule in these documents is enforced on-chain.",
              },
              {
                icon: ArrowUpRight,
                title: "Read-only PDFs",
                text: "Documents open in a new tab or can be downloaded.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-400/10 ring-1 ring-inset ring-sky-400/20">
                  <Icon className="h-4 w-4 text-sky-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{text}</p>
                </div>
              </div>
            ))}
          </footer>
        </main>
      </div>
    </div>
  );
}
