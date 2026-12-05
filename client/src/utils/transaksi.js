import { DP_MIN, DP_MAKS } from "./kpr.js";

const PESAN_DP = `DP harus bilangan bulat ${DP_MIN} sampai ${DP_MAKS}.`;

function dpValid(dp) {
  if (dp === "" || dp == null) return false;
  const n = Number(dp);
  return Number.isInteger(n) && n >= DP_MIN && n <= DP_MAKS;
}

export function bentukBodyTransaksi({ idProperti, jenisPelunasan, skema, dpPersen, idBank }) {
  const id = Number(idProperti);
  if (!Number.isInteger(id) || id <= 0) return { galat: "Properti tidak valid." };

  if (jenisPelunasan === "tunai") {
    if (skema === "penuh") {
      
      return {
        badan: { id_properti: id, jenis_pelunasan: "tunai", skema_pembayaran: "penuh" },
      };
    }
    if (skema === "bertahap") {
      if (!dpValid(dpPersen)) return { galat: PESAN_DP };
      return {
        badan: {
          id_properti: id,
          jenis_pelunasan: "tunai",
          skema_pembayaran: "bertahap",
          dp_persen: Number(dpPersen),
        },
      };
    }
    return { galat: "Pilih pembayaran penuh atau bertahap." };
  }

  if (jenisPelunasan === "kpr") {
    
    const bank = Number(idBank);
    if (!Number.isInteger(bank) || bank <= 0) return { galat: "Pilih bank untuk KPR." };
    if (!dpValid(dpPersen)) return { galat: PESAN_DP };
    return {
      badan: {
        id_properti: id,
        jenis_pelunasan: "kpr",
        dp_persen: Number(dpPersen),
        id_bank: bank,
      },
    };
  }

  return { galat: "Pilih Tunai atau KPR." };
}