import { useEffect, useState } from 'react';
import api from '../api/client';
import { Banknote, RefreshCw, History } from 'lucide-react';

export default function SalariesPage() {
  const [payroll, setPayroll] = useState([]);
  const [history, setHistory] = useState([]);
  const [month, setMonth] = useState(() => {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  });
  const [historyMonth, setHistoryMonth] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [tab, setTab] = useState('current');

  const loadPayroll = async () => {
    const { data } = await api.get('/salaries/current');
    setPayroll(data);
  };

  const loadHistory = async (m = '') => {
    const params = m ? { month: m } : {};
    const { data } = await api.get('/salaries/history', { params });
    setHistory(data);
  };

  useEffect(() => {
    Promise.all([loadPayroll(), loadHistory()]).finally(() => setLoading(false));
  }, []);

  const generate = async () => {
    setGenerating(true);
    try {
      await api.post('/salaries/generate', { month });
      await loadHistory(historyMonth);
      setTab('history');
      alert(`Salary history generated for ${month}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Generation failed');
    } finally { setGenerating(false); }
  };

  const totalNet = payroll.reduce((s, e) => s + (e.netPay || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Salary Management</h1>
        <p className="page-subtitle">Net Pay = Base Salary + Allowances − Deductions</p>
      </div>

      {/* Generate */}
      <div className="card p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Generate for Month</label>
          <input type="month" className="input w-40" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <button onClick={generate} disabled={generating} className="btn-primary">
          <RefreshCw size={15} className={generating ? 'animate-spin' : ''} />
          {generating ? 'Generating...' : 'Generate Salary History'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-0">
        <button onClick={() => setTab('current')} className={`px-4 py-2 text-sm font-semibold border-b-2 transition -mb-px ${tab === 'current' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
          Current Payroll
        </button>
        <button onClick={() => { setTab('history'); loadHistory(historyMonth); }} className={`px-4 py-2 text-sm font-semibold border-b-2 transition -mb-px ${tab === 'history' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
          Salary History
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"/>
        </div>
      ) : tab === 'current' ? (
        <>
          <div className="card p-4 flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-white border-emerald-100">
            <Banknote size={20} className="text-emerald-600"/>
            <p className="text-sm text-slate-700">Total Monthly Payroll: <span className="font-bold text-emerald-700 text-lg">${totalNet.toLocaleString()}</span></p>
          </div>
          {payroll.length === 0 ? (
            <div className="card p-10 text-center text-slate-400">No employees to display.</div>
          ) : (
            <div className="table-wrap">
              <table className="w-full">
                <thead className="table-head">
                  <tr>
                    <th className="th">Employee</th>
                    <th className="th">Department</th>
                    <th className="th">Base Salary</th>
                    <th className="th">Allowances</th>
                    <th className="th">Deductions</th>
                    <th className="th">Net Pay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {payroll.map(emp => (
                    <tr key={emp._id} className="tr-hover">
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold uppercase">
                            {emp.name?.[0]}
                          </div>
                          <span className="font-medium">{emp.name}</span>
                        </div>
                      </td>
                      <td className="td"><span className="badge badge-blue">{emp.department?.name || '—'}</span></td>
                      <td className="td">${emp.baseSalary?.toLocaleString()}</td>
                      <td className="td text-emerald-600">+${emp.allowances?.toLocaleString()}</td>
                      <td className="td text-rose-600">-${emp.deductions?.toLocaleString()}</td>
                      <td className="td font-bold text-slate-900">${emp.netPay?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <input type="month" className="input w-44" value={historyMonth} onChange={(e) => { setHistoryMonth(e.target.value); loadHistory(e.target.value); }} placeholder="Filter by month" />
            {historyMonth && <button onClick={() => { setHistoryMonth(''); loadHistory(''); }} className="btn-secondary btn-sm">Clear</button>}
          </div>
          {history.length === 0 ? (
            <div className="card p-10 text-center text-slate-400">
              <History size={36} className="mx-auto text-slate-300 mb-3"/>
              No salary history found. Generate salaries first.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="w-full">
                <thead className="table-head">
                  <tr>
                    <th className="th">Month</th>
                    <th className="th">Employee</th>
                    <th className="th">Base</th>
                    <th className="th">Allowances</th>
                    <th className="th">Deductions</th>
                    <th className="th">Net Pay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {history.map(h => (
                    <tr key={h._id} className="tr-hover">
                      <td className="td"><span className="badge badge-gray">{h.month}</span></td>
                      <td className="td font-medium">{h.employee?.name || '—'}</td>
                      <td className="td">${h.baseSalary?.toLocaleString()}</td>
                      <td className="td text-emerald-600">+${h.allowances?.toLocaleString()}</td>
                      <td className="td text-rose-600">-${h.deductions?.toLocaleString()}</td>
                      <td className="td font-bold">${h.netPay?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
