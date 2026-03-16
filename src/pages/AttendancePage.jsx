import { useEffect, useState } from 'react';
import api from '../api/client';
import { ClipboardList, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

function StatusBadge({ status }) {
  if (status === 'Present') return <span className="badge badge-green"><CheckCircle size={11} className="mr-1"/>Present</span>;
  if (status === 'Absent')  return <span className="badge badge-red"><XCircle size={11} className="mr-1"/>Absent</span>;
  return <span className="badge badge-yellow"><AlertCircle size={11} className="mr-1"/>Late</span>;
}

export default function AttendancePage() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ employee: '', date: '', status: 'Present' });
  const [filterDate, setFilterDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const load = async (d = '') => {
    const [e, r] = await Promise.all([
      api.get('/employees'),
      api.get('/attendance', { params: d ? { date: d } : {} }),
    ]);
    setEmployees(e.data);
    setRecords(r.data);
    setLoading(false);
  };

  useEffect(() => {
    setFilterDate(todayStr);
    load(todayStr);
  }, []);

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError(''); setSuccess('');
    try {
      await api.post('/attendance', form);
      setSuccess('Attendance marked successfully!');
      setForm(p => ({ ...p, employee: '' }));
      load(filterDate);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const applyFilter = () => load(filterDate);
  const clearFilter = () => { setFilterDate(''); load(''); };

  const presentCount = records.filter(r => r.status === 'Present').length;
  const absentCount  = records.filter(r => r.status === 'Absent').length;
  const lateCount    = records.filter(r => r.status === 'Late').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">Mark and track daily employee attendance</p>
      </div>

      {/* Mark form */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-800 mb-4">Mark Attendance</h2>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Employee *</label>
            <select className="input" value={form.employee} onChange={(e) => setForm(p => ({...p, employee: e.target.value}))} required>
              <option value="">Select employee</option>
              {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Date *</label>
            <input type="date" className="input" value={form.date} onChange={(e) => setForm(p => ({...p, date: e.target.value}))} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Status *</label>
            <select className="input" value={form.status} onChange={(e) => setForm(p => ({...p, status: e.target.value}))}>
              <option>Present</option>
              <option>Absent</option>
              <option>Late</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
              {saving ? 'Saving...' : 'Mark Attendance'}
            </button>
          </div>
        </form>
        {success && <p className="mt-2 text-sm text-emerald-700 font-medium">{success}</p>}
        {error   && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      </div>

      {/* Filter + summary */}
      <div className="flex flex-wrap items-center gap-3">
        <input type="date" className="input w-40" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
        <button onClick={applyFilter} className="btn-primary btn-sm">Filter</button>
        {filterDate && <button onClick={clearFilter} className="btn-secondary btn-sm">Show All</button>}
        <div className="ml-auto flex gap-3 flex-wrap">
          {[{label:'Present', count: presentCount, cls:'badge-green'},{label:'Absent', count: absentCount, cls:'badge-red'},{label:'Late', count: lateCount, cls:'badge-yellow'}].map(({label,count,cls}) => (
            <span key={label} className={`badge ${cls} px-3`}>{label}: {count}</span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"/>
        </div>
      ) : records.length === 0 ? (
        <div className="card p-12 text-center">
          <ClipboardList size={40} className="mx-auto text-slate-300 mb-3"/>
          <p className="text-slate-500">No attendance records for this date.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="table-head">
              <tr>
                <th className="th">Date</th>
                <th className="th">Employee</th>
                <th className="th">Department</th>
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {records.map(rec => (
                <tr key={rec._id} className="tr-hover">
                  <td className="td text-slate-500">{rec.date}</td>
                  <td className="td">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold uppercase">
                        {rec.employee?.name?.[0] || '?'}
                      </div>
                      <span className="font-medium">{rec.employee?.name}</span>
                    </div>
                  </td>
                  <td className="td"><span className="badge badge-blue">{rec.employee?.department?.name || '—'}</span></td>
                  <td className="td"><StatusBadge status={rec.status}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
