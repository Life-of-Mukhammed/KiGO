import React from 'react';
import { Page } from '../../components/Shell';
import Kassa from '../../../pages/Kassa';
import Mijozlar from '../../../pages/Mijozlar';
import Ombor from '../../../pages/Ombor';
import Tariflar from '../../../pages/Tariflar';
import Xodimlar from '../../../pages/Xodimlar';
import Filiallar from '../../../pages/Filiallar';
import Hisobotlar from '../../../pages/Hisobotlar';
import SozlamalarPage from '../../../pages/Sozlamalar';
import Profil from '../../../pages/Profil';

const wrap = (title, subtitle, crumbs, Comp) => (
  <Page crumbs={crumbs} title={title} subtitle={subtitle}>
    <Comp />
  </Page>
);

export const AdminKassa     = () => wrap('Kassa', 'Mijoz to\'lovlari va savdo', ['KiGo', 'Kassa'], Kassa);
export const AdminMijozlar  = () => wrap('Mijozlar', 'Mijozlar bazasi va tariflar', ['KiGo', 'Mijozlar'], Mijozlar);
export const AdminOmbor     = () => wrap('Ombor', 'Mahsulotlar va zaxiralar', ['KiGo', 'Ombor'], Ombor);
export const AdminTariflar  = () => wrap('Tariflar', 'Mijozlar uchun tarif rejalari', ['KiGo', 'Tariflar'], Tariflar);
export const AdminXodimlar  = () => wrap('Xodimlar', 'Kassirlar va menejerlar', ['KiGo', 'Xodimlar'], Xodimlar);
export const AdminFiliallar = () => wrap('Filiallar', 'Club filiallari', ['KiGo', 'Filiallar'], Filiallar);
export const AdminHisobotlar= () => wrap('Hisobotlar', 'Savdo va tashriflar hisoboti', ['KiGo', 'Hisobotlar'], Hisobotlar);
export const AdminSozlamalar= () => wrap('Sozlamalar', 'Club sozlamalari', ['KiGo', 'Sozlamalar'], SozlamalarPage);
export const AdminProfil    = () => wrap('Profil', 'Sizning hisobingiz', ['KiGo', 'Profil'], Profil);
