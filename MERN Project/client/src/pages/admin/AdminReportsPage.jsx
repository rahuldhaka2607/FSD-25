import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/ToastContext';

export default function AdminReportsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const toast = useToast();

  const { data: logsData, isLoading: logsLoading } = useQuery({
    queryKey: ['admin-logs', search, page],
    queryFn: async () => {
      const res = await api.get('/admin/activity-logs', {
        params: { search, page, limit: 15 },
      });
      return res.data.data;
    },
  });

  const { data: attendanceReport, isLoading: reportLoading } = useQuery({
    queryKey: ['admin-attendance-report'],
    queryFn: async () => {
      const res = await api.get('/attendance/reports');
      return res.data.data.report;
    },
  });

  const exportAttendanceCsv = async () => {
    try {
      const res = await api.get('/attendance/reports', {
        params: { format: 'csv' },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'campusplus-institution-attendance.csv';
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Attendance CSV exported.');
    } catch {
      toast.error('Unable to export CSV report.');
    }
  };

  const logColumns = [
    {
      key: 'createdAt',
      label: 'Time',
      render: (r) => (
        <span className="text-xs text-ink-muted whitespace-nowrap">
          {new Date(r.createdAt).toLocaleString('en-IN', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </span>
      ),
    },
    {
      key: 'actorName',
      label: 'Actor',
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-ink-primary">{r.actorName}</span>
          <Badge variant="neutral" className="capitalize">
            {r.actorRole}
          </Badge>
        </div>
      ),
    },
    { key: 'action', label: 'Action', render: (r) => <Badge variant="info">{r.action}</Badge> },
    { key: 'summary', label: 'Details' },
  ];

  const reportColumns = [
    { key: 'studentId', label: 'Student ID' },
    { key: 'studentName', label: 'Student' },
    { key: 'sectionName', label: 'Section' },
    { key: 'subjectCode', label: 'Subject' },
    { key: 'attended', label: 'Attended', render: (r) => `${r.attended}/${r.conducted}` },
    {
      key: 'percentage',
      label: 'Percentage',
      render: (r) => (
        <Badge variant={r.percentage >= 75 ? 'success' : 'warning'}>{r.percentage}%</Badge>
      ),
    },
  ];

  const pagination = logsData?.pagination || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reports & Activity Logs"
        subtitle="Audit system activity and export campus-wide attendance datasets."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={exportAttendanceCsv}
          >
            Export Attendance CSV
          </Button>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-heading text-lg font-semibold text-ink-primary">
            System Activity Logs
          </h2>
          <div className="w-full sm:w-72">
            <SearchBar
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search activity logs..."
            />
          </div>
        </div>

        <DataTable columns={logColumns} data={logsData?.logs || []} loading={logsLoading} />
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={setPage}
        />
      </div>

      <div className="space-y-4">
        <h2 className="font-heading text-lg font-semibold text-ink-primary">
          Attendance Summary Preview
        </h2>
        <DataTable
          columns={reportColumns}
          data={(attendanceReport || []).slice(0, 20)}
          loading={reportLoading}
          keyField="studentMongoId"
        />
      </div>
    </div>
  );
}
