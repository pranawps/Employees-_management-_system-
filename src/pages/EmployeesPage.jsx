import { useEffect, useState } from 'react';
import api from '../api/client';
import { Users, Plus, Pencil, Trash2, X, Search } from 'lucide-react';

const blank = { name: '', email: '', department: '', designation: '', baseSalary: '', allowances: 0, deductions: 0 };

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    const [e, d] = await Promise.all([api.get('/employees'), api.get('/departments')]);
    setEmployees(e.data);
    setDepartments(d.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(blank); setEditingId(null); setShowForm(true); setError(''); };
  const openEdit = (emp) => {
    setForm({ name: emp.name, email: emp.email, department: emp.department?._id || '', designation: emp.designation, baseSalary: emp.baseSalary, allowances: emp.allowances, deductions: emp.deductions });
    setEditingId(emp._id); setShowForm(true); setError('');
  };
  const cancel = () => { setShowForm(false); setForm(blank); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const payload = { ...form, baseSalary: Number(form.baseSalary), allowances: Number(form.allowances || 0), deductions: Number(form.deductions || 0) };
    try {
      if (editingId) await api.put(`/employees/${editingId}`, payload);
      else await api.post('/employees', payload);
      cancel(); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save employee');
    } finally { setSaving(false); }
  };

  const remove = async (id, name) => {
    if (!confirm(`Delete employee "${name}"?`)) return;
    try { await api.delete(`/employees/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const filtered = employees.filter(emp =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.email.toLowerCase().includes(search.toLowerCase()) ||
    emp.designation?.toLowerCase().includes(search.toLowerCase()) ||
    emp.department?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const Field = ({ label, children }) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{employees.length} total employees</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Employee</button>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="card w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-slate-900">{editingId ? 'Edit Employee' : 'Add Employee'}</h2>
              <button onClick={cancel} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Full Name *">
                  <input className="input" placeholder="Jane Doe" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} required />
                </Field>
                <Field label="Email *">
                  <input className="input" type="email" placeholder="jane@company.com" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} required />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Department *">
                  <select className="input" value={form.department} onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))} required>
                    <option value="">Select...</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </Field>
                <Field label="Designation *">
                  <input className="input" placeholder="Software Engineer" value={form.designation} onChange={(e) => setForm(p => ({ ...p, designation: e.target.value }))} required />
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Base Salary *">
                  <input className="input" type="number" min="0" placeholder="50000" value={form.baseSalary} onChange={(e) => setForm(p => ({ ...p, baseSalary: e.target.value }))} required />
                </Field>
                <Field label="Allowances">
                  <input className="input" type="number" min="0" placeholder="0" value={form.allowances} onChange={(e) => setForm(p => ({ ...p, allowances: e.target.value }))} />
                </Field>
                <Field label="Deductions">
                  <input className="input" type="number" min="0" placeholder="0" value={form.deductions} onChange={(e) => setForm(p => ({ ...p, deductions: e.target.value }))} />
                </Field>
              </div>
              <div className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-2 text-sm text-indigo-700 font-medium">
                Net Pay = ${(Number(form.baseSalary || 0) + Number(form.allowances || 0) - Number(form.deductions || 0)).toLocaleString()}
              </div>
              {error && <p className="text-sm text-rose-600">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving...' : editingId ? 'Update' : 'Add Employee'}</button>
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
          <Users size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500">{search ? 'No employees match your search.' : 'No employees yet.'}</p>
          {!search && <button onClick={openAdd} className="btn-primary mt-4 mx-auto"><Plus size={15}/> Add first employee</button>}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="table-head">
              <tr>
                <th className="th">Employee</th>
                <th className="th">Department</th>
                <th className="th">Designation</th>
                <th className="th">Base Salary</th>
                <th className="th">Net Pay</th>
                <th className="th">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((emp) => (
                <tr key={emp._id} className="tr-hover">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold uppercase shrink-0">
                        {emp.name?.[0] || '?'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{emp.name}</p>
                        <p className="text-xs text-slate-400">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    <span className="badge badge-blue">{emp.department?.name || '—'}</span>
                  </td>
                  <td className="td text-slate-600">{emp.designation}</td>
                  <td className="td">${emp.baseSalary?.toLocaleString()}</td>
                  <td className="td font-semibold text-emerald-700">${(emp.baseSalary + emp.allowances - emp.deductions).toLocaleString()}</td>
                  <td className="td">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(emp)} className="btn btn-sm btn-warning"><Pencil size={12} /> Edit</button>
                      <button onClick={() => remove(emp._id, emp.name)} className="btn btn-sm btn-danger"><Trash2 size={12} /> Delete</button>
                    </div>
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
