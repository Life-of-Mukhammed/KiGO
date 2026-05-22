import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Chip, Empty } from '../../components/primitives';

export default function Notifs() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    const [m, s] = await Promise.all([
      api.get('/fitos/messages').catch(() => ({ data: [] })),
      api.get('/fitos/messages/stats').catch(() => ({ data: null })),
    ]);
    setItems(m.data || []);
    setStats(s.data);
  };
  useEffect(() => { load(); }, []);

  const filtered = items.filter(m => {
    if (filter === 'unread') return m.status === 'unread';
    if (filter === 'replied') return m.status === 'replied';
    return true;
  });

  const markRead = async (m) => {
    try { await api.post(`/fitos/messages/${m._id}/read`); load(); } catch { /* */ }
  };

  return (
    <Page
      crumbs={['KiGo', 'Tizim', 'Notifikatsiyalar']}
      title="Notifikatsiyalar"
      subtitle={stats ? `${stats.unread} o'qilmagan · jami ${stats.total}` : 'Mijoz xabarlari va tizim ogohlantirishlari'}
      actions={<Btn icon="refresh" size="sm" onClick={load}>Yangilash</Btn>}
    >
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        <Chip on={filter === 'all'} onClick={() => setFilter('all')}>Hammasi <span style={{ marginLeft: 4, color: 'var(--muted)' }}>{stats?.total || items.length}</span></Chip>
        <Chip on={filter === 'unread'} onClick={() => setFilter('unread')}>O'qilmagan <span style={{ marginLeft: 4, color: 'var(--muted)' }}>{stats?.unread || 0}</span></Chip>
        <Chip on={filter === 'replied'} onClick={() => setFilter('replied')}>Javob berildi <span style={{ marginLeft: 4, color: 'var(--muted)' }}>{stats?.replied || 0}</span></Chip>
      </div>

      <KCard noBody>
        {filtered.length === 0 ? (
          <Empty icon="bell" title="Xabarlar yo'q" desc="Hali hech qanday xabar yo'q" />
        ) : (
          <div>
            {filtered.map(m => (
              <div key={m._id} style={{
                padding: '14px 18px', borderBottom: '1px solid var(--border)',
                display: 'flex', gap: 12, cursor: 'pointer',
                background: m.status === 'unread' ? 'var(--accent-soft-2)' : 'transparent',
              }} onClick={() => markRead(m)}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: m.status === 'replied' ? 'var(--accent-soft)' : 'var(--info-soft)',
                  color: m.status === 'replied' ? 'var(--accent-hover)' : 'var(--info)',
                  display: 'grid', placeItems: 'center', flexShrink: 0,
                }}>
                  <Icon name={m.status === 'replied' ? 'check' : 'mail'} size={15} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{m.subject || m.club?.name || 'Xabar'}</div>
                    {m.status === 'unread' && <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--accent)' }} />}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{m.body || m.message || '—'}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted-2)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
                    {new Date(m.createdAt || Date.now()).toLocaleString('uz-UZ')} · {m.club?.name || 'Club yo\'q'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </KCard>
    </Page>
  );
}
