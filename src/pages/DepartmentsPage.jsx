import { useEffect, useState } from 'react';
import api from '../api/client';
import { Building2, Pencil, Trash2, Plus, X, Users } from 'lucide-react';

const empty = { name: '', description: '' };

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditingId(null); setShowForm(true); setError(''); };
  const openEdit = (item) => { setForm({ name: item.name, description: item.description || '' }); setEditingId(item._id); setShowForm(true); setError(''); };
  const cancel = () => { setShowForm(false); setForm(empty); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) await api.put(`/departments/${editingId}`, form);
      else await api.post('/departments', form);
      cancel();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id, name) => {
    if (!confirm(`Delete department "${name}"?`)) return;
    try { await api.delete(`/departments/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">Manage company departments</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Department
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-slate-900">{editingId ? 'Edit Department' : 'Add Department'}</h2>
              <button onClick={cancel} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Name *</label>
                <input className="input" placeholder="e.g. Engineering" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Description</label>
                <textarea className="input resize-none" rows={3} placeholder="Brief description..." value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              {error && <p className="text-sm text-rose-600">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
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
      ) : departments.length === 0 ? (
        <div className="card p-12 text-center">
          <Building2 size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500">No departments yet.</p>
          <button onClick={openAdd} className="btn-primary mt-4 mx-auto"><Plus size={15}/> Add first department</button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <div key={dept._id} className="card p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div className="p-2.5 rounded-xl bg-indigo-50">
                  <Building2 size={20} className="text-indigo-600" />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(dept)} className="btn btn-sm btn-warning"><Pencil size={12} /></button>
                  <button onClick={() => remove(dept._id, dept.name)} className="btn btn-sm btn-danger"><Trash2 size={12} /></button>
                </div>
              </div>
              <h3 className="mt-3 font-semibold text-slate-800">{dept.name}</h3>
              <p className="text-sm text-slate-500 mt-1 line-clamp-2">{dept.description || 'No description'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
