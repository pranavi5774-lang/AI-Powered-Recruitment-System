'use client'

// ============================================================
// HR Dashboard — recruitment-focused overview.
// Data: /api/dashboard/stats + /api/dashboard/charts
// ============================================================

import * as React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Briefcase,
  CalendarDays,
  ClipboardList,
  Clock,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react'

import { get } from '@/lib/api-client'
import { PageHeader } from '@/components/spa/shared/PageHeader'
import { StatCard } from '@/components/spa/shared/StatCard'
import { StatusBadge } from '@/components/spa/shared/StatusBadge'
import { ScoreBar } from '@/components/spa/shared/ScoreBar'
import { ErrorState } from '@/components/spa/shared/EmptyState'
import { SkeletonCards, SkeletonRows } from '@/components/spa/shared/Loading'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FunnelChart, TrendAreaChart, type FunnelDatum, type TrendDatum } from '@/components/spa/shared/charts'
import { formatShortDateTime, label } from '@/components/spa/shared/formatters'
import { cn } from '@/lib/utils'

type DashboardStats = {
  totalJobs: number
  activeJobs: number
  totalCandidates: number
  totalApplications: number
  pendingApplications: number
  shortlisted: number
  interviewsScheduled: number
  hired: number
}

type DashboardCharts = {
  funnel: FunnelDatum[]
  applicationTrends: TrendDatum[]
  recentApplications: {
    id: string
    candidateName: string
    jobTitle: string
    status: string
    statusLabel: string
    matchScore: number | null
    appliedAt: string
  }[]
}

const QUICK_ACTIONS = [
  { href: '#/hr/jobs/new', icon: Briefcase, label: 'Post Job', description: 'Create a new opening' },
  { href: '#/hr/applications', icon: ClipboardList, label: 'Review Applications', description: 'AI-assisted screening' },
]

export function HrDashboard(_props: unknown) {
  const [stats, setStats] = React.useState<DashboardStats | null>(null)
  const [charts, setCharts] = React.useState<DashboardCharts | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const reduce = useReducedMotion()

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [s, c] = await Promise.all([
        get<DashboardStats>('/api/dashboard/stats'),
        get<DashboardCharts>('/api/dashboard/charts'),
      ])
      setStats(s)
      setCharts(c)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="space-y-6">
      <PageHeader
        title="HR Dashboard"
        description="Pipeline health, hiring activity and candidate screening at a glance."
        actions={
          <Button variant="outline" size="sm" className="min-h-9 gap-1.5" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={cn('size-4', loading && 'animate-spin')} aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {error ? (
        <ErrorState title="Could not load the dashboard" message={error} onRetry={() => void load()} />
      ) : loading ? (
        <div className="space-y-6" role="status" aria-live="polite">
          <SkeletonCards count={4} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-xl border bg-card" />
            ))}
          </div>
          <span className="sr-only">Loading dashboard</span>
        </div>
      ) : (
        <>
          {/* ---- Quick actions ---- */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {QUICK_ACTIONS.map((a, i) => (
              <motion.div
                key={a.href}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Link
                  href={a.href}
                  className="card-hover-lift group flex items-center gap-3 rounded-xl border bg-card p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <a.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium group-hover:text-primary">{a.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.description}</span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* ---- KPI cards ---- */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <StatCard icon={Briefcase} label="Total job posts" value={stats?.totalJobs ?? '—'} hint={`${stats?.activeJobs ?? 0} currently open`} index={0} />
            <StatCard icon={ClipboardList} label="Applications" value={stats?.totalApplications ?? '—'} hint="Total submissions" index={1} />
            <StatCard icon={Users} label="Candidates" value={stats?.totalCandidates ?? '—'} hint="Registered candidates" index={2} />
            <StatCard icon={UserCheck} label="Shortlisted candidates" value={stats?.shortlisted ?? '—'} hint="Currently shortlisted" index={3} />
            <StatCard icon={Clock} label="Pending applications" value={stats?.pendingApplications ?? '—'} hint="Applied or under review" index={4} />
            <StatCard icon={CalendarDays} label="Interviews" value={stats?.interviewsScheduled ?? '—'} hint="Scheduled & upcoming" index={5} />
          </div>

          {/* ---- Charts ---- */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="rounded-xl border bg-card p-4 sm:p-6"
            >
              <FunnelChart data={charts?.funnel ?? []} height={260} />
            </motion.div>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="rounded-xl border bg-card p-4 sm:p-6"
            >
              <TrendAreaChart data={charts?.applicationTrends ?? []} height={260} />
              <p className="mt-2 text-xs text-muted-foreground">
                {(charts?.applicationTrends.reduce((total, { count }) => total + count, 0) ?? 0) > 0
                  ? `${charts?.applicationTrends.reduce((total, { count }) => total + count, 0)} applications received over the last 14 days.`
                  : 'No applications have been received over the last 14 days.'}
              </p>
            </motion.div>
          </div>

          {/* ---- Recent applications ---- */}
          <div className="grid grid-cols-1 gap-4">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2 }}
            >
              <Card className="h-full py-6">
                <CardHeader>
                  <CardTitle className="text-base">Latest applications</CardTitle>
                </CardHeader>
                <CardContent>
                  {(charts?.recentApplications.length ?? 0) === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No applications yet.</p>
                  ) : (
                    <ul className="max-h-80 space-y-3 overflow-y-auto pr-1 scroll-slim">
                      {(charts?.recentApplications ?? []).map((a) => (
                        <li key={a.id}>
                          <Link
                            href={`#/hr/applications/${a.id}`}
                            className="block rounded-lg border p-3 hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-medium">{a.candidateName}</p>
                              <StatusBadge status={a.status} label={a.statusLabel} />
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.jobTitle}</p>
                            <div className="mt-1.5 flex items-center gap-2">
                              <ScoreBar value={a.matchScore} showValue={false} className="flex-1" />
                              <span className="text-[11px] text-muted-foreground">{formatShortDateTime(a.appliedAt)}</span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <p className="text-xs text-muted-foreground">
            Pipeline roles shown: {label('APPLIED')} → {label('HIRED')}. AI match scores are decision-support signals for HR review.
          </p>
        </>
      )}
    </div>
  )
}
