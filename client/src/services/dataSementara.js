const PROPERTI_SEMENTARA = [
  { id_properti: 1, nama: "Medan Residence", harga_jual: "1250000000.00", dijual: true, status_ketersediaan: "terjual" },
  { id_properti: 2, nama: "The Horizon Residences", harga_jual: "9200000000.00", dijual: true, status_ketersediaan: "dipesan" },
  { id_properti: 3, nama: "The Skyline Loft Residence", harga_jual: "15500000000.00", dijual: true, status_ketersediaan: "terjual" },
  { id_properti: 4, nama: "The Skyline Premium Residence", harga_jual: "6500000000.00", dijual: true, status_ketersediaan: "dipesan" },
  { id_properti: 5, nama: "Cluster Atria Modern", harga_jual: "1850000000.00", dijual: true, status_ketersediaan: "tersedia" },
  { id_properti: 6, nama: "The Prestige Cluster Home", harga_jual: "8500000000.00", dijual: true, status_ketersediaan: "tersedia" },
  { id_properti: 7, nama: "BHG Minimalist Residence", harga_jual: null, dijual: false, status_ketersediaan: "tersedia" },
  { id_properti: 8, nama: "The Paddy View Villa", harga_jual: "4800000000.00", dijual: true, status_ketersediaan: "tersedia" },
  { id_properti: 9, nama: "The Oak Home", harga_jual: "3250000000.00", dijual: true, status_ketersediaan: "tersedia" },
  { id_properti: 10, nama: "The Tropical Haven", harga_jual: "2850000000.00", dijual: true, status_ketersediaan: "tersedia" },
  { id_properti: 11, nama: "The Nordic House", harga_jual: "5200000000.00", dijual: true, status_ketersediaan: "tersedia" },
  { id_properti: 12, nama: "Griya Asri Type 45", harga_jual: "850000000.00", dijual: true, status_ketersediaan: "tersedia" },
];


const BANK_SEMENTARA = [
  { id_bank: 1, nama_bank: "Bank Central Asia (BCA)", status_aktif: true, suku_bunga: 8 },
];

const tunda = (nilai) => new Promise((selesai) => setTimeout(() => selesai(nilai), 300));

export async function ambilPropertiSementara(idProperti) {
  const ketemu = PROPERTI_SEMENTARA.find((p) => p.id_properti === Number(idProperti));
  return tunda(ketemu ?? null);
}

export async function ambilDaftarBankSementara() {
  return tunda(BANK_SEMENTARA.filter((b) => b.status_aktif));
}