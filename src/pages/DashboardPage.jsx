import { useEffect, useState } from 'react';
import api from '../api/client';
import { Users, Clock, DollarSign, TrendingUp, Building2, CheckCircle } from 'lucide-react';

function StatCard({ title, value, icon: Icon, color, sub }) {
  return (
    <div className="card p-6 flex items-start gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState({ totalEmployees: 0, pendingLeaveRequests: 0, totalMonthlyPayroll: 0 });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/summary'),
      api.get('/employees'),
    ]).then(([{ data: s }, { data: emps }]) => {
      setSummary(s);
      setRecentEmployees(emps.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here's your EMS overview.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Employees"
          value={summary.totalEmployees}
          icon={Users}
          color="bg-indigo-500"
          sub="Active staff members"
        />
        <StatCard
          title="Pending Leave Requests"
          value={summary.pendingLeaveRequests}
          icon={Clock}
          color="bg-amber-500"
          sub="Awaiting approval"
        />
        <StatCard
          title="Total Monthly Payroll"
          value={`$${Number(summary.totalMonthlyPayroll || 0).toLocaleString()}`}
          icon={DollarSign}
          color="bg-emerald-500"
          sub="Net pay this month"
        />
      </div>

      {/* Recent employees */}
      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Employees</h2>
          <a href="/employees" className="text-xs text-indigo-600 hover:underline">View all →</a>
        </div>
        {recentEmployees.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No employees yet. <a href="/employees" className="text-indigo-600 hover:underline">Add your first employee →</a>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentEmployees.map((emp) => (
              <div key={emp._id} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50 transition">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold uppercase shrink-0">
                  {emp.name?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{emp.name}</p>
                  <p className="text-xs text-slate-400 truncate">{emp.designation} · {emp.department?.name || 'No dept'}</p>
                </div>
                <span className="text-xs text-slate-500 shrink-0">${emp.baseSalary?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
