import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/forms/Select';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/ToastContext';

export default function FacultyStudentsPage() {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const toast = useToast();

  const { data: allocations } = useQuery({
    queryKey: ['faculty-allocations'],
    queryFn: async () => {
      const res = await api.get('/academics/faculty-assignments');
      return res.data.data.assignments;
    },
  });

  const { data: reportData, isLoading } = useQuery({
    queryKey: ['faculty-performance-report', subjectFilter],
    queryFn: async () => {
      const res = await api.get('/attendance/reports', {
        params: subjectFilter ? { subjectId: subjectFilter } : {},
      });
      return res.data.data.report;
    },
  });

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const a of allocations || []) {
      if (a.subject) map.set(a.subject._id, `${a.subject.code} · ${a.subject.name}`);
    }
    return [
      { value: '', label: 'All assigned subjects' },
      ...Array.from(map.entries()).map(([value, label]) => ({ value, label })),
    ];
  }, [allocations]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (reportData || []).filter(
      (r) =>
        !q ||
        r.studentName.toLowerCase().includes(q) ||
        (r.studentId || '').toLowerCase().includes(q) ||
        r.subjectCode.toLowerCase().includes(q)
    );
  }, [reportData, search]);

  const handleExport = async () => {
    try {
      const res = await api.get('/attendance/reports', {
        params: { ...(subjectFilter ? { subjectId: subjectFilter } : {}), format: 'csv' },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'campusplus-faculty-student-report.csv';
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Report exported.');
    } catch {
      toast.error('Unable to export CSV report.');
    }
  };

  const columns = [
    {
      key: 'studentId',
      label: 'Student ID',
      render: (r) => <span className="font-mono text-xs">{r.studentId || '—'}</span>,
    },
    {
      key: 'studentName',
      label: 'Student',
      render: (r) => (
        <div>
          <p className="font-medium text-ink-primary">{r.studentName}</p>
          <p className="text-xs text-ink-muted">{r.email}</p>
        </div>
      ),
    },
    { key: 'sectionName', label: 'Section' },
    {
      key: 'subjectName',
      label: 'Subject',
      render: (r) => `${r.subjectCode} · ${r.subjectName}`,
    },
    {
      key: 'attended',
      label: 'Attended',
      render: (r) => `${r.attended} / ${r.conducted}`,
    },
    {
      key: 'percentage',
      label: 'Attendance %',
      render: (r) => (
        <Badge variant={r.percentage >= 75 ? 'success' : 'warning'}>{r.percentage}%</Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students & Performance"
        subtitle="Directory and attendance standing for students enrolled in your sections."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExport}
          >
            Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-xl">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search student name or ID..."
        />
        <Select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          options={subjectOptions}
        />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        loading={isLoading}
        keyField="studentMongoId"
        emptyTitle="No student records found"
        emptyDescription="Enrolled students for your assigned classes will appear here."
      />
    </div>
  );
}
