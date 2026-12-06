import { panggilApi } from "./apiTransaksi.js";

export const SUKU_BUNGA_ASUMSI = 8;

export async function ambilProperti(idProperti) {
  try {
    return await panggilApi(`/api/properti/${encodeURIComponent(idProperti)}`);
  } catch (galat) {
    if (galat.status === 404) return null;
    throw galat;
  }
}

export async function ambilDaftarBank() {
  const data = await panggilApi("/api/bank");
  return data.map((bank) => ({ ...bank, suku_bunga: SUKU_BUNGA_ASUMSI }));
}