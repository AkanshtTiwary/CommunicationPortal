import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMeetings, createMeeting, completeMeeting, cancelMeeting } from '../../api/meetings';
import { getDashboard } from '../../api/admin';
import { getUsers } from '../../api/admin';
import { Plus, Calendar, Video, Phone, MapPin, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge, { getMeetingBadgeVariant } from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

/**
 * Teacher Meetings Page — schedule, manage, and complete meetings.
 */
export default function TeacherMeetingsPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['meetings', { status: statusFilter }],
    queryFn: () => getMeetings({ status: statusFilter || undefined }),
  });

  const completeMut = useMutation({
    mutationFn: (id) => completeMeeting(id, ''),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetings'] }); toast.success('Meeting completed'); },
  });
  const cancelMut = useMutation({
    mutationFn: cancelMeeting,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetings'] }); toast.success('Meeting cancelled'); setCancelTarget(null); },
  });

  const meetings = data?.meetings || [];
  const locationIcon = { in_person: MapPin, video_call: Video, phone: Phone };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Meetings</h1>
          <p className="text-surface-500 mt-1">Schedule and manage parent-teacher meetings</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4" /> Schedule Meeting</Button>
      </div>

      <Card>
        <Card.Body>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: '', label: 'All Statuses' }, { value: 'pending', label: 'Pending' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'completed', label: 'Completed' }, { value: 'cancelled', label: 'Cancelled' }]} />
        </Card.Body>
      </Card>

      <div className="space-y-4">
        {meetings.map((m) => {
          const LocIcon = locationIcon[m.location] || MapPin;
          return (
            <Card key={m.id} hover>
              <Card.Body>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={getMeetingBadgeVariant(m.status)}>{m.status}</Badge>
                      <span className="flex items-center gap-1 text-xs text-surface-400"><LocIcon className="w-3.5 h-3.5" />{m.location.replace('_', ' ')}</span>
                    </div>
                    <h3 className="font-semibold text-surface-900 mb-1">{m.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-surface-500 mt-2">
                      <span>Parent: <span className="font-medium text-surface-700">{m.parent?.name}</span></span>
                      <span>Student: <span className="font-medium text-surface-700">{m.student?.name}</span></span>
                    </div>
                    {m.confirmed_time && (
                      <p className="flex items-center gap-1 text-sm text-accent-700 mt-2 font-medium">
                        <Calendar className="w-4 h-4" /> {format(parseISO(m.confirmed_time), 'PPP p')}
                      </p>
                    )}
                    {!m.confirmed_time && m.proposed_times?.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-surface-400 mb-1">Proposed times:</p>
                        <div className="flex flex-wrap gap-2">
                          {m.proposed_times.map((t, i) => (
                            <span key={i} className="text-xs bg-surface-100 px-2 py-1 rounded">{format(parseISO(t), 'MMM d, h:mm a')}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {m.meeting_link && <a href={m.meeting_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline mt-2 inline-block">Join Meeting →</a>}
                    {m.notes && <p className="text-sm text-surface-500 mt-2 italic">Notes: {m.notes}</p>}
                  </div>
                  <div className="flex flex-col gap-2 ml-4 flex-shrink-0">
                    {m.status === 'confirmed' && (
                      <Button size="sm" variant="secondary" onClick={() => completeMut.mutate(m.id)} loading={completeMut.isPending}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                      </Button>
                    )}
                    {(m.status === 'pending' || m.status === 'confirmed') && (
                      <Button size="sm" variant="ghost" onClick={() => setCancelTarget(m)}>
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      {meetings.length === 0 && !isLoading && <EmptyState title="No meetings" description="Schedule your first meeting." actionLabel="Schedule" onAction={() => setCreateOpen(true)} />}

      <ScheduleMeetingModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      <ConfirmDialog isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={() => cancelMut.mutate(cancelTarget.id)} title="Cancel Meeting" message="Cancel this meeting?" confirmLabel="Cancel Meeting" loading={cancelMut.isPending} />
    </div>
  );
}

function ScheduleMeetingModal({ isOpen, onClose }) {
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { errors }, reset } = useForm({ defaultValues: { location: 'in_person', proposed_times: ['', '', ''] } });
  const [timeSlots, setTimeSlots] = useState(['', '', '']);

  const { data: dashData } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard, enabled: isOpen });
  const { data: parentData } = useQuery({ queryKey: ['users', { role: 'parent' }], queryFn: () => getUsers({ role: 'parent' }), enabled: isOpen });

  const students = dashData?.students || [];
  const parents = parentData?.users || [];

  const createMut = useMutation({
    mutationFn: createMeeting,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetings'] }); toast.success('Meeting scheduled!'); reset(); setTimeSlots(['', '', '']); onClose(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  const onSubmit = (data) => {
    const validTimes = timeSlots.filter(t => t);
    if (validTimes.length === 0) { toast.error('Add at least one time slot'); return; }
    createMut.mutate({ ...data, proposed_times: validTimes.map(t => new Date(t).toISOString()) });
  };

  React.useEffect(() => { if (!isOpen) { reset(); setTimeSlots(['', '', '']); } }, [isOpen, reset]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule Meeting" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select label="Parent" {...register('parent_id', { required: 'Required' })} error={errors.parent_id?.message}
          options={[{ value: '', label: 'Select parent...' }, ...parents.map(p => ({ value: p.id, label: p.name }))]} />
        <Select label="Student" {...register('student_id', { required: 'Required' })} error={errors.student_id?.message}
          options={[{ value: '', label: 'Select student...' }, ...students.map(s => ({ value: s.id, label: `${s.name} (Grade ${s.grade_level})` }))]} />
        <Input label="Title" {...register('title', { required: 'Required' })} error={errors.title?.message} placeholder="e.g., Progress Review" />
        <Select label="Location" {...register('location')}
          options={[{ value: 'in_person', label: 'In Person' }, { value: 'video_call', label: 'Video Call' }, { value: 'phone', label: 'Phone' }]} />
        <Input label="Meeting Link (optional)" {...register('meeting_link')} placeholder="https://meet.google.com/..." />

        <div className="space-y-2">
          <label className="block text-sm font-medium text-surface-700">Proposed Time Slots</label>
          {timeSlots.map((t, i) => (
            <Input key={i} type="datetime-local" value={t} onChange={(e) => {
              const updated = [...timeSlots]; updated[i] = e.target.value; setTimeSlots(updated);
            }} />
          ))}
          {timeSlots.length < 5 && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setTimeSlots([...timeSlots, ''])}>+ Add time slot</Button>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={createMut.isPending}>Schedule Meeting</Button>
        </div>
      </form>
    </Modal>
  );
}
