import { Navigate, useLocation } from 'react-router-dom'
import { gunakanOtentikasi } from '../services/KonteksOtentikasi.jsx'

export default function RuteTerlindungi({ children, peran }) {
  const { pengguna, sedangMuat } = gunakanOtentikasi()
  const lokasi = useLocation()

  if (sedangMuat) return null

  if (!pengguna) {
    return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname }} />
  }

  if (peran && !peran.includes(pengguna.peran)) {
    return <Navigate to="/" replace />
  }

  return children
}