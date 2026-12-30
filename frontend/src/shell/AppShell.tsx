import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Search, FolderKanban, LayoutPanelLeft, Library, Mail, FileSearch, ShieldCheck, Bell, ChevronRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// A stand-in for the live portal's DashboardShell, ONLY so the module looks right while you build it.
// Do not put feature code here - this file is NOT copied into the portal (the portal has its own shell).
// Greyed-out links are real portal pages that are not part of this repo.

interface NavItem { to?: string; label: string; icon: LucideIcon }

const MAIN: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Tenders', icon: Search },
];

const WORKDESK: NavItem[] = [
  { label: 'Active Workspaces', icon: LayoutPanelLeft },
  { label: 'Library', icon: Library },
  { label: 'Mailbox', icon: Mail },
  { to: '/tenders/workdesk/doc-scrutiny', label: 'Doc Scrutiny', icon: FileSearch },
];

function Item({ item }: { item: NavItem }) {
  const Icon = item.icon;
  if (!item.to) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/35 cursor-not-allowed" title="Part of the live portal - not in this repo">
        <Icon size={16} /> {item.label}
      </div>
    );
  }
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive ? 'bg-sidebar-active text-white' : 'text-white/75 hover:bg-sidebar-hover hover:text-white'
        }`
      }
    >
      <Icon size={16} /> {item.label}
    </NavLink>
  );
}

export default function AppShell() {
  const { pathname } = useLocation();
  const crumbs = pathname.split('/').filter(Boolean).map((p) => p.replace(/-/g, ' '));

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-60 shrink-0 bg-sidebar text-white flex flex-col">
        <div className="h-16 flex items-center gap-2 px-5 border-b border-white/10">
          <img src="/favicon.png" alt="" className="h-7 w-7 rounded" />
          <span className="font-bold tracking-tight">PoAIgo</span>
          <span className="ml-auto text-[10px] uppercase tracking-wider bg-white/10 rounded px-1.5 py-0.5">dev</span>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {MAIN.map((i) => <Item key={i.label} item={i} />)}
          <div className="pt-4 pb-1 px-3 text-[11px] uppercase tracking-wider text-white/40 flex items-center gap-2">
            <FolderKanban size={12} /> Workdesk
          </div>
          {WORKDESK.map((i) => <Item key={i.label} item={i} />)}
        </nav>
        <div className="p-4 border-t border-white/10 text-xs text-white/50 flex items-center gap-2">
          <ShieldCheck size={14} /> Demo user · no login
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-2 text-sm text-gray-500">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-2 capitalize">
              {i > 0 && <ChevronRight size={14} className="text-gray-300" />}
              <span className={i === crumbs.length - 1 ? 'text-gray-900 font-semibold' : ''}>{c}</span>
            </span>
          ))}
          <Bell size={18} className="ml-auto text-gray-400" />
        </header>
        <main className="flex-1 p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
