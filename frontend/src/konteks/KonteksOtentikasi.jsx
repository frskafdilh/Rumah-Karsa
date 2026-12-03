import { createContext, useContext, useEffect, useState } from 'react'
import { klienSupabase } from '../konfigurasi/klienSupabase'

const KonteksOtentikasi = createContext(null)

export const PenyediaOtentikasi = ({ anak }) => {
  const [pengguna, setPengguna] = useState(null)
  const [sedangMuat, setSedangMuat] = useState(true)

  useEffect(() => {
    if (!klienSupabase) {
      setSedangMuat(false)
      return
    }

    klienSupabase.auth.getSession().then(({ data: { session } }) => {
      setPengguna(session?.user ?? null)
      setSedangMuat(false)
    })

    const { data: { subscription } } = klienSupabase.auth.onAuthStateChange((_event, session) => {
      setPengguna(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fungsiMasuk = async (surel, kataSandi) => {
    if (!klienSupabase) throw new Error('Supabase belum dikonfigurasi')
    const { data, error } = await klienSupabase.auth.signInWithPassword({
      email: surel,
      password: kataSandi,
    })
    if (error) throw error
    return data
  }

  const fungsiDaftar = async (surel, kataSandi, namaLengkap) => {
    if (!klienSupabase) throw new Error('Supabase belum dikonfigurasi')
    const { data, error } = await klienSupabase.auth.signUp({
      email: surel,
      password: kataSandi,
      options: { data: { nama_lengkap: namaLengkap } },
    })
    if (error) throw error
    return data
  }

  const fungsiKeluar = async () => {
    if (klienSupabase) await klienSupabase.auth.signOut()
    setPengguna(null)
  }

  return (
    <KonteksOtentikasi.Provider value={{ pengguna, sedangMuat, fungsiMasuk, fungsiDaftar, fungsiKeluar }}>
      {anak}
    </KonteksOtentikasi.Provider>
  )
}

export const gunakanOtentikasi = () => useContext(KonteksOtentikasi)