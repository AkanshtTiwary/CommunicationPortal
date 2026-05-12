import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMeetings, confirmMeeting, cancelMeeting } from '../../api/meetings';
import { Calendar, Video, Phone, MapPin, CheckCircle2, XCircle, Clock } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Badge, { getMeetingBadgeVariant } from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

/**
 * Parent Meetings Page — view pending invitations, accept/decline, and see confirmed meetings.
 */
export default function ParentMeetingsPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['meetings', { status: statusFilter }],
    queryFn: () => getMeetings({ status: statusFilter || undefined }),
  });

  const confirmMut = useMutation({
    mutationFn: ({ id, time }) => confirmMeeting(id, time),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetings'] }); toast.success('Meeting confirmed!'); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });
  const cancelMut = useMutation({
    mutationFn: cancelMeeting,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['meetings'] }); toast.success('Meeting declined'); setCancelTarget(null); },
  });

  const meetings = data?.meetings || [];
  const pending = meetings.filter(m => m.status === 'pending');
  const others = meetings.filter(m => m.status !== 'pending');
  const locationIcon = { in_person: MapPin, video_call: Video, phone: Phone };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Meetings</h1>
        <p className="text-surface-500 mt-1">View and respond to meeting invitations</p>
      </div>

      {/* Pending invitations */}
      {pending.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-surface-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-600" /> Pending Invitations ({pending.length})
          </h2>
          {pending.map((m) => {
            const LocIcon = locationIcon[m.location] || MapPin;
            return (
              <Card key={m.id} className="border-amber-200 bg-amber-50/30">
                <Card.Body>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="warning">Pending</Badge>
                    <span className="flex items-center gap-1 text-xs text-surface-400"><LocIcon className="w-3.5 h-3.5" />{m.location.replace('_', ' ')}</span>
                  </div>
                  <h3 className="font-semibold text-surface-900 mb-1">{m.title}</h3>
                  <p className="text-sm text-surface-500 mb-3">
                    Teacher: <span className="font-medium text-surface-700">{m.teacher?.name}</span> • Student: <span className="font-medium text-surface-700">{m.student?.name}</span>
                  </p>

                  <p className="text-sm font-medium text-surface-700 mb-2">Select a time:</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {m.proposed_times?.map((t, i) => (
                      <button key={i} onClick={() => confirmMut.mutate({ id: m.id, time: t })}
                        className="px-4 py-2 bg-white border border-surface-300 rounded-lg text-sm hover:bg-primary-50 hover:border-primary-400 transition-colors cursor-pointer">
                        {format(parseISO(t), 'MMM d, yyyy h:mm a')}
                      </button>
                    ))}
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setCancelTarget(m)}>
                    <XCircle className="w-3.5 h-3.5" /> Decline
                  </Button>
                </Card.Body>
              </Card>
            );
          })}
        </div>
      )}

      {/* Filter */}
      <Card>
        <Card.Body>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: '', label: 'All Meetings' }, { value: 'pending', label: 'Pending' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'completed', label: 'Completed' }, { value: 'cancelled', label: 'Cancelled' }]} />
        </Card.Body>
      </Card>

      {/* Other meetings */}
      <div className="space-y-4">
        {(statusFilter ? meetings : others).map((m) => {
          const LocIcon = locationIcon[m.location] || MapPin;
          return (
            <Card key={m.id} hover>
              <Card.Body>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={getMeetingBadgeVariant(m.status)}>{m.status}</Badge>
                  <span className="flex items-center gap-1 text-xs text-surface-400"><LocIcon className="w-3.5 h-3.5" />{m.location.replace('_', ' ')}</span>
                </div>
                <h3 className="font-semibold text-surface-900 mb-1">{m.title}</h3>
                <p className="text-sm text-surface-500">
                  Teacher: <span className="font-medium text-surface-700">{m.teacher?.name}</span> • Student: <span className="font-medium text-surface-700">{m.student?.name}</span>
                </p>
                {m.confirmed_time && (
                  <p className="flex items-center gap-1 text-sm text-accent-700 mt-2 font-medium">
                    <Calendar className="w-4 h-4" /> {format(parseISO(m.confirmed_time), 'PPP p')}
                  </p>
                )}
                {m.meeting_link && <a href={m.meeting_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline mt-2 inline-block">Join Meeting →</a>}
                {m.notes && <p className="text-sm text-surface-500 mt-2 italic">Notes: {m.notes}</p>}
              </Card.Body>
            </Card>
          );
        })}
      </div>

      {meetings.length === 0 && !isLoading && <EmptyState title="No meetings" description="Meeting invitations will appear here." />}

      <ConfirmDialog isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={() => cancelMut.mutate(cancelTarget.id)}
        title="Decline Meeting" message="Decline this meeting invitation?" confirmLabel="Decline" loading={cancelMut.isPending} />
    </div>
  );
}
