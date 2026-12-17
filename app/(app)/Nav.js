'use client';
import { usePathname } from 'next/navigation';
import Go from './Go';

const menu = [['/dashboard', 'Dashboard'], ['/kamar', 'Data Kamar'], ['/pembayaran', 'Pembayaran']];

export default function Nav() {
  const path = usePathname();
  return (
    <div className="tabs">
      {menu.map(([url, label]) => (
        <Go key={url} href={url} className={path === url ? 'on' : ''}>{label}</Go>
      ))}
    </div>
  );
}
