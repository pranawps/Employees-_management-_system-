import { useEffect, useState } from 'react';
import api from '../api/client';
import { CalendarOff, Plus, X, CheckCircle, XCircle, Clock } from 'lucide-react';

const emptyForm = { employee: '', startDate: '', endDate: '', reason: '' };

function StatusBadge({ status }) {
  if (status === 'Approved') return <span className="badge badge-green"><CheckCircle size={11} className="mr-1"/>Approved</span>;
  if (status === 'Rejected') return <span className="badge badge-red"><XCircle size={11} className="mr-1"/>Rejected</span>;
  return <span className="badge badge-yellow"><Clock size={11} className="mr-1"/>Pending</span>;
}

export default function LeavesPage() {
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const load = async () => {
    const [e, l] = await Promise.all([api.get('/employees'), api.get('/leaves')]);
    setEmployees(e.data);
    setLeaves(l.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(emptyForm); setShowForm(true); setError(''); };
  const cancel = () => { setShowForm(false); };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try { await api.post('/leaves', form); cancel(); load(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to submit leave request'); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try { await api.patch(`/leaves/${id}/status`, { status }); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to update status'); }
  };

  const filtered = filter === 'All' ? leaves : leaves.filter(l => l.status === filter);

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">Track and manage employee leave requests</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16}/> Request Leave</button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        {['Pending','Approved','Rejected'].map(s => {
          const count = leaves.filter(l => l.status === s).length;
          const cls = s === 'Approved' ? 'text-emerald-600 bg-emerald-50' : s === 'Rejected' ? 'text-rose-600 bg-rose-50' : 'text-amber-600 bg-amber-50';
          return (
            <div key={s} className="card p-4 flex items-center gap-3">
              <div className={`text-2xl font-bold px-3 py-1 rounded-lg ${cls}`}>{count}</div>
              <p className="text-sm text-slate-600">{s} Requests</p>
            </div>
          );
        })}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['All','Pending','Approved','Rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>{s}</button>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-slate-900">Request Leave</h2>
              <button onClick={cancel} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Employee *</label>
                <select className="input" value={form.employee} onChange={(e) => setForm(p => ({...p, employee: e.target.value}))} required>
                  <option value="">Select employee</option>
                  {employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Start Date *</label>
                  <input type="date" className="input" value={form.startDate} onChange={(e) => setForm(p => ({...p, startDate: e.target.value}))} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">End Date *</label>
                  <input type="date" className="input" value={form.endDate} onChange={(e) => setForm(p => ({...p, endDate: e.target.value}))} required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Reason *</label>
                <textarea className="input resize-none" rows={3} placeholder="Reason for leave..." value={form.reason} onChange={(e) => setForm(p => ({...p, reason: e.target.value}))} required />
              </div>
              {error && <p className="text-sm text-rose-600">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Submitting...' : 'Submit Request'}</button>
                <button type="button" onClick={cancel} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <CalendarOff size={40} className="mx-auto text-slate-300 mb-3"/>
          <p className="text-slate-500">No leave requests found.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="table-head">
              <tr>
                <th className="th">Employee</th>
                <th className="th">Period</th>
                <th className="th">Reason</th>
                <th className="th">Status</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((leave) => (
                <tr key={leave._id} className="tr-hover">
                  <td className="td">
                    <p className="font-medium text-slate-800">{leave.employee?.name}</p>
                  </td>
                  <td className="td text-slate-600">
                    {fmt(leave.startDate)} — {fmt(leave.endDate)}
                  </td>
                  <td className="td max-w-xs">
                    <p className="truncate text-slate-600">{leave.reason}</p>
                  </td>
                  <td className="td"><StatusBadge status={leave.status}/></td>
                  <td className="td">
                    {leave.status === 'Pending' ? (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(leave._id, 'Approved')} className="btn btn-sm btn-success">Approve</button>
                        <button onClick={() => updateStatus(leave._id, 'Rejected')} className="btn btn-sm btn-danger">Reject</button>
                      </div>
                    ) : (
                      <button onClick={() => updateStatus(leave._id, 'Pending')} className="btn btn-sm btn-secondary">Reset</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
