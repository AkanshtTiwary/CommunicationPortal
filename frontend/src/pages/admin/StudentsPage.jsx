import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStudents, createStudent, getUsers, assignParent, assignTeacher } from '../../api/admin';
import { Plus, Search, UserPlus, BookOpen } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

/**
 * Admin Students Management Page
 * CRUD for students + assign parent/teacher modals.
 */
export default function StudentsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null); // { student, type: 'parent'|'teacher' }

  const { data, isLoading } = useQuery({
    queryKey: ['students', { search, page }],
    queryFn: () => getStudents({ search, page }),
  });

  const createMut = useMutation({
    mutationFn: createStudent,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); toast.success('Student created'); setCreateOpen(false); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  const students = data?.students || [];
  const meta = data?.meta || {};

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Student Management</h1>
          <p className="text-surface-500 mt-1">Manage students and their assignments</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4" /> Add Student</Button>
      </div>

      {/* Search */}
      <Card>
        <Card.Body>
          <Input placeholder="Search students..." icon={Search} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </Card.Body>
      </Card>

      {/* Students grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((s) => (
          <Card key={s.id} hover>
            <Card.Body>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-semibold">
                  {s.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-surface-900">{s.name}</h3>
                  <p className="text-xs text-surface-500">Grade {s.grade_level} • {s.class_section || 'N/A'}</p>
                </div>
              </div>
              {s.dob && <p className="text-xs text-surface-400 mb-3">DOB: {s.dob}</p>}

              {/* Parents */}
              <div className="mb-2">
                <p className="text-xs font-medium text-surface-500 mb-1">Parents:</p>
                {s.parents?.length > 0 ? (
                  <div className="flex flex-wrap gap-1">{s.parents.map(p => <Badge key={p.id} variant="success">{p.name}</Badge>)}</div>
                ) : <span className="text-xs text-surface-400">None assigned</span>}
              </div>

              {/* Teachers */}
              <div className="mb-3">
                <p className="text-xs font-medium text-surface-500 mb-1">Teachers:</p>
                {s.teachers?.length > 0 ? (
                  <div className="flex flex-wrap gap-1">{s.teachers.map(t => <Badge key={`${t.id}-${t.subject}`} variant="primary">{t.name}</Badge>)}</div>
                ) : <span className="text-xs text-surface-400">None assigned</span>}
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setAssignTarget({ student: s, type: 'parent' })}>
                  <UserPlus className="w-3.5 h-3.5" /> Parent
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setAssignTarget({ student: s, type: 'teacher' })}>
                  <BookOpen className="w-3.5 h-3.5" /> Teacher
                </Button>
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>

      {students.length === 0 && !isLoading && <EmptyState title="No students found" actionLabel="Add Student" onAction={() => setCreateOpen(true)} />}

      {/* Pagination */}
      {meta.last_page > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <Button variant="secondary" size="sm" disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}

      {/* Create Student Modal */}
      <CreateStudentModal isOpen={createOpen} onClose={() => setCreateOpen(false)} onSubmit={(d) => createMut.mutate(d)} loading={createMut.isPending} />

      {/* Assign Modal */}
      {assignTarget && (
        <AssignModal
          isOpen={!!assignTarget}
          onClose={() => setAssignTarget(null)}
          student={assignTarget.student}
          type={assignTarget.type}
        />
      )}
    </div>
  );
}

function CreateStudentModal({ isOpen, onClose, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  React.useEffect(() => { if (!isOpen) reset(); }, [isOpen, reset]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Student">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full Name" {...register('name', { required: 'Required' })} error={errors.name?.message} />
        <Input label="Date of Birth" type="date" {...register('dob')} />
        <Input label="Grade Level" {...register('grade_level', { required: 'Required' })} error={errors.grade_level?.message} placeholder="e.g., 5" />
        <Input label="Class Section" {...register('class_section')} placeholder="e.g., Section A" />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create Student</Button>
        </div>
      </form>
    </Modal>
  );
}

function AssignModal({ isOpen, onClose, student, type }) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset } = useForm();

  const { data: usersData } = useQuery({
    queryKey: ['users', { role: type }],
    queryFn: () => getUsers({ role: type, per_page: 100 }),
    enabled: isOpen,
  });

  const assignMut = useMutation({
    mutationFn: (payload) => type === 'parent'
      ? assignParent(student.id, payload)
      : assignTeacher(student.id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['students'] }); toast.success(`${type} assigned`); onClose(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  React.useEffect(() => { if (!isOpen) reset(); }, [isOpen, reset]);

  const users = usersData?.users || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Assign ${type === 'parent' ? 'Parent' : 'Teacher'} to ${student.name}`}>
      <form onSubmit={handleSubmit((d) => assignMut.mutate(d))} className="space-y-4">
        <Select
          label={type === 'parent' ? 'Select Parent' : 'Select Teacher'}
          {...register(type === 'parent' ? 'parent_id' : 'teacher_id', { required: true })}
          options={[{ value: '', label: `Choose a ${type}...` }, ...users.map(u => ({ value: u.id, label: `${u.name} (${u.email})` }))]}
        />
        {type === 'parent' ? (
          <Select label="Relationship" {...register('relationship', { required: true })}
            options={[{ value: 'mother', label: 'Mother' }, { value: 'father', label: 'Father' }, { value: 'guardian', label: 'Guardian' }]} />
        ) : (
          <Input label="Subject" {...register('subject', { required: 'Required' })} placeholder="e.g., Mathematics" />
        )}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={assignMut.isPending}>Assign</Button>
        </div>
      </form>
    </Modal>
  );
}
