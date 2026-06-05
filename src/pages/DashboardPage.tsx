// Main dashboard — delivery stats, scheduler health, recent reminders
import { type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDashboardStats, useRecentReminders } from '@/hooks/useDashboard'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDateTime, formatRepeat } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function DashboardPage() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const navigate = useNavigate()
  const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats()
  const { data: recentReminders, isLoading: remindersLoading, error: remindersError } = useRecentReminders()

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, reminderId: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    navigate(`/reminders/${reminderId}`)
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-text">Dashboard</h1>
        <p className="text-text-muted text-sm">{today}</p>
      </div>

      {/* Stats error */}
      {statsError && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{(statsError as Error).message}</AlertDescription>
        </Alert>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {statsLoading ? (
          <>
            <div className="bg-border animate-pulse rounded h-16" />
            <div className="bg-border animate-pulse rounded h-16" />
            <div className="bg-border animate-pulse rounded h-16" />
            <div className="bg-border animate-pulse rounded h-16" />
            <div className="bg-border animate-pulse rounded h-16" />
            <div className="bg-border animate-pulse rounded h-16" />
          </>
        ) : stats ? (
          <>
            <StatCard
              label="Active Users"
              value={stats.total_active_users}
              icon="ti-users"
              accent="primary"
            />
            <StatCard
              label="Pending Reminders"
              value={stats.total_pending_reminders}
              icon="ti-clock"
              accent="muted"
            />
            <StatCard
              label="Due Today"
              value={stats.reminders_due_today}
              icon="ti-calendar"
              accent="muted"
            />
            <StatCard
              label="Delivered Today"
              value={stats.delivered_today}
              sub={stats.delivered_today > 0 ? 'Delivered successfully' : undefined}
              icon="ti-check"
              accent={stats.delivered_today > 0 ? 'success' : 'muted'}
            />
            <StatCard
              label="Missed Today"
              value={stats.missed_today}
              sub={stats.missed_today > 0 ? 'All retries exhausted' : undefined}
              icon="ti-bell-off"
              accent={stats.missed_today > 0 ? 'danger' : 'muted'}
            />
            <StatCard
              label="Failed Calls (24h)"
              value={stats.failed_calls_24h}
              sub={stats.failed_calls_24h > 0 ? 'Last 24 hours' : undefined}
              icon="ti-phone-off"
              accent={stats.failed_calls_24h > 0 ? 'warning' : 'muted'}
            />
          </>
        ) : null}
      </div>

      {/* Scheduler health placeholder */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-2 h-2 rounded-full bg-text-muted" />
        <span className="text-text-muted text-sm">Scheduler status unavailable until Twilio is configured</span>
      </div>

      {/* Quick actions */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => navigate('/users/new')}
        >
          <i className="ti ti-user-plus mr-2" />
          New User
        </Button>
        <Button
          className="w-full bg-primary text-primary-foreground sm:w-auto"
          onClick={() => navigate('/reminders/new')}
        >
          <i className="ti ti-bell-plus mr-2" />
          New Reminder
        </Button>
      </div>

      {/* Recent reminders */}
      {remindersError && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{(remindersError as Error).message}</AlertDescription>
        </Alert>
      )}

      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between border-b border-border">
          <h2 className="font-medium text-text">Recent Reminders</h2>
          <button
            onClick={() => navigate('/reminders')}
            className="text-primary text-sm hover:underline"
          >
            View all
          </button>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Repeat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {remindersLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-text-muted py-12 text-sm">
                    Loading recent reminders...
                  </TableCell>
                </TableRow>
              ) : !recentReminders || recentReminders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-text-muted py-12 text-sm">
                    No reminders found.
                  </TableCell>
                </TableRow>
              ) : (
                recentReminders.map((reminder) => (
                  <TableRow
                    key={reminder.id}
                    className="cursor-pointer hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    tabIndex={0}
                    onClick={() => navigate(`/reminders/${reminder.id}`)}
                    onKeyDown={(event) => handleRowKeyDown(event, reminder.id)}
                  >
                    <TableCell className="font-medium text-text">
                      {reminder.users?.name ?? 'Unknown'}
                    </TableCell>
                    <TableCell className="text-sm text-text">
                      {formatDateTime(reminder.scheduled_at, reminder.users?.timezone)}
                      <div className="mt-1 text-xs text-text-muted sm:hidden">
                        Repeat: {formatRepeat(reminder)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={reminder.status as Parameters<typeof StatusBadge>[0]['status']} />
                    </TableCell>
                    <TableCell className="hidden text-text-muted text-sm sm:table-cell">
                      {formatRepeat(reminder)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
