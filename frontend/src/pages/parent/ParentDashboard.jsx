import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../../api/admin';
import { Users, ClipboardList, CalendarDays, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge, { getUpdateBadgeVariant } from '../../components/ui/Badge';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { formatDistanceToNow } from 'date-fns';

/**
 * Parent Dashboard — overview of children, recent updates, and upcoming meetings.
 */
export default function ParentDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  });

  const stats = data?.stats;
  const children = data?.children || [];
  const recentUpdates = data?.recent_updates || [];

  const statCards = [
    { label: 'Children', value: stats?.total_children, icon: Users, color: 'bg-primary-600' },
    { label: 'Total Updates', value: stats?.total_updates, icon: ClipboardList, color: 'bg-accent-600' },
    { label: 'Pending Meetings', value: stats?.pending_meetings, icon: CalendarDays, color: 'bg-amber-600' },
    { label: 'Unread Messages', value: stats?.unread_messages, icon: MessageSquare, color: 'bg-rose-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Parent Dashboard</h1>
        <p className="text-surface-500 mt-1">Track your children's progress</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((c, index) => (
            <Card key={c.label} hover className={`animate-fade-up stagger-${index + 1}`}>
              <Card.Body className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${c.color} flex items-center justify-center flex-shrink-0`}>
                  <c.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">{c.label}</p>
                  <p className="text-2xl font-bold text-surface-900">{c.value ?? 0}</p>
                </div>
              </Card.Body>
            </Card>
          ))
        }
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Children */}
        <Card className="animate-fade-up stagger-3">
          <Card.Header>
            <h2 className="text-lg font-semibold">My Children</h2>
          </Card.Header>
          <Card.Body className="p-0">
            {children.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-surface-400">No children assigned</div>
            ) : (
              <div className="divide-y divide-surface-100">
                {children.map((c) => (
                  <Link key={c.id} to={`/parent/progress?student_id=${c.id}`} className="block px-6 py-4 hover:bg-surface-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-semibold">
                        {c.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">{c.name}</p>
                        <p className="text-xs text-surface-400">Grade {c.grade_level} • {c.class_section || 'N/A'}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Recent updates */}
        <Card className="animate-fade-up stagger-4">
          <Card.Header className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Updates</h2>
            <Link to="/parent/progress" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
          </Card.Header>
          <Card.Body className="p-0 max-h-80 overflow-y-auto">
            {recentUpdates.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-surface-400">No updates yet</div>
            ) : (
              <div className="divide-y divide-surface-100">
                {recentUpdates.map((u) => (
                  <div key={u.id} className="px-6 py-3 hover:bg-surface-50 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getUpdateBadgeVariant(u.type)}>{u.type}</Badge>
                      <span className="text-sm font-medium text-surface-900">{u.title}</span>
                      {u.grade_value && <Badge variant="primary">{u.grade_value}%</Badge>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-surface-400">
                      <span>By: {u.teacher?.name}</span>
                      <span>{u.student?.name}</span>
                      <span>{formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link to="/parent/progress"><Button><ClipboardList className="w-4 h-4" /> View Progress</Button></Link>
        <Link to="/messages"><Button variant="secondary"><MessageSquare className="w-4 h-4" /> Messages</Button></Link>
        <Link to="/parent/meetings"><Button variant="secondary"><CalendarDays className="w-4 h-4" /> Meetings</Button></Link>
      </div>
    </div>
  );
}
