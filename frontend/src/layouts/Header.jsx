import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, LogOut, User, ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import useAuthStore from '../stores/authStore';
import useNotificationStore from '../stores/notificationStore';
import { logout as logoutApi } from '../api/auth';
import { getNotifications, markAllNotificationsRead } from '../api/notifications';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

/**
 * Header component with notification bell and user dropdown.
 */
export default function Header({ onMenuClick }) {
  const { user, clearAuth } = useAuthStore();
  const { unreadCount, setUnreadCount, setNotifications, clearUnread } = useNotificationStore();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  // Fetch notifications
  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
    refetchInterval: 30000, // Poll every 30s
  });

  useEffect(() => {
    if (notifData) {
      setUnreadCount(notifData.unread_count);
      setNotifications(notifData.notifications || []);
    }
  }, [notifData]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (e) { /* ignore */ }
    clearAuth();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      clearUnread();
      toast.success('All notifications marked as read');
    } catch (e) {
      toast.error('Failed to mark notifications as read');
    }
  };

  const notifications = notifData?.notifications || [];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-surface-200">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3">
        {/* Left: Menu button (mobile) */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-surface-600 hover:bg-surface-100 cursor-pointer"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Right side */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg text-surface-600 hover:bg-surface-100 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-danger-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notification dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-dropdown border border-surface-200 animate-fade-in overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-surface-100">
                  <h3 className="font-semibold text-surface-900">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-surface-400">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-b border-surface-50 hover:bg-surface-50 transition-colors ${
                          !n.is_read ? 'bg-primary-50/50' : ''
                        }`}
                      >
                        <p className="text-sm font-medium text-surface-900">{n.title}</p>
                        <p className="text-xs text-surface-500 mt-0.5 line-clamp-2">{n.body}</p>
                        <p className="text-xs text-surface-400 mt-1">
                          {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="relative" ref={userRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 pr-3 rounded-lg hover:bg-surface-100 transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-semibold">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <span className="text-sm font-medium text-surface-700 hidden sm:block">{user?.name}</span>
              <ChevronDown className="w-4 h-4 text-surface-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-dropdown border border-surface-200 py-1 animate-fade-in">
                <div className="px-4 py-2 border-b border-surface-100">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-surface-400 capitalize">{user?.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
