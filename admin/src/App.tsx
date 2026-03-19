import { Routes, Route } from 'react-router-dom';
import { LayoutDashboard, Users, Shield } from 'lucide-react';

export function App() {
  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-gray-900 text-gray-300 p-4 space-y-1">
        <h1 className="text-lg font-bold text-white mb-6 px-2">lexenlogos Admin</h1>
        <NavItem icon={LayoutDashboard} label="Dashboard" href="/" />
        <NavItem icon={Users} label="Users" href="/users" />
        <NavItem icon={Shield} label="System" href="/system" />
      </aside>
      <main className="flex-1 p-8">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/system" element={<SystemPage />} />
        </Routes>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, href }: { icon: typeof LayoutDashboard; label: string; href: string }) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-gray-800 hover:text-white transition-colors"
    >
      <Icon size={16} />
      {label}
    </a>
  );
}

function DashboardPage() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Total Users" value="—" />
        <StatCard label="Documents Created" value="—" />
        <StatCard label="Active Today" value="—" />
      </div>
      <p className="text-sm text-gray-500 mt-8">
        Admin dashboard will be fully implemented in Phase 4.
        Connect to the API to see live data.
      </p>
    </div>
  );
}

function UsersPage() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">User Management</h2>
      <p className="text-gray-500">User search, ban/unban, and profile management will be available in Phase 4.</p>
    </div>
  );
}

function SystemPage() {
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">System</h2>
      <p className="text-gray-500">System health, feature flags, and job queue monitoring will be available in Phase 4.</p>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}
