import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUpdates, createUpdate, deleteUpdate } from '../../api/updates';
import { getDashboard } from '../../api/admin';
import { Plus, Trash2, Search, Filter, Paperclip } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge, { getUpdateBadgeVariant } from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

/**
 * Teacher Updates Page — post, view, and delete student progress updates.
 */
export default function TeacherUpdatesPage() {
  const qc = useQueryClient();
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['updates', { type: typeFilter, search, page }],
    queryFn: () => getUpdates({ type: typeFilter || undefined, search: search || undefined, page }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteUpdate,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['updates'] }); toast.success('Update deleted'); setDeleteTarget(null); },
  });

  const updates = data?.updates || [];
  const meta = data?.meta || {};

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Student Updates</h1>
          <p className="text-surface-500 mt-1">Post grades, assignments, and behavior notes</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4" /> Post Update</Button>
      </div>

      {/* Filters */}
      <Card>
        <Card.Body className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input placeholder="Search updates..." icon={Search} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            options={[{ value: '', label: 'All Types' }, { value: 'grade', label: 'Grades' }, { value: 'assignment', label: 'Assignments' }, { value: 'behavior', label: 'Behavior' }, { value: 'announcement', label: 'Announcements' }]} />
        </Card.Body>
      </Card>

      {/* Updates list */}
      <div className="space-y-4">
        {updates.map((u) => (
          <Card key={u.id} hover>
            <Card.Body>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={getUpdateBadgeVariant(u.type)}>{u.type}</Badge>
                    {u.grade_value && <Badge variant="primary">{u.grade_value}%</Badge>}
                    <span className="text-xs text-surface-400">{formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}</span>
                  </div>
                  <h3 className="font-semibold text-surface-900 mb-1">{u.title}</h3>
                  <p className="text-sm text-surface-600 line-clamp-2">{u.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-surface-400">
                    <span>Student: <span className="text-surface-600 font-medium">{u.student?.name}</span></span>
                    {u.attachment_url && (
                      <a href={u.attachment_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary-600 hover:text-primary-700">
                        <Paperclip className="w-3 h-3" /> Attachment
                      </a>
                    )}
                  </div>
                </div>
                <button onClick={() => setDeleteTarget(u)} className="p-1.5 rounded-lg hover:bg-danger-50 text-surface-400 hover:text-danger-600 cursor-pointer ml-4 flex-shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>

      {updates.length === 0 && !isLoading && <EmptyState title="No updates yet" description="Post your first student update." actionLabel="Post Update" onAction={() => setCreateOpen(true)} />}

      {meta.last_page > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <Button variant="secondary" size="sm" disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}

      <CreateUpdateModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={() => deleteMut.mutate(deleteTarget.id)} title="Delete Update" message="This will permanently remove this update." confirmLabel="Delete" loading={deleteMut.isPending} />
    </div>
  );
}

function CreateUpdateModal({ isOpen, onClose }) {
  const qc = useQueryClient();
  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm({ defaultValues: { type: 'grade', is_visible_to_parent: true } });
  const [file, setFile] = useState(null);
  const type = watch('type');

  const { data: dashData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
    enabled: isOpen,
  });
  const students = dashData?.students || [];

  const createMut = useMutation({
    mutationFn: createUpdate,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['updates'] }); toast.success('Update posted!'); reset(); setFile(null); onClose(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to post'),
  });

  const onSubmit = (data) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        fd.append(k, typeof v === 'boolean' ? (v ? 1 : 0) : v);
      }
    });
    if (file) fd.append('attachment', file);
    createMut.mutate(fd);
  };

  React.useEffect(() => { if (!isOpen) { reset(); setFile(null); } }, [isOpen, reset]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Post Student Update" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select label="Student" {...register('student_id', { required: 'Required' })} error={errors.student_id?.message}
          options={[{ value: '', label: 'Select a student...' }, ...students.map(s => ({ value: s.id, label: `${s.name} (Grade ${s.grade_level})` }))]} />
        <Select label="Update Type" {...register('type')}
          options={[{ value: 'grade', label: 'Grade' }, { value: 'assignment', label: 'Assignment' }, { value: 'behavior', label: 'Behavior' }, { value: 'announcement', label: 'Announcement' }]} />
        <Input label="Title" {...register('title', { required: 'Required' })} error={errors.title?.message} placeholder="e.g., Math Quiz Score" />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700">Description</label>
          <textarea {...register('description', { required: 'Required' })} rows={3} placeholder="Describe the update..."
            className="block w-full rounded-lg border border-surface-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none" />
          {errors.description && <p className="text-sm text-danger-600">{errors.description.message}</p>}
        </div>
        {type === 'grade' && <Input label="Grade Value (%)" type="number" step="0.01" min="0" max="100" {...register('grade_value')} placeholder="e.g., 85.5" />}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700">Attachment (optional)</label>
          <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])}
            className="block w-full text-sm text-surface-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 file:cursor-pointer" />
          <p className="text-xs text-surface-400">PDF, DOC, DOCX, JPG, PNG (max 5MB)</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="visible" {...register('is_visible_to_parent')} className="rounded" defaultChecked />
          <label htmlFor="visible" className="text-sm text-surface-700">Visible to parent</label>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={createMut.isPending}>Post Update</Button>
        </div>
      </form>
    </Modal>
  );
}
