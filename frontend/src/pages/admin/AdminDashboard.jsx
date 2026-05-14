import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../../api/admin';
import { Users, GraduationCap, ClipboardList, MessageSquare, CalendarDays, TrendingUp } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge, { getUpdateBadgeVariant } from '../../components/ui/Badge';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { formatDistanceToNow } from 'date-fns';

/**
 * Admin Dashboard
 *
 * Overview stats and recent activity for system administrators.
 */
export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  });

  const stats = data?.stats;
  const recentUpdates = data?.recent_updates || [];

  const statCards = [
    { label: 'Teachers', value: stats?.total_teachers, icon: Users, color: 'bg-primary-600' },
    { label: 'Parents', value: stats?.total_parents, icon: Users, color: 'bg-accent-600' },
    { label: 'Students', value: stats?.total_students, icon: GraduationCap, color: 'bg-violet-600' },
    { label: 'Updates', value: stats?.total_updates, icon: ClipboardList, color: 'bg-amber-600' },
    { label: 'Messages', value: stats?.total_messages, icon: MessageSquare, color: 'bg-rose-600' },
    { label: 'Meetings', value: stats?.total_meetings, icon: CalendarDays, color: 'bg-cyan-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Admin Dashboard</h1>
        <p className="text-surface-500 mt-1">System overview and recent activity</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((card, index) => (
              <Card key={card.label} hover className={`animate-fade-up stagger-${(index % 6) + 1}`}>
                <Card.Body className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center flex-shrink-0`}>
                    <card.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-surface-500">{card.label}</p>
                    <p className="text-2xl font-bold text-surface-900">{card.value ?? 0}</p>
                  </div>
                </Card.Body>
              </Card>
            ))
        }
      </div>

      {/* Recent updates */}
      <Card className="animate-fade-up stagger-5">
        <Card.Header>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-surface-400" />
            <h2 className="text-lg font-semibold">Recent Updates</h2>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          {recentUpdates.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-surface-400">No recent updates</div>
          ) : (
            <div className="divide-y divide-surface-100">
              {recentUpdates.map((update) => (
                <div key={update.id} className="px-6 py-4 hover:bg-surface-50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={getUpdateBadgeVariant(update.type)}>
                        {update.type}
                      </Badge>
                      <span className="font-medium text-surface-900">{update.title}</span>
                    </div>
                    <span className="text-xs text-surface-400">
                      {formatDistanceToNow(new Date(update.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-surface-500 line-clamp-1">{update.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-surface-400">
                    <span>By: {update.teacher?.name}</span>
                    <span>Student: {update.student?.name}</span>
                    {update.grade_value && <Badge variant="primary">{update.grade_value}%</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
