import React from 'react';
import { Page } from '../../components/Shell';
import Kassa from '../../../pages/Kassa';
import Mijozlar from '../../../pages/Mijozlar';
import Tariflar from '../../../pages/Tariflar';
import Profil from '../../../pages/Profil';

export const ManagerKassa    = () => <Page crumbs={['KiGo', 'Kassa']} title="Kassa" subtitle="Tashriflar va savdo"><Kassa /></Page>;
export const ManagerMijozlar = () => <Page crumbs={['KiGo', 'Mijozlar']} title="Mijozlar" subtitle="Mijozlar bazasi"><Mijozlar /></Page>;
export const ManagerTariflar = () => <Page crumbs={['KiGo', 'Tariflar']} title="Tariflar" subtitle="Mavjud tarif rejalari"><Tariflar /></Page>;
export const ManagerProfil   = () => <Page crumbs={['KiGo', 'Profil']} title="Profil"><Profil /></Page>;

export function ManagerVisits() {
  return (
    <Page crumbs={['KiGo', 'Tashriflar']} title="Tashriflar tarixi" subtitle="Mijozlarning tizimga kirishlari">
      <ManagerAttendanceTable />
    </Page>
  );
}

function ManagerAttendanceTable() {
  const [list, setList] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    import('../../../utils/api').then(m => m.default.get('/attendance').then(r => { setList(r.data || []); setLoading(false); }).catch(() => setLoading(false)));
  }, []);
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Yuklanmoqda...</div>;
  if (list.length === 0) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Tashriflar yo'q</div>;
  return (
    <div className="kg-card">
      <table className="kg-table">
        <thead><tr><th>Sana / vaqt</th><th>Mijoz</th><th>Telefon</th><th>Manba</th></tr></thead>
        <tbody>
          {list.slice(0, 100).map((a, i) => (
            <tr key={i}>
              <td className="num">{new Date(a.time || a.createdAt).toLocaleString('uz-UZ')}</td>
              <td className="cell-strong">{a.customer?.name || '—'} {a.customer?.surname || ''}</td>
              <td className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{a.customer?.phone || '—'}</td>
              <td>{a.source === 'qr' ? 'QR' : 'Qo\'lda'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ManagerScan() {
  return (
    <Page crumbs={['KiGo', 'QR skaner']} title="QR skaner" subtitle="Mijozni QR kod orqali qidirish">
      <ScanRedirect />
    </Page>
  );
}

function ScanRedirect() {
  // Open the global scanner overlay that Kassa already provides.
  React.useEffect(() => {
    // Navigate to /m/kassa and trigger scanner — let user use the kassa UX.
    window.location.href = '/m/kassa';
    setTimeout(() => window.dispatchEvent(new CustomEvent('peak:open-scanner')), 100);
  }, []);
  return <div style={{ padding: 40, color: 'var(--muted)' }}>Kassaga o'tilmoqda...</div>;
}
