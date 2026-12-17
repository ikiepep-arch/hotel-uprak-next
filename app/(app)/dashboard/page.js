import { requireUser } from '../../../lib/auth';
import { query } from '../../../lib/db';
import { rupiah } from '../../../lib/format';
import Go from '../Go';
import Nav from '../Nav';

export const metadata = { title: 'Dashboard - Alveric Hotel' };

function Tabel({ judul, kepala, baris }) {
  return (
    <div className="card scroll">
      <h2>{judul}</h2>
      <table>
        <thead><tr>{kepala.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{baris.map((b, i) => <tr key={i}>{b.map((isi, j) => <td key={j}>{isi}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const Badge = ({ children }) => <span className="badge">{children}</span>;

const menu = {
  admin: ['Menu Admin', 'Kelola Data Kamar', 'Lihat Pembayaran'],
  petugas: ['Menu Petugas', 'Ubah Status Kamar', 'Input Pembayaran'],
  manager: ['Menu Manager', 'Lihat Data Kamar', 'Lihat Pembayaran']
};

export default async function Dashboard() {
  const { role } = await requireUser();
  const [k] = await query(`SELECT COUNT(*) total, COALESCE(SUM(status='tersedia'),0) tersedia,
    COALESCE(SUM(status='terisi'),0) terisi FROM kamar`);
  const [p] = await query('SELECT COALESCE(SUM(jumlah),0) total FROM pembayaran');
  const stats = [['Jumlah Kamar', k.total], ['Kamar Tersedia', k.tersedia],
    ['Kamar Terisi', k.terisi], ['Total Pembayaran', rupiah(p.total)]];
  let tabel;

  if (role === 'admin') {
    const users = await query('SELECT nama, username, role FROM users ORDER BY id');
    stats.push(['Jumlah Pengguna', users.length]);
    tabel = <Tabel judul="Daftar Pengguna" kepala={['Nama', 'Username', 'Role']}
      baris={users.map((u) => [u.nama, u.username, <Badge>{u.role}</Badge>])} />;
  } else if (role === 'petugas') {
    const last = await query(`SELECT p.tanggal, p.nama_tamu, p.jumlah, k.nomor FROM pembayaran p
      LEFT JOIN kamar k ON k.id=p.kamar_id ORDER BY p.id DESC LIMIT 5`);
    tabel = <Tabel judul="Pembayaran Terakhir" kepala={['Tanggal', 'Tamu', 'Kamar', 'Jumlah']}
      baris={last.map((r) => [r.tanggal, r.nama_tamu, r.nomor ?? '-', rupiah(r.jumlah)])} />;
  } else {
    const metode = await query('SELECT metode, COUNT(*) n, SUM(jumlah) t FROM pembayaran GROUP BY metode');
    const tipe = await query(`SELECT tipe, COUNT(*) n, SUM(status='tersedia') a, SUM(status='terisi') b
      FROM kamar GROUP BY tipe`);
    tabel = (
      <>
        <Tabel judul="Laporan Pembayaran per Metode" kepala={['Metode', 'Jumlah Transaksi', 'Total']}
          baris={metode.map((r) => [<Badge>{r.metode}</Badge>, r.n, rupiah(r.t)])} />
        <Tabel judul="Kamar per Tipe" kepala={['Tipe', 'Jumlah', 'Tersedia', 'Terisi']}
          baris={tipe.map((r) => [r.tipe, r.n, r.a, r.b])} />
      </>
    );
  }

  const [judul, satu, dua] = menu[role];
  return (
    <>
      <h1>Dashboard {role[0].toUpperCase() + role.slice(1)}</h1>
      <Nav />
      <div className="stats">
        {stats.map(([label, value]) => <div className="stat" key={label}>{label}<b>{value}</b></div>)}
      </div>
      <div className="card">
        <h2>{judul}</h2>
        <p><Go href="/kamar">{satu}</Go> <Go href="/pembayaran" className="sec">{dua}</Go></p>
      </div>
      {tabel}
    </>
  );
}
