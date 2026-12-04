import { createContext, useContext, useEffect, useState } from 'react'

const KonteksOtentikasi = createContext(null)

const URL_API = 'http://localhost:5000'
const KUNCI_TOKEN = 'rk_token'
const KUNCI_PENGGUNA = 'rk_pengguna'

function tokenMasihBerlaku(token) {
  try {
    const bagian = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(bagian))
    return typeof exp === 'number' && exp * 1000 > Date.now()
  } catch {
    return false
  }
}

function simpanSesi(token, pengguna) {
  localStorage.setItem(KUNCI_TOKEN, token)
  localStorage.setItem(KUNCI_PENGGUNA, JSON.stringify(pengguna))
}

function hapusSesi() {
  localStorage.removeItem(KUNCI_TOKEN)
  localStorage.removeItem(KUNCI_PENGGUNA)
}

function bentukPengguna(p) {
  return { ...p, user_metadata: { nama_lengkap: p.nama } }
}

async function panggilApi(alamat, badan) {
  let respons
  try {
    respons = await fetch(`${URL_API}${alamat}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: badan ? JSON.stringify(badan) : undefined,
    })
  } catch {
    throw new Error('Tidak bisa terhubung ke server')
  }
  const hasil = await respons.json().catch(() => null)
  if (!respons.ok || !hasil?.success) {
    const galat = new Error(hasil?.message || 'Terjadi kesalahan')
    galat.errors = hasil?.errors
    throw galat
  }
  return hasil.data
}

export const PenyediaOtentikasi = ({ children: anak }) => {
  const [pengguna, setPengguna] = useState(null)
  const [token, setToken] = useState(null)
  const [sedangMuat, setSedangMuat] = useState(true)

  useEffect(() => {
    try {
      const tokenTersimpan = localStorage.getItem(KUNCI_TOKEN)
      const penggunaTersimpan = JSON.parse(localStorage.getItem(KUNCI_PENGGUNA))
      if (tokenTersimpan && penggunaTersimpan && tokenMasihBerlaku(tokenTersimpan)) {
        setToken(tokenTersimpan)
        setPengguna(bentukPengguna(penggunaTersimpan))
      } else {
        hapusSesi()
      }
    } catch {
      hapusSesi()
    }
    setSedangMuat(false)
  }, [])

  const mulaiSesi = (data) => {
    simpanSesi(data.token, data.pengguna)
    setToken(data.token)
    setPengguna(bentukPengguna(data.pengguna))
  }

  const fungsiMasuk = async (surel, kataSandi) => {
    const data = await panggilApi('/api/masuk', { email: surel, kata_sandi: kataSandi })
    mulaiSesi(data)
    return data
  }

  const fungsiDaftar = async (surel, kataSandi, namaLengkap) => {
    const data = await panggilApi('/api/daftar', {
      nama: namaLengkap,
      email: surel,
      kata_sandi: kataSandi,
    })
    mulaiSesi(data) 
    return data
  }

  const fungsiKeluar = async () => {
    try {
      await panggilApi('/api/keluar')
    } catch {
      
    }
    hapusSesi()
    setToken(null)
    setPengguna(null)
  }

  return (
    <KonteksOtentikasi.Provider
      value={{ pengguna, token, sedangMuat, fungsiMasuk, fungsiDaftar, fungsiKeluar }}
    >
      {anak}
    </KonteksOtentikasi.Provider>
  )
}

export const gunakanOtentikasi = () => useContext(KonteksOtentikasi)