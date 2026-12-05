export const DP_MIN = 1;
export const DP_MAKS = 90;
export const PILIHAN_TENOR = [60, 120, 180, 240, 300, 360];

export const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);

// Cicilan anuitas per bulan.
export function hitungCicilan(pokok, bungaTahunan, bulan) {
  const i = bungaTahunan / 12 / 100;
  if (i === 0) return pokok / bulan;
  return (pokok * i) / (1 - Math.pow(1 + i, -bulan));
}

export function hitungSimulasi(harga, dpPersen, bulan, bungaTahunan) {
  const hargaAngka = Number(harga);
  const dpRupiah = Math.round((hargaAngka * Number(dpPersen)) / 100);
  const pokok = hargaAngka - dpRupiah;
  const cicilanPerBulan = Math.round(hitungCicilan(pokok, bungaTahunan, bulan));
  const totalPembayaran = cicilanPerBulan * bulan;

  return {
    dpRupiah,
    pokok,
    cicilanPerBulan,
    totalPembayaran,
    totalBunga: totalPembayaran - pokok,
  };
}