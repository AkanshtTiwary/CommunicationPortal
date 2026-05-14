import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, ClipboardList,
  MessageSquare, CalendarDays, Bell, Settings, LogOut,
  X, ChevronLeft,
} from 'lucide-react';
import useAuthStore from '../stores/authStore';

/**
 * Role-aware sidebar navigation.
 * Shows different navigation links based on user role.
 */

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/students', label: 'Students', icon: GraduationCap },
];

const teacherLinks = [
  { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/teacher/updates', label: 'Updates', icon: ClipboardList },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/teacher/meetings', label: 'Meetings', icon: CalendarDays },
];

const parentLinks = [
  { to: '/parent', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/parent/progress', label: 'Progress', icon: ClipboardList },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/parent/meetings', label: 'Meetings', icon: CalendarDays },
];

const linksByRole = { admin: adminLinks, teacher: teacherLinks, parent: parentLinks };

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuthStore();
  const links = linksByRole[user?.role] || [];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-64 bg-primary-900/95 backdrop-blur-xl text-white
          flex flex-col transition-transform duration-300 ease-in-out border-r border-primary-800/50
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-surface-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg">PT Portal</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded hover:bg-surface-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === `/${user?.role}`}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-200 hover-scale group
                ${isActive
                  ? 'bg-primary-600 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
                  : 'text-surface-300 hover:text-white hover:bg-surface-800'
                }
              `}
            >
              <link.icon className="w-5 h-5 flex-shrink-0 icon-hover-bounce" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* User info at bottom */}
        <div className="px-4 py-4 border-t border-surface-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-sm font-semibold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-surface-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
