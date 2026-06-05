// Users list — sortable, searchable table of all user accounts
import { useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUsers } from '@/hooks/useUsers'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatPhone } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function UsersPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { data: users, isLoading, error } = useUsers()

  const filtered = users?.filter(u => {
    const q = search.toLowerCase()
    return (
      u.name.toLowerCase().includes(q) ||
      u.primary_phone.includes(q) ||
      (u.secondary_phone?.includes(q) ?? false)
    )
  }) ?? []

  const handleRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, userId: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    navigate(`/users/${userId}`)
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text mb-1">Users</h1>
          <p className="text-text-muted text-sm">Manage user accounts.</p>
        </div>
        <Button
          className="w-full bg-primary text-primary-foreground sm:w-auto"
          onClick={() => navigate('/users/new')}
        >
          Add User
        </Button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <Input
          placeholder="Search by name or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full max-w-sm"
        />
      </div>

      {/* Error */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden sm:table-cell">Primary Phone</TableHead>
              <TableHead className="hidden sm:table-cell">Secondary Phone</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-text-muted text-sm py-12">
                  Loading users...
                </TableCell>
              </TableRow>
            )}
            {!isLoading && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-text-muted text-sm py-12">
                  No users found.
                </TableCell>
              </TableRow>
            )}
            {filtered.map(user => (
              <TableRow
                key={user.id}
                className="cursor-pointer hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                tabIndex={0}
                onClick={() => navigate(`/users/${user.id}`)}
                onKeyDown={(event) => handleRowKeyDown(event, user.id)}
              >
                <TableCell>
                  <div className="font-medium text-text">{user.name}</div>
                  <div className="mt-1 text-xs text-text-muted sm:hidden">
                    {formatPhone(user.primary_phone)}
                  </div>
                  <div className="mt-1 text-xs text-text-muted sm:hidden">
                    {user.secondary_phone ? formatPhone(user.secondary_phone) : 'No secondary phone'}
                  </div>
                  {user.notes && (
                    <div className="text-xs text-text-muted">{user.notes}</div>
                  )}
                </TableCell>
                <TableCell className="hidden sm:table-cell">{formatPhone(user.primary_phone)}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  {user.secondary_phone ? formatPhone(user.secondary_phone) : '—'}
                </TableCell>
                <TableCell>
                  <StatusBadge status={user.status as Parameters<typeof StatusBadge>[0]['status']} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      </div>
    </div>
  )
}
