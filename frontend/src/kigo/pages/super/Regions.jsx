import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, Empty, Field, Modal } from '../../components/primitives';

export default function Regions() {
  const [regions, setRegions] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRegion, setEditingRegion] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [districtFor, setDistrictFor] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    const [r, c] = await Promise.all([
      api.get('/fitos/regions').catch(() => ({ data: [] })),
      api.get('/fitos/clubs').catch(() => ({ data: [] })),
    ]);
    setRegions(r.data || []);
    setClubs(c.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const createRegion = async (name) => {
    try { await api.post('/fitos/regions', { name }); toast.success('Yaratildi'); load(); setShowNew(false); }
    catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };
  const updateRegion = async (id, name) => {
    try { await api.put(`/fitos/regions/${id}`, { name }); toast.success('Yangilandi'); load(); setEditingRegion(null); }
    catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };
  const deleteRegion = async (id) => {
    if (!confirm('Viloyatni o\'chirasizmi?')) return;
    try { await api.delete(`/fitos/regions/${id}`); toast.success('O\'chirildi'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };
  const addDistrict = async (regionId, name) => {
    try { await api.post(`/fitos/regions/${regionId}/districts`, { name }); toast.success('Tuman qo\'shildi'); load(); setDistrictFor(null); }
    catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };
  const deleteDistrict = async (regionId, did) => {
    if (!confirm('Tumanni o\'chirasizmi?')) return;
    try { await api.delete(`/fitos/regions/${regionId}/districts/${did}`); toast.success('O\'chirildi'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };

  const clubCountFor = (rid) => clubs.filter(c => (c.region?._id || c.region) === rid).length;
  const code3 = (s) => (s || '').toUpperCase().replace(/[^A-ZА-ЯЎҒҲҚŞĠÀ-ſ]/g, '').slice(0, 3) || '—';

  return (
    <Page
      crumbs={['KiGo', 'Geografiya', 'Viloyatlar']}
      title="Viloyatlar"
      subtitle={loading ? '...' : `${regions.length} ta viloyat · ${regions.reduce((a, r) => a + (r.districts?.length || 0), 0)} tuman · ${clubs.length} club`}
      actions={
        <>
          <Btn icon="download" size="sm">Eksport</Btn>
          <Btn variant="primary" icon="plus" size="sm" onClick={() => setShowNew(true)}>Yangi viloyat</Btn>
        </>
      }
    >
      {!loading && regions.length === 0 ? (
        <KCard>
          <Empty
            icon="map"
            title="Hozircha viloyatlar yo'q"
            desc="Tarmoq boshqaruvini boshlash uchun avval kamida bitta viloyat qo'shing."
            actions={<Btn variant="primary" icon="plus" onClick={() => setShowNew(true)}>Birinchi viloyatni qo'shish</Btn>}
          />
        </KCard>
      ) : (
        <KCard noBody>
          <table className="kg-table">
            <thead>
              <tr>
                <th>Viloyat</th>
                <th>Kod</th>
                <th className="right">Tumanlar</th>
                <th className="right">Clublar</th>
                <th>Yaratilgan</th>
                <th>Holat</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {regions.map(r => (
                <tr key={r._id} style={{ cursor: 'pointer' }} onClick={() => setSelected(r)}>
                  <td className="cell-strong" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--bg-soft)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', fontSize: 10, fontWeight: 700, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                      {code3(r.name)}
                    </div>
                    {r.name}
                  </td>
                  <td className="num muted">{code3(r.name)}</td>
                  <td className="num right">{r.districts?.length || 0}</td>
                  <td className="num right">{clubCountFor(r._id)}</td>
                  <td className="muted" style={{ fontSize: 12 }}>{new Date(r.createdAt || Date.now()).toLocaleDateString('uz-UZ')}</td>
                  <td><Badge tone={clubCountFor(r._id) > 0 ? 'success' : 'default'} dot>{clubCountFor(r._id) > 0 ? 'Faol' : 'Sust'}</Badge></td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="row-actions">
                      <div className="ia" title="Tahrirlash" onClick={() => setEditingRegion(r)}><Icon name="edit" /></div>
                      <div className="ia" title="Tuman qo'shish" onClick={() => setDistrictFor(r)}><Icon name="plus" /></div>
                      <div className="ia" title="O'chirish" onClick={() => deleteRegion(r._id)}><Icon name="trash" /></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </KCard>
      )}

      {showNew && <RegionModal onClose={() => setShowNew(false)} onSave={createRegion} title="Yangi viloyat qo'shish" />}
      {editingRegion && <RegionModal initial={editingRegion} onClose={() => setEditingRegion(null)} onSave={(n) => updateRegion(editingRegion._id, n)} title="Viloyatni tahrirlash" />}
      {districtFor && <DistrictModal region={districtFor} onClose={() => setDistrictFor(null)} onSave={(n) => addDistrict(districtFor._id, n)} />}
      {selected && <RegionDetail region={selected} clubs={clubs.filter(c => (c.region?._id || c.region) === selected._id)} onClose={() => setSelected(null)} onDeleteDistrict={(did) => deleteDistrict(selected._id, did)} onAddDistrict={() => { setDistrictFor(selected); setSelected(null); }} />}
    </Page>
  );
}

function RegionModal({ onClose, onSave, initial, title }) {
  const [name, setName] = useState(initial?.name || '');
  return (
    <Modal
      open
      title={title}
      sub="Viloyat nomi va kod"
      onClose={onClose}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={() => name.trim() && onSave(name.trim())}>Saqlash</Btn>
      </>}
    >
      <Field label="Viloyat nomi" required hint="Foydalanuvchilar ko'radigan rasmiy nom">
        <input className="kg-input" value={name} onChange={e => setName(e.target.value)} placeholder="Toshkent shahri" autoFocus />
      </Field>
    </Modal>
  );
}

function DistrictModal({ region, onClose, onSave }) {
  const [name, setName] = useState('');
  return (
    <Modal
      open
      title={`Tumanni "${region.name}"ga qo'shish`}
      sub="Tuman nomini kiriting"
      onClose={onClose}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={() => name.trim() && onSave(name.trim())}>Qo'shish</Btn>
      </>}
    >
      <Field label="Tuman / shahar nomi" required>
        <input className="kg-input" value={name} onChange={e => setName(e.target.value)} placeholder="Chilonzor tumani" autoFocus />
      </Field>
    </Modal>
  );
}

function RegionDetail({ region, clubs, onClose, onDeleteDistrict, onAddDistrict }) {
  return (
    <Modal
      open
      title={region.name}
      sub={`${region.districts?.length || 0} tuman · ${clubs.length} club`}
      onClose={onClose}
      width={680}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Yopish</Btn>
        <Btn variant="primary" size="sm" icon="plus" onClick={onAddDistrict}>Tuman qo'shish</Btn>
      </>}
    >
      <div style={{ display: 'grid', gap: 6 }}>
        {(!region.districts || region.districts.length === 0) ? (
          <div style={{ color: 'var(--muted)', textAlign: 'center', padding: 20 }}>Tumanlar yo'q</div>
        ) : region.districts.map(d => {
          const cInDist = clubs.filter(c => (c.district === d._id) || c.districtName === d.name).length;
          return (
            <div key={d._id} style={{ display: 'flex', alignItems: 'center', padding: '10px 12px', borderRadius: 8, background: 'var(--bg-soft)', border: '1px solid var(--border)' }}>
              <Icon name="pin" size={14} style={{ color: cInDist > 0 ? 'var(--accent)' : 'var(--muted-2)', marginRight: 8 }} />
              <span style={{ flex: 1, fontWeight: 600, fontSize: 13 }}>{d.name}</span>
              <span style={{ fontSize: 12, color: 'var(--muted)', marginRight: 12 }}>{cInDist} club</span>
              <Icon name="trash" size={14} style={{ cursor: 'pointer', color: 'var(--muted)' }} onClick={() => onDeleteDistrict(d._id)} />
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
