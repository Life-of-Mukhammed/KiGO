import React from 'react';
import { Page } from '../../components/Shell';
import Kassa from '../../../pages/Kassa';
import Profil from '../../../pages/Profil';

export const UserKassa  = () => <Page crumbs={['KiGo', 'Kassa']} title="Kassa" subtitle="Tashrif va savdo"><Kassa /></Page>;
export const UserProfil = () => <Page crumbs={['KiGo', 'Profil']} title="Profil" subtitle="Hisob ma'lumotlari"><Profil /></Page>;

export function UserVisits() {
  const [list, setList] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    import('../../../utils/api').then(m => m.default.get('/attendance')
      .then(r => { setList(r.data || []); setLoading(false); })
      .catch(() => setLoading(false)));
  }, []);
  return (
    <Page crumbs={['KiGo', 'Tashriflar']} title="Tashriflar tarixi" subtitle="Bugungi va o'tgan kunlik">
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Yuklanmoqda...</div>
      ) : list.length === 0 ? (
        <div className="kg-card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Tashriflar yo'q</div>
      ) : (
        <div className="kg-card">
          <table className="kg-table">
            <thead><tr><th>Sana / vaqt</th><th>Mijoz</th><th>Manba</th></tr></thead>
            <tbody>
              {list.slice(0, 100).map((a, i) => (
                <tr key={i}>
                  <td className="num">{new Date(a.time || a.createdAt).toLocaleString('uz-UZ')}</td>
                  <td className="cell-strong">{a.customer?.name || '—'} {a.customer?.surname || ''}</td>
                  <td>{a.source === 'qr' ? 'QR' : "Qo'lda"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Page>
  );
}
