// SEMENTARA: hanya untuk uji lokal.
// Ganti dengan middleware autentikasi Friska setelah tersedia.
export function authSementara(req, res, next) {
  const id = Number(req.header("x-user-id"));

  if (!id) {
    return res
      .status(401)
      .json({ success: false, message: "Belum login (x-user-id kosong)" });
  }

  req.user = { id };
  next();
}