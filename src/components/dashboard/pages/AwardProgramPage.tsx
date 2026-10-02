import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  Trophy, Medal, Award, Coins, Users, Timer, Loader2, CheckCircle2, XCircle,
  AlertCircle, RefreshCw, Sparkles, TrendingUp, Target, Lock, Info, Wallet,
} from 'lucide-react'
import { authClient } from '@/lib/authClient'
import type { AwardProgramResponse, AwardTierStatus } from '../../../types/dashboard'

const API = import.meta.env.VITE_API_URL

// Visual identity per tier, highest → lowest (matches backend tier ids).
const TIER_STYLE: Record<string, { accent: string; icon: React.ReactNode; label: string }> = {
  tier1: { accent: '#F5A623', icon: <Trophy size={17} />, label: 'Gold' },
  tier2: { accent: '#CBD5E1', icon: <Medal size={17} />, label: 'Silver' },
  tier3: { accent: '#D97706', icon: <Medal size={17} />, label: 'Bronze' },
  tier4: { accent: '#38BDF8', icon: <Award size={17} />, label: 'Achiever' },
  tier5: { accent: '#A855F7', icon: <Award size={17} />, label: 'Starter' },
}

function fmtUsd(n: number) {
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

function fmtIst(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }) + ' IST'
}

function fmtIstDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })
}

function fmtDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (d > 0) return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } }),
}

function HeroStat({
  icon, label, value, accent, pulse, index = 0, big = true, colorful = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  accent: string
  pulse?: boolean
  index?: number
  big?: boolean
  colorful?: boolean
}) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      className="relative rounded-2xl border p-4 sm:p-5 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      style={{
        background: colorful
          ? `linear-gradient(135deg, ${accent}55 0%, ${accent}1A 45%, rgba(8,15,38,0.96) 100%)`
          : 'linear-gradient(160deg, rgba(255,255,255,0.035) 0%, rgba(8,15,38,0.96) 65%)',
        borderColor: colorful ? `${accent}80` : `${accent}30`,
        boxShadow: colorful ? `0 12px 32px -14px ${accent}99` : undefined,
      }}
    >
      <div
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: accent }}
      />
      <div className="relative z-10 flex items-center gap-2.5 mb-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: `${accent}1F`, border: `1px solid ${accent}55`, color: accent }}
        >
          {icon}
        </div>
        <span className="text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-white/60">{label}</span>
        {pulse && (
          <span className="ml-auto flex items-center gap-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
          </span>
        )}
      </div>
      <p
        className={`relative z-10 font-black text-white font-mono leading-tight tracking-tight truncate ${big ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}
      >
        {value}
      </p>
    </motion.div>
  )
}

function SectionHeader({ icon, title, subtitle, accent }: { icon: React.ReactNode; title: string; subtitle: string; accent: string }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${accent}1F`, border: `1px solid ${accent}55`, color: accent }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-base sm:text-lg font-black text-white leading-tight">{title}</p>
        <p className="text-xs sm:text-sm text-white/50 font-medium">{subtitle}</p>
      </div>
      <div className="flex-1 h-px ml-2" style={{ background: `linear-gradient(90deg, ${accent}55, transparent)` }} />
    </div>
  )
}

function ProgressBar({ value, accent }: { value: number; accent: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, ${accent}99, ${accent})`, boxShadow: `0 0 10px ${accent}80` }}
      />
    </div>
  )
}

function TierCard({
  tier, index, directBusiness, hasHigherAward,
}: {
  tier: AwardTierStatus
  index: number
  directBusiness: number
  hasHigherAward: boolean
}) {
  const style = TIER_STYLE[tier.id] ?? TIER_STYLE.tier5
  const accent = style.accent

  let badge: { text: string; color: string; icon: React.ReactNode }
  if (tier.isAwarded) {
    badge = { text: `Secured · Rank #${tier.position}`, color: '#4ade80', icon: <CheckCircle2 size={13} /> }
  } else if (tier.targetReached && hasHigherAward) {
    badge = { text: 'Higher award secured', color: '#94a3b8', icon: <CheckCircle2 size={13} /> }
  } else if (tier.targetReached) {
    badge = { text: 'Target reached · Slots full', color: '#f87171', icon: <XCircle size={13} /> }
  } else if (tier.remainingSlots === 0) {
    badge = { text: 'All slots filled', color: '#f87171', icon: <Lock size={13} /> }
  } else {
    badge = { text: `${fmtUsd(tier.target - directBusiness)} to go`, color: accent, icon: <Target size={13} /> }
  }

  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      className="relative rounded-2xl border p-4 sm:p-5 overflow-hidden"
      style={{
        background: tier.isAwarded
          ? `linear-gradient(135deg, ${accent}55 0%, ${accent}1A 45%, rgba(8,15,38,0.96) 100%)`
          : 'linear-gradient(160deg, rgba(255,255,255,0.035) 0%, rgba(8,15,38,0.96) 65%)',
        borderColor: tier.isAwarded ? `${accent}99` : `${accent}30`,
        boxShadow: tier.isAwarded ? `0 12px 32px -14px ${accent}99` : undefined,
      }}
      data-testid={`award-tier-${tier.id}`}
    >
      <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-3xl opacity-25 pointer-events-none" style={{ background: accent }} />

      <div className="relative z-10 flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${accent}1F`, border: `1px solid ${accent}55`, color: accent }}
          >
            {style.icon}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.14em] uppercase" style={{ color: accent }}>{style.label}</p>
            <p className="text-lg sm:text-xl font-black text-white font-mono leading-tight">{fmtUsd(tier.target)} Business</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-white/50">Reward</p>
          <p className="text-xl sm:text-2xl font-black font-mono leading-tight" style={{ color: accent }}>{fmtUsd(tier.reward)}</p>
        </div>
      </div>

      <div className="relative z-10 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-white/60 mb-1.5">
            <span>Your progress</span>
            <span className="font-mono text-white/80">
              {fmtUsd(Math.min(directBusiness, tier.target))} / {fmtUsd(tier.target)}
            </span>
          </div>
          <ProgressBar value={(directBusiness / tier.target) * 100} accent={accent} />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-white/60 mb-1.5">
            <span>Slots filled (first {tier.totalSlots})</span>
            <span className="font-mono text-white/80">{tier.filledSlots} / {tier.totalSlots}</span>
          </div>
          <ProgressBar value={(tier.filledSlots / tier.totalSlots) * 100} accent="#94a3b8" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ background: `${badge.color}1A`, border: `1px solid ${badge.color}55`, color: badge.color }}
          >
            {badge.icon}{badge.text}
          </span>
          {tier.reachedAt && (
            <span className="text-[11px] font-mono text-white/45">Reached {fmtIst(tier.reachedAt)}</span>
          )}
        </div>
      </div>
    </motion.div>
  )
}

const RULES = [
  'Only direct business counts — packages bought by members you referred directly.',
  'Only packages bought between 1 Oct and 30 Oct 2026 (IST) are counted.',
  'Slots go to the first members to reach each target (first come, first qualified).',
  'If you qualify for a higher award, the lower award is not given.',
  'Final qualification is confirmed when the direct business window closes.',
  'Rewards are paid in USDT (BEP-20).',
]

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 rounded-2xl border border-white/[0.08] bg-[#080F26]">
      {children}
    </div>
  )
}

export default function AwardProgramPage() {
  const { data: session, isPending: sessionPending, refetch: refetchSession } = authClient.useSession()

  useEffect(() => {
    refetchSession()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const address = session?.user?.name
  const sessionReady = !sessionPending && !!address

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery<AwardProgramResponse>({
    queryKey: ['dashboard', 'award-program', address],
    queryFn: async () => {
      const res = await fetch(`${API}/api/user/award-program`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to load award program status')
      const json = await res.json()
      if (!json.success) throw new Error('Failed to load award program status')
      return json
    },
    enabled: sessionReady,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  })

  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const startMs = data ? new Date(data.window.start).getTime() : 0
  const endMs = data ? new Date(data.window.end).getTime() : 0
  const phase = !data ? null : now < startMs ? 'upcoming' : now > endMs ? 'closed' : 'live'
  const countdownSeconds = phase === 'upcoming' ? (startMs - now) / 1000 : phase === 'live' ? (endMs - now) / 1000 : 0

  const awardedRank = data?.awardedTier
    ? data.tiers.findIndex((t) => t.id === data.awardedTier!.id)
    : -1

  return (
    <div className="relative space-y-5" data-testid="award-program-page">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 flex items-center gap-3.5">
          <div
            className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #F5A623 0%, #f59e0b 100%)',
              boxShadow: '0 8px 24px -6px rgba(245,166,35,0.55)',
            }}
          >
            <Trophy size={24} className="text-[#1f1304]" strokeWidth={2.25} />
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tight">Award Program</p>
            <span className="text-sm sm:text-base font-medium text-white/60">
              Turn your direct business into rewards — first come, first qualified.
            </span>
          </div>
        </div>
        {data && (
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            data-testid="award-program-refresh"
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.1] text-sm font-bold text-white/70 hover:text-white hover:bg-white/[0.06] transition-all disabled:opacity-40"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        )}
      </header>

      {sessionPending ? (
        <EmptyState>
          <Loader2 size={22} className="animate-spin text-[#7dd3fc]" />
          <p className="text-white font-mono text-base sm:text-lg font-semibold">Loading session…</p>
        </EmptyState>
      ) : !sessionReady ? (
        <EmptyState>
          <Wallet size={22} className="text-white/50" />
          <p className="text-white font-mono text-base sm:text-lg font-semibold">Sign in to view your award program status</p>
        </EmptyState>
      ) : isLoading ? (
        <EmptyState>
          <Loader2 size={22} className="animate-spin text-[#7dd3fc]" />
          <p className="text-white font-mono text-base sm:text-lg font-semibold">Loading award program…</p>
        </EmptyState>
      ) : isError || !data ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 rounded-2xl border border-white/[0.08] bg-[#080F26]">
          <div className="flex items-center gap-2.5 text-red-400">
            <AlertCircle size={20} />
            <p className="text-base font-mono font-semibold">{(error as Error)?.message ?? 'Failed to load award program status'}</p>
          </div>
          <button
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-[#38BDF8] text-sm font-bold hover:bg-[#38BDF8]/20 transition-all"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Your status */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="relative rounded-3xl border border-white/[0.08] bg-[#080F26] p-5 sm:p-7 overflow-hidden"
            data-testid="award-program-status-card"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F5A623]/60 to-transparent" />

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <p className="text-xl sm:text-2xl font-black text-white">Your Status</p>
              <span
                className="px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide"
                style={{ background: 'rgba(245,166,35,0.12)', border: '1px solid rgba(245,166,35,0.35)', color: '#F5A623' }}
              >
                {fmtIstDate(data.window.start)} – {fmtIstDate(data.window.end)} (IST)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <HeroStat index={0} big={false} icon={<TrendingUp size={15} />} label="Direct Business" value={fmtUsd(data.directBusiness)} accent="#F5A623" />
              <HeroStat index={1} big={false} icon={<Users size={15} />} label="Active Directs" value={String(data.contributingDirects)} accent="#38BDF8" />
              <HeroStat index={2} big={false} icon={<Users size={15} />} label="Total Directs" value={String(data.totalDirects)} accent="#A855F7" />
              <HeroStat
                index={3}
                big={false}
                pulse={phase === 'live'}
                icon={<Timer size={15} />}
                label={phase === 'upcoming' ? 'Starts In' : phase === 'live' ? 'Ends In' : 'Window'}
                value={phase === 'closed' ? 'Closed' : fmtDuration(countdownSeconds)}
                accent="#fb7185"
              />
            </div>

            <div
              className="relative rounded-2xl overflow-hidden p-5 sm:p-7"
              style={{
                background: 'linear-gradient(135deg, #0c1a33 0%, #0a1428 100%)',
                border: `1px solid ${data.awardedTier ? 'rgba(74,222,128,0.4)' : 'rgba(245,166,35,0.35)'}`,
                boxShadow: `0 20px 50px -18px ${data.awardedTier ? 'rgba(74,222,128,0.35)' : 'rgba(245,166,35,0.35)'}`,
              }}
            >
              <div
                className="absolute inset-0 opacity-[0.06] pointer-events-none"
                style={{ backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.9) 0px, rgba(255,255,255,0.9) 1px, transparent 2px, transparent 6px)' }}
              />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-[#fcd34d] mb-2.5">
                    <Sparkles size={14} /> {data.awardedTier ? 'Award Secured' : 'Current Award'}
                  </p>
                  <p className="text-4xl sm:text-5xl font-black text-white font-mono leading-none tracking-tight break-all">
                    {data.awardedTier ? fmtUsd(data.awardedTier.reward) : '$0'}
                    {data.awardedTier && <span className="text-lg sm:text-xl text-white/50 ml-2">USDT</span>}
                  </p>
                  <p className="text-sm sm:text-base text-white/55 mt-3 font-medium">
                    {data.awardedTier
                      ? `${fmtUsd(data.awardedTier.target)} business tier · Rank #${data.awardedTier.position} of ${data.tiers.find((t) => t.id === data.awardedTier!.id)?.totalSlots}`
                      : data.directBusiness > 0
                        ? 'You have not secured a slot yet — keep building your direct business.'
                        : 'No direct business in the award window yet.'}
                  </p>
                </div>

                {data.awardedTier ? (
                  <div
                    className="shrink-0 px-6 py-4 rounded-xl text-center text-sm sm:text-base font-black tracking-wide border border-[#22c55e] bg-green-500 text-[#04111f] flex items-center justify-center gap-2"
                    data-testid="award-program-secured"
                  >
                    <CheckCircle2 size={18} />
                    {phase === 'closed' ? 'Qualified' : 'Slot Secured'}
                  </div>
                ) : null}
              </div>

              {data.nextTier && (
                <div className="relative z-10 mt-6 pt-5 border-t border-white/[0.08]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <p className="text-sm font-bold text-white/80">
                      Next target: <span className="font-mono text-white">{fmtUsd(data.nextTier.target)}</span>
                      <span className="text-white/50"> → {fmtUsd(data.nextTier.reward)} reward</span>
                    </p>
                    <p className="text-sm font-mono font-bold text-[#fcd34d]">{fmtUsd(data.nextTier.remainingBusiness)} more needed</p>
                  </div>
                  <ProgressBar value={(data.directBusiness / data.nextTier.target) * 100} accent="#F5A623" />
                </div>
              )}
            </div>
          </motion.div>

          {/* Tiers */}
          <section>
            <SectionHeader icon={<Trophy size={17} />} title="Business Targets & Rewards" subtitle="Limited slots per tier — first come, first qualified" accent="#F5A623" />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
              {data.tiers.map((tier, i) => (
                <TierCard
                  key={tier.id}
                  tier={tier}
                  index={i}
                  directBusiness={data.directBusiness}
                  hasHigherAward={awardedRank >= 0 && awardedRank < i}
                />
              ))}
            </div>
          </section>

          {/* Program overview */}
          <section>
            <SectionHeader icon={<Coins size={17} />} title="Program Overview" subtitle="Live totals across all members" accent="#38BDF8" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <HeroStat colorful index={0} icon={<Coins size={17} />} label="Total Award Pool" value={fmtUsd(data.totals.awardPool)} accent="#F5A623" />
              <HeroStat colorful index={1} icon={<Users size={17} />} label="Total Qualified Members" value={String(data.totals.qualifiedMembers)} accent="#38BDF8" />
              <HeroStat colorful index={2} icon={<CheckCircle2 size={17} />} label="Slots Filled" value={`${data.totals.filledSlots} / ${data.totals.qualifiedMembers}`} accent="#14B8A6" />
            </div>
          </section>

          {/* Rules */}
          <section>
            <SectionHeader icon={<Info size={17} />} title="Program Rules" subtitle="Grow together • Achieve together" accent="#A855F7" />
            <div className="rounded-2xl border border-white/[0.08] bg-[#080F26] p-5 sm:p-6">
              <ul className="space-y-2.5">
                {RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 text-sm sm:text-base text-white/75 font-medium">
                    <CheckCircle2 size={16} className="text-[#A855F7] mt-0.5 shrink-0" />
                    {rule}
                  </li>
                ))}
              </ul>
              <p className="text-xs font-mono text-white/40 mt-4">Last updated {fmtIst(data.computedAt)}</p>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
