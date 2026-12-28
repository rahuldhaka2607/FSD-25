import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/forms/Input';
import { Select } from '@/components/forms/Select';
import { CardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/contexts/ToastContext';

export default function AdminAcademicsPage() {
  const [tab, setTab] = useState('subjects');
  const toast = useToast();
  const queryClient = useQueryClient();

  const [deptForm, setDeptForm] = useState({ name: '', code: '', headName: '' });
  const [sectionForm, setSectionForm] = useState({
    name: '',
    code: '',
    department: '',
    semester: '',
    capacity: 60,
  });
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
    department: '',
    semester: '',
    credits: 4,
    type: 'Theory',
  });
  const [enrollForm, setEnrollForm] = useState({ sectionId: '', subjectId: '' });
  const [allocForm, setAllocForm] = useState({
    facultyId: '',
    subjectId: '',
    sectionId: '',
    semesterId: '',
    departmentId: '',
  });

  const { data: structure, isLoading } = useQuery({
    queryKey: ['academic-structure'],
    queryFn: async () => {
      const res = await api.get('/academics/structure');
      return res.data.data;
    },
  });

  const { data: facultyList } = useQuery({
    queryKey: ['admin-faculty-list'],
    queryFn: async () => {
      const res = await api.get('/admin/users', { params: { role: 'faculty', limit: 50 } });
      return res.data.data.users;
    },
  });

  const { data: facultyAllocations } = useQuery({
    queryKey: ['admin-faculty-allocations'],
    queryFn: async () => {
      const res = await api.get('/academics/faculty-assignments');
      return res.data.data.assignments;
    },
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['academic-structure'] });
    queryClient.invalidateQueries({ queryKey: ['admin-faculty-allocations'] });
    queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  };

  const deptMutation = useMutation({
    mutationFn: (payload) => api.post('/academics/departments', payload),
    onSuccess: () => {
      refreshAll();
      toast.success('Department created.');
      setDeptForm({ name: '', code: '', headName: '' });
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Unable to create department.'),
  });

  const sectionMutation = useMutation({
    mutationFn: (payload) => api.post('/academics/sections', payload),
    onSuccess: () => {
      refreshAll();
      toast.success('Section created.');
      setSectionForm({ name: '', code: '', department: '', semester: '', capacity: 60 });
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Unable to create section.'),
  });

  const subjectMutation = useMutation({
    mutationFn: (payload) => api.post('/academics/subjects', payload),
    onSuccess: () => {
      refreshAll();
      toast.success('Subject added.');
      setSubjectForm({ name: '', code: '', department: '', semester: '', credits: 4, type: 'Theory' });
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Unable to add subject.'),
  });

  const bulkEnrollMutation = useMutation({
    mutationFn: (payload) => api.post('/academics/enrollments/bulk-section', payload),
    onSuccess: (res) => toast.success(res.data.message),
    onError: (err) => toast.error(err?.response?.data?.message || 'Unable to process enrolments.'),
  });

  const allocMutation = useMutation({
    mutationFn: (payload) => api.post('/academics/faculty-assignments', payload),
    onSuccess: () => {
      refreshAll();
      toast.success('Faculty subject allocation saved.');
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Unable to allocate faculty.'),
  });

  const deleteAllocMutation = useMutation({
    mutationFn: (id) => api.delete(`/academics/faculty-assignments/${id}`),
    onSuccess: () => {
      refreshAll();
      toast.info('Allocation removed.');
    },
  });

  if (isLoading) return <CardSkeleton rows={6} />;

  const departments = structure?.departments || [];
  const semesters = structure?.semesters || [];
  const sections = structure?.sections || [];
  const subjects = structure?.subjects || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Structure & Enrolments"
        subtitle="Configure departments, sections, subjects, student enrolments, and faculty allocations."
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'subjects', label: 'Subjects' },
          { id: 'departments', label: 'Departments & Sections' },
          { id: 'allocations', label: 'Faculty Allocation' },
          { id: 'enrollments', label: 'Section Enrolments' },
        ].map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={tab === item.id ? 'primary' : 'outline'}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {tab === 'subjects' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4 h-fit">
            <CardHeader>
              <CardTitle>Add Subject</CardTitle>
              <CardDescription>Create a course subject under a semester</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  subjectMutation.mutate(subjectForm);
                }}
                className="space-y-3.5"
              >
                <Input
                  label="Subject name"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
                <Input
                  label="Subject code"
                  placeholder="e.g. BCS-506"
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm((p) => ({ ...p, code: e.target.value }))}
                  required
                />
                <Select
                  label="Department"
                  placeholder="Select department"
                  value={subjectForm.department}
                  onChange={(e) => setSubjectForm((p) => ({ ...p, department: e.target.value }))}
                  options={departments.map((d) => ({ value: d._id, label: d.name }))}
                  required
                />
                <Select
                  label="Semester"
                  placeholder="Select semester"
                  value={subjectForm.semester}
                  onChange={(e) => setSubjectForm((p) => ({ ...p, semester: e.target.value }))}
                  options={semesters.map((s) => ({ value: s._id, label: s.label }))}
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Credits"
                    type="number"
                    min={1}
                    max={8}
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm((p) => ({ ...p, credits: e.target.value }))}
                  />
                  <Select
                    label="Type"
                    value={subjectForm.type}
                    onChange={(e) => setSubjectForm((p) => ({ ...p, type: e.target.value }))}
                    options={[
                      { value: 'Theory', label: 'Theory' },
                      { value: 'Lab', label: 'Lab' },
                      { value: 'Elective', label: 'Elective' },
                    ]}
                  />
                </div>
                <Button type="submit" className="w-full" loading={subjectMutation.isPending} leftIcon={<Plus className="h-4 w-4" />}>
                  Add subject
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Active Subjects ({subjects.length})</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-4">
              {subjects.map((sub) => (
                <div
                  key={sub._id}
                  className="rounded-control border border-line-divider bg-surface-secondary/45 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading text-sm font-semibold text-ink-primary">{sub.name}</p>
                      <p className="text-xs text-ink-muted">
                        {sub.code} · {sub.semester?.label} · {sub.credits} credits
                      </p>
                    </div>
                    <Badge variant="neutral">{sub.type}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'departments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Departments ({departments.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  deptMutation.mutate(deptForm);
                }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end"
              >
                <Input
                  label="Department name"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
                <Input
                  label="Code"
                  placeholder="ECE"
                  value={deptForm.code}
                  onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
                  required
                />
                <Button type="submit" loading={deptMutation.isPending}>
                  Create
                </Button>
              </form>

              <div className="space-y-2 pt-2">
                {departments.map((d) => (
                  <div
                    key={d._id}
                    className="flex items-center justify-between rounded-control border border-line-divider p-3 text-sm"
                  >
                    <span className="font-medium text-ink-primary">{d.name}</span>
                    <Badge variant="primary">{d.code}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sections ({sections.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sectionMutation.mutate(sectionForm);
                }}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Section name"
                    placeholder="CSE-C"
                    value={sectionForm.name}
                    onChange={(e) => setSectionForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                  <Input
                    label="Section code"
                    placeholder="CSE-5C"
                    value={sectionForm.code}
                    onChange={(e) => setSectionForm((p) => ({ ...p, code: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label="Department"
                    placeholder="Select"
                    value={sectionForm.department}
                    onChange={(e) => setSectionForm((p) => ({ ...p, department: e.target.value }))}
                    options={departments.map((d) => ({ value: d._id, label: d.code }))}
                    required
                  />
                  <Select
                    label="Semester"
                    placeholder="Select"
                    value={sectionForm.semester}
                    onChange={(e) => setSectionForm((p) => ({ ...p, semester: e.target.value }))}
                    options={semesters.map((s) => ({ value: s._id, label: s.label }))}
                    required
                  />
                </div>
                <Button type="submit" loading={sectionMutation.isPending}>
                  Add section
                </Button>
              </form>

              <div className="space-y-2 pt-2">
                {sections.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between rounded-control border border-line-divider p-3 text-sm"
                  >
                    <span>
                      {s.name} ({s.semester?.label})
                    </span>
                    <Badge variant="neutral">{s.code}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'allocations' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4 h-fit">
            <CardHeader>
              <CardTitle>Allocate Faculty</CardTitle>
              <CardDescription>Assign a faculty member to teach a subject in a section</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const sec = sections.find((s) => s._id === allocForm.sectionId);
                  allocMutation.mutate({
                    facultyId: allocForm.facultyId,
                    subjectId: allocForm.subjectId,
                    sectionId: allocForm.sectionId,
                    semesterId: sec?.semester?._id || semesters[0]?._id,
                    departmentId: sec?.department?._id || departments[0]?._id,
                  });
                }}
                className="space-y-3.5"
              >
                <Select
                  label="Faculty member"
                  placeholder="Select faculty"
                  value={allocForm.facultyId}
                  onChange={(e) => setAllocForm((p) => ({ ...p, facultyId: e.target.value }))}
                  options={(facultyList || []).map((f) => ({ value: f._id, label: f.fullName }))}
                  required
                />
                <Select
                  label="Subject"
                  placeholder="Select subject"
                  value={allocForm.subjectId}
                  onChange={(e) => setAllocForm((p) => ({ ...p, subjectId: e.target.value }))}
                  options={subjects.map((s) => ({ value: s._id, label: `${s.code} · ${s.name}` }))}
                  required
                />
                <Select
                  label="Section"
                  placeholder="Select section"
                  value={allocForm.sectionId}
                  onChange={(e) => setAllocForm((p) => ({ ...p, sectionId: e.target.value }))}
                  options={sections.map((s) => ({ value: s._id, label: s.name }))}
                  required
                />
                <Button type="submit" className="w-full" loading={allocMutation.isPending}>
                  Assign faculty
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Current Faculty Allocations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-4">
              {(facultyAllocations || []).map((al) => (
                <div
                  key={al._id}
                  className="flex items-center justify-between gap-3 rounded-control border border-line-divider p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ink-primary">{al.faculty?.fullName}</p>
                    <p className="text-xs text-ink-muted">
                      {al.subject?.code} · {al.subject?.name} ({al.section?.name})
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Remove allocation"
                    onClick={() => deleteAllocMutation.mutate(al._id)}
                  >
                    <Trash2 className="h-4 w-4 text-status-error" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'enrollments' && (
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Bulk Section Enrolment</CardTitle>
            <CardDescription>
              Enroll all active students in a section into a subject for the current semester.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                bulkEnrollMutation.mutate(enrollForm);
              }}
              className="space-y-4"
            >
              <Select
                label="Section"
                placeholder="Select section"
                value={enrollForm.sectionId}
                onChange={(e) => setEnrollForm((p) => ({ ...p, sectionId: e.target.value }))}
                options={sections.map((s) => ({ value: s._id, label: s.name }))}
                required
              />
              <Select
                label="Subject"
                placeholder="Select subject"
                value={enrollForm.subjectId}
                onChange={(e) => setEnrollForm((p) => ({ ...p, subjectId: e.target.value }))}
                options={subjects.map((s) => ({ value: s._id, label: `${s.code} · ${s.name}` }))}
                required
              />
              <Button type="submit" loading={bulkEnrollMutation.isPending}>
                Enroll section students
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
