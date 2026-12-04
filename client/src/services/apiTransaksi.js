export async function panggilApi(alamat, { metode = "GET", badan, token } = {}) {
  let respons;
  try {
    respons = await fetch(alamat, {
      method: metode,
      headers: {
        ...(badan ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: badan ? JSON.stringify(badan) : undefined,
    });
  } catch {
    throw new Error("Tidak bisa terhubung ke server");
  }

  const hasil = await respons.json().catch(() => null);
  if (!respons.ok || !hasil?.success) {
    const galat = new Error(hasil?.message || "Terjadi kesalahan");
    galat.status = respons.status;
    throw galat;
  }
  return hasil.data;
}