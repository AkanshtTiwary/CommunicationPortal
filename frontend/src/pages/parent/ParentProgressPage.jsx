import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getUpdates } from '../../api/updates';
import { getDashboard } from '../../api/admin';
import { Search, Filter, Paperclip, SlidersHorizontal } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Badge, { getUpdateBadgeVariant } from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { formatDistanceToNow, format } from 'date-fns';

/**
 * Parent Progress Page — view child's updates with comprehensive filters.
 */
export default function ParentProgressPage() {
  const [searchParams] = useSearchParams();
  const preSelectedStudent = searchParams.get('student_id') || '';

  const [filters, setFilters] = useState({
    type: '',
    student_id: preSelectedStudent,
    date_from: '',
    date_to: '',
    grade_value_min: '',
    grade_value_max: '',
    search: '',
  });
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const { data: dashData } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard });
  const children = dashData?.children || [];

  const queryParams = Object.fromEntries(Object.entries({ ...filters, page }).filter(([, v]) => v !== '' && v !== undefined));
  const { data, isLoading } = useQuery({
    queryKey: ['updates', queryParams],
    queryFn: () => getUpdates(queryParams),
  });

  const updates = data?.updates || [];
  const meta = data?.meta || {};

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Progress & Updates</h1>
        <p className="text-surface-500 mt-1">Track your children's academic progress</p>
      </div>

      {/* Child selector + search */}
      <Card>
        <Card.Body className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {children.length > 1 && (
              <Select value={filters.student_id} onChange={(e) => updateFilter('student_id', e.target.value)}
                options={[{ value: '', label: 'All Children' }, ...children.map(c => ({ value: c.id, label: c.name }))]} />
            )}
            <div className="flex-1">
              <Input placeholder="Search updates..." icon={Search} value={filters.search} onChange={(e) => updateFilter('search', e.target.value)} />
            </div>
            <Select value={filters.type} onChange={(e) => updateFilter('type', e.target.value)}
              options={[{ value: '', label: 'All Types' }, { value: 'grade', label: 'Grades' }, { value: 'assignment', label: 'Assignments' }, { value: 'behavior', label: 'Behavior' }, { value: 'announcement', label: 'Announcements' }]} />
            <Button variant="secondary" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </Button>
          </div>

          {/* Advanced filters */}
          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-surface-200 animate-fade-in">
              <Input label="Date From" type="date" value={filters.date_from} onChange={(e) => updateFilter('date_from', e.target.value)} />
              <Input label="Date To" type="date" value={filters.date_to} onChange={(e) => updateFilter('date_to', e.target.value)} />
              <Input label="Min Grade" type="number" min="0" max="100" value={filters.grade_value_min} onChange={(e) => updateFilter('grade_value_min', e.target.value)} placeholder="0" />
              <Input label="Max Grade" type="number" min="0" max="100" value={filters.grade_value_max} onChange={(e) => updateFilter('grade_value_max', e.target.value)} placeholder="100" />
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Grade summary cards */}
      {updates.length > 0 && (
        <GradeSummary updates={updates} />
      )}

      {/* Updates feed */}
      <div className="space-y-4">
        {updates.map((u) => (
          <Card key={u.id} hover>
            <Card.Body>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  { grade: 'bg-primary-100 text-primary-600', assignment: 'bg-blue-100 text-blue-600', behavior: 'bg-amber-100 text-amber-600', announcement: 'bg-surface-100 text-surface-600' }[u.type]
                }`}>
                  <span className="text-lg font-bold">{u.type?.charAt(0)?.toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge variant={getUpdateBadgeVariant(u.type)}>{u.type}</Badge>
                    {u.grade_value && <Badge variant="primary">{u.grade_value}%</Badge>}
                    <span className="text-xs text-surface-400">{formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}</span>
                  </div>
                  <h3 className="font-semibold text-surface-900 mb-1">{u.title}</h3>
                  <p className="text-sm text-surface-600">{u.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-surface-400 flex-wrap">
                    <span>Teacher: <span className="font-medium text-surface-600">{u.teacher?.name}</span></span>
                    <span>Student: <span className="font-medium text-surface-600">{u.student?.name}</span></span>
                    <span>{format(new Date(u.created_at), 'MMM d, yyyy')}</span>
                    {u.attachment_url && (
                      <a href={u.attachment_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary-600 hover:text-primary-700">
                        <Paperclip className="w-3 h-3" /> Download
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>

      {updates.length === 0 && !isLoading && <EmptyState title="No updates found" description="Updates from your child's teachers will appear here." />}

      {meta.last_page > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <Button variant="secondary" size="sm" disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}

/** Grade summary cards showing avg, highest, lowest grades */
function GradeSummary({ updates }) {
  const gradeUpdates = updates.filter(u => u.type === 'grade' && u.grade_value);
  if (gradeUpdates.length === 0) return null;

  const grades = gradeUpdates.map(u => parseFloat(u.grade_value));
  const avg = (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1);
  const highest = Math.max(...grades).toFixed(1);
  const lowest = Math.min(...grades).toFixed(1);

  return (
    <div className="grid grid-cols-3 gap-4">
      {[
        { label: 'Average Grade', value: `${avg}%`, color: 'text-primary-600' },
        { label: 'Highest', value: `${highest}%`, color: 'text-accent-600' },
        { label: 'Lowest', value: `${lowest}%`, color: 'text-amber-600' },
      ].map((s) => (
        <Card key={s.label}>
          <Card.Body className="text-center">
            <p className="text-xs text-surface-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </Card.Body>
        </Card>
      ))}
    </div>
  );
}
