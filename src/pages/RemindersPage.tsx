// Reminders list — view all reminders across all users
import { useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReminders } from '@/hooks/useReminders'
import { useUsers } from '@/hooks/useUsers'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDateTime, formatPhone, formatRepeat } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'


export function RemindersPage() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('pending')
  const [sourceFilter, setSourceFilter] = useState('')
  const [userFilter, setUserFilter] = useState('')

  const { data: reminders, isLoading, error } = useReminders({
    status: statusFilter || undefined,
    source: sourceFilter || undefined,
    user_id: userFilter || undefined,
  })

  const { data: users } = useUsers()

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, reminderId: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    navigate(`/reminders/${reminderId}`)
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text">Reminders</h1>
          <p className="text-text-muted text-sm">All scheduled and historical reminders.</p>
        </div>
        <Button
          className="w-full bg-primary text-primary-foreground sm:w-auto"
          onClick={() => navigate('/reminders/new')}
        >
          New Reminder
        </Button>
      </div>

      {/* Filter bar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Select
          value={statusFilter}
          onValueChange={(val) => setStatusFilter(val === 'all' ? '' : val)}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="voicemail">Voicemail</SelectItem>
            <SelectItem value="missed">Missed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={sourceFilter}
          onValueChange={(val) => setSourceFilter(val === 'all' ? '' : val)}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="ivr">IVR</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={userFilter}
          onValueChange={(val) => setUserFilter(val === 'all' ? '' : val)}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Users" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            {users?.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      ) : (
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Scheduled</TableHead>
                  <TableHead className="hidden sm:table-cell">Callback Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Delivery Method</TableHead>
                  <TableHead className="hidden sm:table-cell">Attempts</TableHead>
                  <TableHead className="hidden sm:table-cell">Source</TableHead>
                  <TableHead className="hidden sm:table-cell">Repeat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-text-muted py-12">
                      Loading reminders...
                    </TableCell>
                  </TableRow>
                ) : !reminders || reminders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-text-muted py-12">
                      No reminders found.
                    </TableCell>
                  </TableRow>
                ) : (
                  reminders.map((reminder) => (
                    <TableRow
                      key={reminder.id}
                      className="cursor-pointer hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                      tabIndex={0}
                      onClick={() => navigate(`/reminders/${reminder.id}`)}
                      onKeyDown={(event) => handleRowKeyDown(event, reminder.id)}
                    >
                      <TableCell className="font-medium text-text">
                        {reminder.users?.name ?? 'Unknown'}
                        <div className="mt-1 text-xs font-normal text-text-muted sm:hidden">
                          {formatPhone(reminder.callback_number)}
                        </div>
                        <div className="mt-1 text-xs font-normal text-text-muted sm:hidden">
                          {reminder.source === 'ivr' ? 'IVR' : 'Admin'}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-text">
                        {formatDateTime(reminder.scheduled_at, reminder.users?.timezone)}
                        <div className="mt-1 text-xs text-text-muted sm:hidden">
                          Repeat: {formatRepeat(reminder)}
                        </div>
                        <div className="mt-1 text-xs text-text-muted sm:hidden">
                          Attempts: {reminder.delivery_attempts}
                        </div>
                        <div className="mt-1 text-xs text-text-muted sm:hidden">
                          Delivery: {reminder.delivery_method
                            ? reminder.delivery_method === 'human' ? 'Human' : 'Voicemail'
                            : '—'}
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-sm text-text sm:table-cell">
                        {formatPhone(reminder.callback_number)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={reminder.status as Parameters<typeof StatusBadge>[0]['status']} />
                      </TableCell>
                      <TableCell className="hidden text-sm text-text sm:table-cell">
                        {reminder.delivery_method
                          ? reminder.delivery_method === 'human' ? 'Human' : 'Voicemail'
                          : <span className="text-text-muted">—</span>
                        }
                      </TableCell>
                      <TableCell className="hidden text-sm text-text sm:table-cell">
                        {reminder.delivery_attempts}
                      </TableCell>
                      <TableCell className="hidden text-sm text-text sm:table-cell">
                        {reminder.source === 'ivr' ? 'IVR' : 'Admin'}
                      </TableCell>
                      <TableCell className="hidden text-text-muted text-sm sm:table-cell">{formatRepeat(reminder)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  )
}
