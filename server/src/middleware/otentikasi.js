import jwt from "jsonwebtoken";

export function wajibMasuk(req, res, next) {
  const [skema, token] = (req.headers.authorization || "").split(" ");
  if (skema !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Token tidak ada" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.pengguna = { id_pengguna: payload.sub, peran: payload.peran };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Token tidak valid atau kedaluwarsa" });
  }
}

export function wajibPeran(...diizinkan) {
  return (req, res, next) => {
    if (!req.pengguna || !diizinkan.includes(req.pengguna.peran)) {
      return res.status(403).json({ success: false, message: "Tidak punya hak akses" });
    }
    return next();
  };
}