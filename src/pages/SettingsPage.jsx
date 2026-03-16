import { useEffect, useState } from 'react';
import api from '../api/client';
import { Settings, Shield, Building, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const [company, setCompany] = useState({ companyName: '', companyLogo: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [companyMsg, setCompanyMsg] = useState('');
  const [pwMsg, setPwMsg] = useState({ text: '', isError: false });
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    api.get('/settings').then(({ data }) => setCompany({ companyName: data.companyName || '', companyLogo: data.companyLogo || '' })).catch(() => {});
  }, []);

  const saveCompany = async (e) => {
    e.preventDefault(); setSavingCompany(true); setCompanyMsg('');
    try {
      await api.put('/settings', company);
      setCompanyMsg('Company settings updated successfully!');
    } catch { setCompanyMsg('Failed to update settings.'); }
    finally { setSavingCompany(false); setTimeout(() => setCompanyMsg(''), 4000); }
  };

  const savePassword = async (e) => {
    e.preventDefault(); setPwMsg({ text: '', isError: false });
    if (pwForm.newPassword !== pwForm.confirm) {
      return setPwMsg({ text: 'New passwords do not match.', isError: true });
    }
    if (pwForm.newPassword.length < 6) {
      return setPwMsg({ text: 'Password must be at least 6 characters.', isError: true });
    }
    setSavingPw(true);
    try {
      await api.put('/settings/password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg({ text: 'Password updated successfully!', isError: false });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwMsg({ text: err.response?.data?.message || 'Failed to update password.', isError: true });
    } finally { setSavingPw(false); setTimeout(() => setPwMsg({ text: '', isError: false }), 5000); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure your EMS preferences</p>
      </div>

      {/* Company settings */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-indigo-50"><Building size={20} className="text-indigo-600"/></div>
          <h2 className="font-semibold text-slate-800">Company Configuration</h2>
        </div>
        <form onSubmit={saveCompany} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Company Name</label>
            <input className="input" placeholder="Acme Corporation" value={company.companyName} onChange={(e) => setCompany(p => ({...p, companyName: e.target.value}))} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Company Logo URL</label>
            <input className="input" placeholder="https://example.com/logo.png" value={company.companyLogo} onChange={(e) => setCompany(p => ({...p, companyLogo: e.target.value}))} />
          </div>
          {company.companyLogo && (
            <img src={company.companyLogo} alt="Logo preview" className="h-14 rounded-lg border object-contain p-1" onError={(e) => e.target.style.display='none'} />
          )}
          {companyMsg && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700">
              <CheckCircle size={14}/> {companyMsg}
            </div>
          )}
          <button type="submit" disabled={savingCompany} className="btn-primary">
            {savingCompany ? 'Saving...' : 'Save Company Settings'}
          </button>
        </form>
      </div>

      {/* Password */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-slate-100"><Shield size={20} className="text-slate-600"/></div>
          <h2 className="font-semibold text-slate-800">Change Admin Password</h2>
        </div>
        <form onSubmit={savePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Current Password *</label>
            <input type="password" className="input" placeholder="••••••••" value={pwForm.currentPassword} onChange={(e) => setPwForm(p => ({...p, currentPassword: e.target.value}))} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">New Password *</label>
            <input type="password" className="input" placeholder="Min 6 characters" value={pwForm.newPassword} onChange={(e) => setPwForm(p => ({...p, newPassword: e.target.value}))} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Confirm New Password *</label>
            <input type="password" className="input" placeholder="Re-enter new password" value={pwForm.confirm} onChange={(e) => setPwForm(p => ({...p, confirm: e.target.value}))} required />
          </div>
          {pwMsg.text && (
            <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${pwMsg.isError ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
              {pwMsg.isError ? null : <CheckCircle size={14}/>} {pwMsg.text}
            </div>
          )}
          <button type="submit" disabled={savingPw} className="btn bg-slate-800 text-white hover:bg-slate-900">
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
