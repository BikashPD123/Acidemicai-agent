import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Upload,
  CalendarDays,
  BookOpen,
  GraduationCap,
  BarChart3,
  Settings,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chat', icon: MessageSquare, label: 'AI Chat' },
  { to: '/upload', icon: Upload, label: 'Upload Notes' },
  { to: '/planner', icon: CalendarDays, label: 'Study Planner' },
  { to: '/subjects', icon: BookOpen, label: 'Subjects' },
  { to: '/exam', icon: GraduationCap, label: 'Exam Prep' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-lumina-surface-container lg:hidden"
        id="sidebar-mobile-toggle"
      >
        <Menu size={20} className="text-lumina-on-surface" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen z-50
          flex flex-col
          bg-lumina-surface-container-lowest
          border-r border-white/[0.06]
          transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
          ${collapsed ? 'w-[72px]' : 'w-[260px]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        id="app-sidebar"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-white/[0.06]">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-lumina-primary-container to-lumina-secondary-container flex items-center justify-center flex-shrink-0">
            <Sparkles size={20} className="text-lumina-background" />
          </div>
          {!collapsed && (
            <span className="font-geist text-headline-sm text-lumina-on-surface whitespace-nowrap">
              Academic AI
            </span>
          )}
          {/* Close on mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto lg:hidden text-lumina-on-surface-variant"
          >
            <X size={20} />
          </button>
          {/* Collapse toggle on desktop */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto hidden lg:block text-lumina-on-surface-variant hover:text-lumina-on-surface transition-colors"
            id="sidebar-collapse-toggle"
          >
            <Menu size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-hide">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
              }
              id={`nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className={`px-3 py-4 border-t border-white/[0.06] ${collapsed ? 'items-center' : ''}`}>
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : 'px-2'}`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-lumina-secondary-container to-lumina-primary-container flex items-center justify-center flex-shrink-0">
              <span className="text-label-sm font-geist text-lumina-primary">AJ</span>
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-body-sm font-medium text-lumina-on-surface truncate">Alex Johnson</p>
                <p className="text-label-sm text-lumina-on-surface-variant truncate">Student</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
