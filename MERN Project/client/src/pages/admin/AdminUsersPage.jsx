import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/forms/Select';
import { Input } from '@/components/forms/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { useToast } from '@/contexts/ToastContext';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'student',
    studentId: '',
    employeeId: '',
    departmentId: '',
    sectionId: '',
  });

  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: structure } = useQuery({
    queryKey: ['academic-structure'],
    queryFn: async () => {
      const res = await api.get('/academics/structure');
      return res.data.data;
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', role, status, search, sort, page],
    queryFn: async () => {
      const res = await api.get('/admin/users', {
        params: { role, status, search, sort, page, limit: 12 },
      });
      return res.data.data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, nextStatus }) =>
      api.patch(`/admin/users/${id}/status`, { status: nextStatus }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success(res.data.message);
      setConfirmAction(null);
    },
    onError: (err) => {
      toast.error('Action blocked', err?.response?.data?.message || 'Unable to update user status.');
      setConfirmAction(null);
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post('/admin/users', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success(res.data.message);
      setCreateOpen(false);
      setNewUser({
        fullName: '',
        email: '',
        password: '',
        role: 'student',
        studentId: '',
        employeeId: '',
        departmentId: '',
        sectionId: '',
      });
    },
    onError: (err) =>
      toast.error('Creation failed', err?.response?.data?.message || 'Check user fields.'),
  });

  const users = data?.users || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const columns = [
    {
      key: 'fullName',
      label: 'User',
      render: (u) => (
        <div>
          <p className="font-medium text-ink-primary">
            {u.fullName}
            {u.isDemo && (
              <Badge variant="info" className="ml-2">
                Demo
              </Badge>
            )}
          </p>
          <p className="text-xs text-ink-muted">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (u) => (
        <Badge variant="neutral" className="capitalize">
          {u.role}
        </Badge>
      ),
    },
    {
      key: 'academic',
      label: 'ID / Section',
      render: (u) => (
        <span className="text-xs text-ink-secondary">
          {u.studentId || u.employeeId || '—'}
          {u.section?.name ? ` · ${u.section.name}` : ''}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (u) => (
        <Badge
          variant={
            u.status === 'active' ? 'success' : u.status === 'pending' ? 'warning' : 'error'
          }
          dot
          className="capitalize"
        >
          {u.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (u) => {
        const disabledForDemo = currentUser?.isDemo && !u.isDemo;
        return (
          <div className="inline-flex items-center justify-end gap-1.5">
            {u.status === 'pending' && (
              <Button
                size="sm"
                variant="primary"
                disabled={disabledForDemo}
                leftIcon={<UserCheck className="h-3.5 w-3.5" />}
                onClick={() =>
                  setConfirmAction({
                    id: u._id,
                    nextStatus: 'active',
                    title: `Approve ${u.fullName}?`,
                    description: 'This will grant faculty portal access immediately.',
                    variant: 'primary',
                  })
                }
              >
                Approve
              </Button>
            )}
            {u.status === 'active' && u._id !== currentUser?._id && (
              <Button
                size="sm"
                variant="outline"
                disabled={disabledForDemo}
                leftIcon={<UserX className="h-3.5 w-3.5" />}
                onClick={() =>
                  setConfirmAction({
                    id: u._id,
                    nextStatus: 'deactivated',
                    title: `Deactivate ${u.fullName}?`,
                    description: 'The user will no longer be able to sign in.',
                    variant: 'danger',
                  })
                }
              >
                Deactivate
              </Button>
            )}
            {u.status === 'deactivated' && (
              <Button
                size="sm"
                variant="secondary"
                disabled={disabledForDemo}
                onClick={() =>
                  setConfirmAction({
                    id: u._id,
                    nextStatus: 'active',
                    title: `Reactivate ${u.fullName}?`,
                    description: 'Restores active workspace access.',
                    variant: 'primary',
                  })
                }
              >
                Reactivate
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Faculty Approvals"
        subtitle="Manage student and faculty accounts, review pending approvals, and monitor access."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            Add user
          </Button>
        }
      />

      {currentUser?.isDemo && (
        <div className="flex items-start gap-3 rounded-card border border-status-info/30 bg-[var(--status-info-soft)] p-4 text-xs text-ink-primary">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-status-info" />
          <p>
            You are signed in as a <strong>Demonstration Administrator</strong>. You can create
            and manage demo records, while non-demo production user accounts remain protected.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search name, email, or ID..."
        />
        <Select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All roles' },
            { value: 'student', label: 'Students' },
            { value: 'faculty', label: 'Faculty' },
            { value: 'admin', label: 'Administrators' },
          ]}
        />
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'pending', label: 'Pending approval' },
            { value: 'active', label: 'Active' },
            { value: 'deactivated', label: 'Deactivated' },
          ]}
        />
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          options={[
            { value: 'newest', label: 'Newest first' },
            { value: 'name', label: 'Name (A–Z)' },
            { value: 'role', label: 'By role' },
          ]}
        />
      </div>

      <DataTable columns={columns} data={users} loading={isLoading} />
      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPageChange={setPage}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create CampusPlus user"
        description="Provision a student or faculty account."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              ...newUser,
              departmentId: newUser.departmentId || null,
              sectionId: newUser.sectionId || null,
            });
          }}
          className="space-y-4"
        >
          <Input
            label="Full name"
            value={newUser.fullName}
            onChange={(e) => setNewUser((p) => ({ ...p, fullName: e.target.value }))}
            required
          />
          <Input
            label="Email address"
            type="email"
            value={newUser.email}
            onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <Input
            label="Initial password"
            type="password"
            value={newUser.password}
            onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
            required
          />
          <Select
            label="Role"
            value={newUser.role}
            onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
            options={[
              { value: 'student', label: 'Student' },
              { value: 'faculty', label: 'Faculty' },
              ...(!currentUser?.isDemo ? [{ value: 'admin', label: 'Administrator' }] : []),
            ]}
          />
          <Select
            label="Department"
            placeholder="Select department"
            value={newUser.departmentId}
            onChange={(e) => setNewUser((p) => ({ ...p, departmentId: e.target.value }))}
            options={(structure?.departments || []).map((d) => ({ value: d._id, label: d.name }))}
          />
          {newUser.role === 'student' && (
            <Select
              label="Section"
              placeholder="Select section"
              value={newUser.sectionId}
              onChange={(e) => setNewUser((p) => ({ ...p, sectionId: e.target.value }))}
              options={(structure?.sections || []).map((s) => ({ value: s._id, label: s.name }))}
            />
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              Create account
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() =>
          statusMutation.mutate({
            id: confirmAction.id,
            nextStatus: confirmAction.nextStatus,
          })
        }
        loading={statusMutation.isPending}
        title={confirmAction?.title}
        description={confirmAction?.description}
        variant={confirmAction?.variant || 'primary'}
      />
    </div>
  );
}
