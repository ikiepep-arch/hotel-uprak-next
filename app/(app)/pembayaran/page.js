import { redirect } from 'next/navigation';
import { requireUser } from '../../../lib/auth';
import { query } from '../../../lib/db';
import { rupiah, msg } from '../../../lib/format';
import Hapus from '../Hapus';
import Nav from '../Nav';

export const metadata = { title: 'Pembayaran - Alveric Hotel' };

const balik = (type, text) => redirect(msg('/pembayaran', type, text));

async function simpan(formData) {
  'use server';
  const user = await requireUser();
  if (user.role !== 'petugas') balik('err', 'Hanya petugas yang boleh menginput pembayaran');
  const nama = String(formData.get('nama_tamu') ?? '').trim();
  const kamar = parseInt(formData.get('kamar_id'), 10);
  const jumlah = parseInt(formData.get('jumlah'), 10);
  const metode = String(formData.get('metode'));
  if (!nama || !(kamar > 0) || !(jumlah > 0)) balik('err', 'Nama tamu, kamar, dan jumlah wajib diisi');
  try {
    await query('INSERT INTO pembayaran (nama_tamu,kamar_id,jumlah,metode,user_id) VALUES (?,?,?,?,?)',
      [nama, kamar, jumlah, ['transfer', 'kartu'].includes(metode) ? metode : 'tunai', user.id]);
  } catch (x) {
    if (x.code !== 'ER_NO_REFERENCED_ROW_2') throw x;
    balik('err', 'Kamar tidak valid');
  }
  balik('ok', 'Pembayaran tersimpan');
}

async function hapus(formData) {
  'use server';
  const user = await requireUser();
  if (user.role !== 'admin') balik('err', 'Hanya admin yang boleh menghapus pembayaran');
  await query('DELETE FROM pembayaran WHERE id=?', [Number(formData.get('id'))]);
  balik('ok', 'Pembayaran dihapus');
}

export default async function Pembayaran({ searchParams }) {
  const { role } = await requireUser();
  const { ok, err } = await searchParams;
  const kamar = await query('SELECT id, nomor, tipe, harga FROM kamar ORDER BY nomor');
  const rows = await query(`SELECT p.*, k.nomor, u.nama petugas FROM pembayaran p
    LEFT JOIN kamar k ON k.id=p.kamar_id LEFT JOIN users u ON u.id=p.user_id ORDER BY p.id DESC`);

  return (
    <>
      <h1>Pembayaran</h1>
      <Nav />
      {ok && <div className="okmsg">{ok}</div>}
      {err && <div className="err">{err}</div>}
      {role === 'petugas' && (
        <form action={simpan} className="card row">
          <label>Nama tamu<input name="nama_tamu" maxLength={100} required /></label>
          <label>Kamar<select name="kamar_id" required>
            <option value="">-- pilih --</option>
            {kamar.map((k) => <option key={k.id} value={k.id}>{k.nomor} - {k.tipe} ({rupiah(k.harga)})</option>)}</select></label>
          <label>Jumlah bayar<input name="jumlah" type="number" min="1" required /></label>
          <label>Metode<select name="metode">
            <option value="tunai">Tunai</option><option value="transfer">Transfer</option><option value="kartu">Kartu</option></select></label>
          <button>Simpan Pembayaran</button>
        </form>
      )}
      <div className="stats"><div className="stat">Total Pembayaran<b>{rupiah(rows.reduce((t, p) => t + p.jumlah, 0))}</b></div></div>
      <div className="card scroll">
        <table>
          <thead><tr><th>Tanggal</th><th>Tamu</th><th>Kamar</th><th>Metode</th><th>Jumlah</th><th>Petugas</th>{role === 'admin' && <th>Aksi</th>}</tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.tanggal}</td><td>{p.nama_tamu}</td><td>{p.nomor ?? '-'}</td>
                <td><span className="badge">{p.metode}</span></td><td>{rupiah(p.jumlah)}</td><td>{p.petugas ?? '-'}</td>
                {role === 'admin' && <td>
                  <form action={hapus}><input type="hidden" name="id" value={p.id} /><Hapus tanya="Hapus pembayaran ini?" /></form>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
