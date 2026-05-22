import React, { useEffect, useState, useMemo } from 'react';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge } from '../../components/primitives';

export default function Districts() {
  const [regions, setRegions] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('');

  useEffect(() => {
    (async () => {
      const [r, c] = await Promise.all([
        api.get('/fitos/regions').catch(() => ({ data: [] })),
        api.get('/fitos/clubs').catch(() => ({ data: [] })),
      ]);
      setRegions(r.data || []);
      setClubs(c.data || []);
    })();
  }, []);

  const flat = useMemo(() => {
    const all = [];
    regions.forEach(r => {
      (r.districts || []).forEach(d => {
        const inDist = clubs.filter(c => (c.district === d._id) || c.districtName === d.name);
        all.push({
          _id: d._id, name: d.name, region: r.name, regionId: r._id,
          clubs: inDist.length,
        });
      });
    });
    return all.sort((a, b) => b.clubs - a.clubs);
  }, [regions, clubs]);

  const filtered = flat.filter(d => {
    if (regionFilter && d.regionId !== regionFilter) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.region.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const code3 = (s) => (s || '').toUpperCase().slice(0, 3) || '—';

  return (
    <Page
      crumbs={['KiGo', 'Geografiya', 'Tumanlar']}
      title="Tumanlar"
      subtitle={`${flat.length} ta tuman · ${regions.length} viloyatda taqsimlangan`}
      actions={<Btn icon="download" size="sm">Eksport</Btn>}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <div className="kg-search" style={{ marginLeft: 0, width: 280 }}>
          <Icon name="search" size={14} />
          <input placeholder="Tuman qidirish" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select
          className="kg-select"
          style={{ height: 30, fontSize: 12, width: 220 }}
          value={regionFilter}
          onChange={e => setRegionFilter(e.target.value)}
        >
          <option value="">Viloyat: Hammasi</option>
          {regions.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
        </select>
      </div>

      <KCard noBody>
        <table className="kg-table">
          <thead>
            <tr>
              <th>Tuman</th>
              <th>Viloyat</th>
              <th className="right">Clublar</th>
              <th>Holat</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>Tumanlar yo'q</td></tr>
            ) : filtered.map(d => (
              <tr key={d._id}>
                <td className="cell-strong" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="pin" size={14} style={{ color: d.clubs > 0 ? 'var(--accent)' : 'var(--muted-2)' }} />
                  {d.name}
                </td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--muted)', background: 'var(--bg-soft)', padding: '2px 6px', borderRadius: 4 }}>
                      {code3(d.region)}
                    </span>
                    {d.region}
                  </span>
                </td>
                <td className="num right">{d.clubs}</td>
                <td><Badge tone={d.clubs > 0 ? 'success' : 'default'} dot>{d.clubs > 0 ? 'Faol' : 'Bo\'sh'}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </KCard>
    </Page>
  );
}
