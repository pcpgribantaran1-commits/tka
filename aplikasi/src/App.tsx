import React, { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

function buatToken() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

const TANGGAL_BINDO_PAKET_1 = '2026-12-13'
const TANGGAL_MTK_PAKET_1 = '2026-12-13'
const BATAS_PELANGGARAN_ANTI_CONTEK = 3

function TeksTetap({
  teks,
  as: Tag = 'span',
  style
}: {
  teks: string
  as?: 'h1' | 'strong' | 'small' | 'span' | 'div'
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (el.textContent !== teks) {
      el.textContent = teks
    }

    const observer = new MutationObserver(() => {
      if (el.textContent !== teks) {
        el.textContent = teks
      }
    })

    observer.observe(el, {
      characterData: true,
      childList: true,
      subtree: true
    })

    return () => observer.disconnect()
  }, [teks])

  return (
    <Tag
      ref={ref as any}
      className="notranslate"
      translate="no"
      style={style}
    >
      {teks}
    </Tag>
  )
}

function getTanggalWib(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date())

    const year = parts.find(p => p.type === 'year')?.value || ''
    const month = parts.find(p => p.type === 'month')?.value || ''
    const day = parts.find(p => p.type === 'day')?.value || ''
    if (year && month && day) {
      return `${year}-${month}-${day}`
    }
  } catch {
    // fallback ke waktu lokal jika Intl tidak mendukung zona waktu
  }

  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getInfoJadwalMapel(namaMapel: string): {
  diizinkan: boolean
  tanggalWajib: string
  labelTanggal: string
  pesan: string
} {
  const hariIniWib = getTanggalWib()

  if (namaMapel === 'Bahasa Indonesia - SD Sederajat (Paket 1)') {
    const labelTanggal = '13 Desember 2026'
    const diizinkan = hariIniWib === TANGGAL_BINDO_PAKET_1
    return {
      diizinkan,
      tanggalWajib: TANGGAL_BINDO_PAKET_1,
      labelTanggal,
      pesan: `Mata pelajaran "Bahasa Indonesia - SD Sederajat (Paket 1)" hanya dapat dikerjakan pada tanggal ${labelTanggal}. Di luar tanggal tersebut aplikasi tidak dapat dikerjakan.`
    }
  }

  if (namaMapel === 'Matematika - SD Sederajat (Paket 1)') {
    const labelTanggal = '13 Desember 2026'
    const diizinkan = hariIniWib === TANGGAL_MTK_PAKET_1
    return {
      diizinkan,
      tanggalWajib: TANGGAL_MTK_PAKET_1,
      labelTanggal,
      pesan: `Mata pelajaran "Matematika - SD Sederajat (Paket 1)" hanya dapat dikerjakan pada tanggal ${labelTanggal}. Di luar tanggal tersebut aplikasi tidak dapat dikerjakan.`
    }
  }

  return {
    diizinkan: false,
    tanggalWajib: '',
    labelTanggal: '-',
    pesan: 'Pilihan kosong atau tidak tersedia untuk soal saat ini.'
  }
}

const ASSET_CACHE = new Map<string, string>()

function resolveAssetUrl(rawPath?: string): string {
  if (!rawPath) return ''
  if (ASSET_CACHE.has(rawPath)) {
    return ASSET_CACHE.get(rawPath)!
  }
  if (/^https?:\/\//i.test(rawPath)) {
    ASSET_CACHE.set(rawPath, rawPath)
    return rawPath
  }
  const clean = rawPath.replace(/^\.?\//, '').replace(/^public\//i, '')
  const base = import.meta.env.BASE_URL || '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  const resolved = `${normalizedBase}${encodeURI(clean)}`
  ASSET_CACHE.set(rawPath, resolved)
  return resolved
}

const KEY_ANTREAN_NILAI = 'sas1_kelas6_antrean_nilai_v1'
const KEY_SESI_UJIAN = 'sas1_kelas6_sesi_ujian_v1'
const KEY_SUDAH_SELESAI = 'try_out_tka1_sudah_selesai_v1'
const URL_APPS_SCRIPT =
  'https://script.google.com/macros/s/AKfycbzwucydtB5KMls--0ZNC4pkN_u_GPX5h9KwjTd8BpL78QejyWDuPrzsMT2PXfhN0MKO/exec'

const DAFTAR_SD_24 = [
  'SDN BANTARAN 1',
  'SDN BANTARAN 2',
  'SDN BANTARAN 3',
  'SDN LEGUNDI 1',
  'SDN LEGUNDI 2',
  'SDN KARANGANYAR 1',
  'SDN KARANGANYAR 2',
  'SDN PATOKAN 1',
  'SDN PATOKAN 3',
  'SDN BESUK 1',
  'SDN BESUK 2',
  'SDN TEMPURAN',
  'SD ISLAM',
  'SDN KRAMATAGUNG 1',
  'SDN KRAMATAGUNG 3',
  'SDN KROPAK 1',
  'SDN KROPAK 2',
  'SD UNGGULAN',
  'SDN KEDUNGREJO 1',
  'SDN KEDUNGREJO 2',
  'SDN KEDUNGREJO 3',
  'SDN KEDUNGREJO 4',
  'SDN GUNUNG TUGEL 1',
  'SDN GUNUNG TUGEL 2'
]

const LEMBAGA_TERKUNCI = ['SDN KROPAK 1']

function cekLembagaTerkunci(namaLembaga: string): boolean {
  const bersih = String(namaLembaga || '').trim().toUpperCase()
  return LEMBAGA_TERKUNCI.some(item => item.toUpperCase() === bersih)
}

const NOMOR_BINDO_GAMBAR_SCROLL_PENUH = [20, 24, 26, 29, 30, 31, 32, 33, 34, 35]

function GambarSoal({
  srcRaw,
  alt,
  maxHeight,
  isBindoGambar1to4,
  fullWidthScroll = false,
  expandFullWidth = false,
  fitInsideBox = false,
  nomorAsli,
  isMtk = false
}: {
  srcRaw: string
  alt: string
  maxHeight: string
  isBindoGambar1to4: boolean
  fullWidthScroll?: boolean
  expandFullWidth?: boolean
  fitInsideBox?: boolean
  nomorAsli?: number
  isMtk?: boolean
}) {
  const [gagalMuat, setGagalMuat] = useState(false)
  const srcUrl = resolveAssetUrl(srcRaw)

  useEffect(() => {
    setGagalMuat(false)
  }, [srcRaw, nomorAsli, isMtk])

  if (!srcUrl || gagalMuat) {
    return null
  }

  const isNomorUtuhBesarScroll = Boolean(
    !isMtk && nomorAsli !== undefined && [20, 29, 30].includes(nomorAsli)
  )
  const isMtkDiperbesar = Boolean(isMtk && nomorAsli === 26)

  return (
    <img
      key={`${srcRaw}-${nomorAsli ?? ''}-${isMtk ? 'mtk' : 'lain'}`}
      src={srcUrl}
      alt={alt}
      loading="eager"
      decoding="async"
      fetchPriority="high"
      onError={() => setGagalMuat(true)}
      style={{
        display: 'block',
        width:
          fitInsideBox || isNomorUtuhBesarScroll || expandFullWidth || isMtkDiperbesar
            ? '100%'
            : 'auto',
        maxWidth: '100%',
        height: fitInsideBox ? '100%' : 'auto',
        maxHeight: fitInsideBox
          ? '100%'
          : isNomorUtuhBesarScroll || expandFullWidth
            ? 'none'
            : isMtkDiperbesar
              ? '380px'
              : maxHeight,
        borderRadius: isBindoGambar1to4 ? '6px' : '8px',
        objectFit: 'contain',
        objectPosition: 'center',
        transform: 'none',
        flexShrink: 0,
        margin: fitInsideBox
          ? '0 auto'
          : isNomorUtuhBesarScroll || fullWidthScroll || expandFullWidth || isMtkDiperbesar
            ? '8px auto 14px auto'
            : '6px auto 8px auto'
      }}
    />
  )
}

function GambarOpsi({ srcRaw, alt }: { srcRaw: string; alt: string }) {
  const [gagalMuat, setGagalMuat] = useState(false)
  const srcUrl = resolveAssetUrl(srcRaw)

  useEffect(() => {
    setGagalMuat(false)
  }, [srcRaw])

  if (!srcUrl || gagalMuat) return null

  return (
    <img
      src={srcUrl}
      alt={alt}
      loading="eager"
      decoding="async"
      fetchPriority="high"
      onError={() => setGagalMuat(true)}
      style={{
        display: 'block',
        maxHeight: '110px',
        maxWidth: '100%',
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        borderRadius: '6px',
        marginTop: '4px'
      }}
    />
  )
}

type Jawaban = {
  [key: number]: any
}

interface PayloadNilai {
  namaPeserta: string
  username: string
  namaLembaga: string
  mapel: string
  skor: number
  jawaban: Jawaban
  waktuKirim?: string
  jumlahPelanggaran?: number
}

interface RekamanSelesai {
  kunci: string
  namaPeserta: string
  username: string
  namaLembaga: string
  mapel: string
  skor: number
  jawaban: Jawaban
  waktuSelesai: string
}

function buatKunciPesertaMapel(
  username: string,
  namaLembaga: string,
  namaPeserta: string,
  mapel: string
): string {
  const u = String(username || '').trim().toLowerCase()
  const l = String(namaLembaga || '').trim().toLowerCase()
  const n = String(namaPeserta || '').trim().toLowerCase()
  const m = String(mapel || '').trim().toLowerCase()
  const identitasUtama = u || n
  return `${l}::${identitasUtama}::${m}`
}

function bacaDaftarSelesai(): Record<string, RekamanSelesai> {
  try {
    const raw = localStorage.getItem(KEY_SUDAH_SELESAI)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function simpanRekamanSelesai(rekaman: RekamanSelesai) {
  try {
    const semua = bacaDaftarSelesai()
    semua[rekaman.kunci] = rekaman
    localStorage.setItem(KEY_SUDAH_SELESAI, JSON.stringify(semua))
  } catch {
    // abaikan jika storage penuh
  }
}

function cariRekamanSelesai(
  username: string,
  namaLembaga: string,
  namaPeserta: string,
  mapel: string
): RekamanSelesai | null {
  const semua = bacaDaftarSelesai()
  const kunciUtama = buatKunciPesertaMapel(username, namaLembaga, namaPeserta, mapel)
  if (semua[kunciUtama]) {
    return semua[kunciUtama]
  }
  const kunciNama = buatKunciPesertaMapel('', namaLembaga, namaPeserta, mapel)
  if (namaPeserta.trim() && semua[kunciNama]) {
    return semua[kunciNama]
  }
  return null
}

function bacaAntreanNilai(): PayloadNilai[] {
  try {
    const raw = localStorage.getItem(KEY_ANTREAN_NILAI)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function simpanAntreanNilai(daftar: PayloadNilai[]) {
  try {
    localStorage.setItem(KEY_ANTREAN_NILAI, JSON.stringify(daftar))
  } catch {
    // abaikan jika storage penuh
  }
}

type TipeSoal = 'pg' | 'pgk' | 'tabel' | 'jodoh' | 'isian' | 'uraian'

interface OpsiItem {
  kode: string
  teks: string
  gambar?: string
}

interface DataSoal {
  nomorAsli: number
  nomor: number
  tipe: TipeSoal
  bacaanJudul?: string
  bacaanTeks?: string[]
  bacaanList?: string[]
  bacaanTabel?: { headers: string[]; rows: string[][] }
  bacaanTeksBawah?: string[]
  bacaanGambar?: string
  pertanyaan: string
  pertanyaanList?: string[]
  pertanyaanPenutup?: string
  petunjuk?: string
  opsi?: OpsiItem[]
  kolomTabel?: [string, string]
  barisTabel?: string[]
  kolomKiri?: { nomor: number; teks: string }[]
  kolomKanan?: { kode: string; teks: string }[]
  placeholderIsian?: string
  kunciText: string
  kunciTeksReviu?: string
  kunciKodePg?: string
  kunciKodePgk?: string[]
  kunciTabel?: string[]
  kunciIsianList?: string[]
}

function hitungPoinSoalBerkeadilan(soal: DataSoal, jawabSiswa: any): number {
  if (jawabSiswa === undefined || jawabSiswa === null) return 0

  if (soal.tipe === 'pg') {
    return soal.kunciKodePg && jawabSiswa === soal.kunciKodePg ? 1 : 0
  }

  if (soal.tipe === 'pgk' && Array.isArray(jawabSiswa)) {
    const unikPilihan = Array.from(new Set(jawabSiswa.map((k: string) => String(k).trim())))
    if (unikPilihan.length === 0) return 0

    const kunciBenar = soal.kunciKodePgk || []
    const totalBenarSeharusnya = Math.max(kunciBenar.length, 1)

    let jumlahBenarDipilih = 0
    let jumlahSalahDipilih = 0

    unikPilihan.forEach(kode => {
      if (kunciBenar.includes(kode)) {
        jumlahBenarDipilih += 1
      } else {
        jumlahSalahDipilih += 1
      }
    })

    const poinKotor = (jumlahBenarDipilih - jumlahSalahDipilih * 0.5) / totalBenarSeharusnya
    return Math.min(1, Math.max(0, poinKotor))
  }

  if (soal.tipe === 'tabel' && typeof jawabSiswa === 'object') {
    const kunciList = soal.kunciTabel || []
    const totalBaris = Math.max(soal.barisTabel?.length || kunciList.length, 1)
    let barisBenar = 0

    kunciList.forEach((kunciBaris, idx) => {
      const pilihanBaris = jawabSiswa[idx + 1]
      if (
        pilihanBaris &&
        String(pilihanBaris).trim().toLowerCase() ===
          String(kunciBaris).trim().toLowerCase()
      ) {
        barisBenar += 1
      }
    })

    return Math.min(1, Math.max(0, barisBenar / totalBaris))
  }

  if (soal.tipe === 'jodoh' && typeof jawabSiswa === 'object') {
    const kunciList = soal.kunciTabel || []
    const totalPasangan = Math.max(soal.kolomKiri?.length || kunciList.length, 1)
    let pasanganBenar = 0

    kunciList.forEach((kunciKode, idx) => {
      const pilihanSiswa = jawabSiswa[idx + 1]
      if (
        pilihanSiswa &&
        String(pilihanSiswa).trim().toUpperCase() ===
          String(kunciKode).trim().toUpperCase()
      ) {
        pasanganBenar += 1
      }
    })

    return Math.min(1, Math.max(0, pasanganBenar / totalPasangan))
  }

  if (soal.tipe === 'isian' || soal.tipe === 'uraian') {
    if (typeof jawabSiswa !== 'string' || jawabSiswa.trim().length === 0) return 0
    if (!soal.kunciIsianList || soal.kunciIsianList.length === 0) return 1

    const bersih = jawabSiswa.trim().toLowerCase()
    const cocok = soal.kunciIsianList.some(k => {
      const target = k.toLowerCase().trim()
      return bersih === target || bersih.includes(target)
    })
    return cocok ? 1 : 0
  }

  return 0
}

interface GarisKoordinat {
  nomorKiri: number
  kodeKanan: string
  x1: number
  y1: number
  x2: number
  y2: number
  warna: string
}

const WARNA_GARIS = ['#1d4ed8', '#059669', '#d97706', '#7c3aed', '#db2777']

function PanelMenjodohkanTarikGaris({
  nomorSoal,
  kolomKiri,
  kolomKanan,
  nilaiJawaban,
  onPilihPasangan
}: {
  nomorSoal: number
  kolomKiri: { nomor: number; teks: string }[]
  kolomKanan: { kode: string; teks: string }[]
  nilaiJawaban: Record<number, string> | undefined
  onPilihPasangan: (barisKiri: number, kodeKanan: string) => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const kiriRefs = useRef<Record<number, HTMLDivElement | null>>({})
  const kananRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const pasanganAktif: Record<number, string> = nilaiJawaban || {}

  const [garisTersimpan, setGarisTersimpan] = useState<GarisKoordinat[]>([])
  const [aktifMulai, setAktifMulai] = useState<number | null>(null)
  const [titikAwal, setTitikAwal] = useState<{ x: number; y: number } | null>(null)
  const [titikSekarang, setTitikSekarang] = useState<{ x: number; y: number } | null>(null)
  const [hoverKanan, setHoverKanan] = useState<string | null>(null)

  const hitungUlangGaris = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    const rectContainer = container.getBoundingClientRect()
    const hasil: GarisKoordinat[] = []

    kolomKiri.forEach((kiri, idx) => {
      const kodeKanan = pasanganAktif[kiri.nomor]
      if (!kodeKanan) return

      const elKiri = kiriRefs.current[kiri.nomor]
      const elKanan = kananRefs.current[kodeKanan]
      if (!elKiri || !elKanan) return

      const rectKiri = elKiri.getBoundingClientRect()
      const rectKanan = elKanan.getBoundingClientRect()

      const x1 = rectKiri.right - rectContainer.left
      const y1 = rectKiri.top + rectKiri.height / 2 - rectContainer.top
      const x2 = rectKanan.left - rectContainer.left
      const y2 = rectKanan.top + rectKanan.height / 2 - rectContainer.top

      hasil.push({
        nomorKiri: kiri.nomor,
        kodeKanan,
        x1,
        y1,
        x2,
        y2,
        warna: WARNA_GARIS[idx % WARNA_GARIS.length]
      })
    })

    setGarisTersimpan(hasil)
  }, [kolomKiri, pasanganAktif])

  useEffect(() => {
    hitungUlangGaris()
    window.addEventListener('resize', hitungUlangGaris)
    return () => window.removeEventListener('resize', hitungUlangGaris)
  }, [hitungUlangGaris, nomorSoal])

  const mulaiTarikDariKiri = (nomorKiri: number, e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation()
    const container = containerRef.current
    const elKiri = kiriRefs.current[nomorKiri]
    if (!container || !elKiri) return

    elKiri.setPointerCapture(e.pointerId)
    const rectContainer = container.getBoundingClientRect()
    const rectKiri = elKiri.getBoundingClientRect()

    const startX = rectKiri.right - rectContainer.left
    const startY = rectKiri.top + rectKiri.height / 2 - rectContainer.top

    setAktifMulai(nomorKiri)
    setTitikAwal({ x: startX, y: startY })
    setTitikSekarang({
      x: e.clientX - rectContainer.left,
      y: e.clientY - rectContainer.top
    })
  }

  const gerakPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (aktifMulai === null || !containerRef.current) return
    const rectContainer = containerRef.current.getBoundingClientRect()
    const currX = e.clientX - rectContainer.left
    const currY = e.clientY - rectContainer.top

    setTitikSekarang({ x: currX, y: currY })

    let ditemukan: string | null = null
    for (const kanan of kolomKanan) {
      const elKanan = kananRefs.current[kanan.kode]
      if (!elKanan) continue
      const r = elKanan.getBoundingClientRect()
      if (
        e.clientX >= r.left - 12 &&
        e.clientX <= r.right + 12 &&
        e.clientY >= r.top - 6 &&
        e.clientY <= r.bottom + 6
      ) {
        ditemukan = kanan.kode
        break
      }
    }
    setHoverKanan(ditemukan)
  }

  const lepasPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (aktifMulai === null) return

    let targetKode = hoverKanan
    if (!targetKode) {
      for (const kanan of kolomKanan) {
        const elKanan = kananRefs.current[kanan.kode]
        if (!elKanan) continue
        const r = elKanan.getBoundingClientRect()
        if (
          e.clientX >= r.left - 16 &&
          e.clientX <= r.right + 16 &&
          e.clientY >= r.top - 8 &&
          e.clientY <= r.bottom + 8
        ) {
          targetKode = kanan.kode
          break
        }
      }
    }

    if (targetKode) {
      onPilihPasangan(aktifMulai, targetKode)
    }

    setAktifMulai(null)
    setTitikAwal(null)
    setTitikSekarang(null)
    setHoverKanan(null)
    requestAnimationFrame(hitungUlangGaris)
  }

  const klikItemKiri = (nomorKiri: number) => {
    if (aktifMulai === nomorKiri) {
      setAktifMulai(null)
      setTitikAwal(null)
      setTitikSekarang(null)
      return
    }
    const container = containerRef.current
    const elKiri = kiriRefs.current[nomorKiri]
    if (!container || !elKiri) return
    const rectContainer = container.getBoundingClientRect()
    const rectKiri = elKiri.getBoundingClientRect()

    setAktifMulai(nomorKiri)
    setTitikAwal({
      x: rectKiri.right - rectContainer.left,
      y: rectKiri.top + rectKiri.height / 2 - rectContainer.top
    })
    setTitikSekarang({
      x: rectKiri.right - rectContainer.left + 40,
      y: rectKiri.top + rectKiri.height / 2 - rectContainer.top
    })
  }

  const klikItemKanan = (kodeKanan: string) => {
    if (aktifMulai !== null) {
      onPilihPasangan(aktifMulai, kodeKanan)
      setAktifMulai(null)
      setTitikAwal(null)
      setTitikSekarang(null)
      setHoverKanan(null)
      requestAnimationFrame(hitungUlangGaris)
    }
  }

  const hapusPasanganKiri = (nomorKiri: number, e: React.MouseEvent) => {
    e.stopPropagation()
    onPilihPasangan(nomorKiri, '')
    requestAnimationFrame(hitungUlangGaris)
  }

  const buatPathKurva = (x1: number, y1: number, x2: number, y2: number) => {
    const dx = Math.max(40, Math.abs(x2 - x1) * 0.45)
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
  }

  return (
    <div style={{ marginTop: '10px', userSelect: 'none' }}>
      <div
        style={{
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          color: '#1e40af',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '1em',
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }}
      >
        <span>
          <strong>ⓘ</strong> Tarik garis dari titik di <strong>Kolom A</strong> ke <strong>Kolom B</strong> (atau klik Kolom A lalu klik Kolom B).
        </span>
      </div>

      <div
        ref={containerRef}
        onPointerMove={gerakPointer}
        onPointerUp={lepasPointer}
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: '1fr 1.35fr',
          gap: '28px',
          alignItems: 'start'
        }}
      >
        <svg
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 3,
            overflow: 'visible'
          }}
        >
          {garisTersimpan.map(g => (
            <g key={`${g.nomorKiri}-${g.kodeKanan}`}>
              <path
                d={buatPathKurva(g.x1, g.y1, g.x2, g.y2)}
                fill="none"
                stroke={g.warna}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={g.x1} cy={g.y1} r={5} fill={g.warna} />
              <circle cx={g.x2} cy={g.y2} r={5} fill={g.warna} />
            </g>
          ))}

          {aktifMulai !== null && titikAwal && titikSekarang && (
            <g>
              <path
                d={buatPathKurva(titikAwal.x, titikAwal.y, titikSekarang.x, titikSekarang.y)}
                fill="none"
                stroke="#2563eb"
                strokeWidth={3}
                strokeDasharray="6 4"
                strokeLinecap="round"
              />
              <circle cx={titikAwal.x} cy={titikAwal.y} r={6} fill="#2563eb" />
              <circle cx={titikSekarang.x} cy={titikSekarang.y} r={5} fill="#2563eb" />
            </g>
          )}
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative', zIndex: 2 }}>
          <div
            style={{
              background: '#1d63a5',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1em',
              textAlign: 'center',
              padding: '9px 12px',
              borderRadius: '8px'
            }}
          >
            Kolom A (Pernyataan)
          </div>

          {kolomKiri.map((kiri, idx) => {
            const terhubungKe = pasanganAktif[kiri.nomor]
            const sedangDipilih = aktifMulai === kiri.nomor
            const warnaItem = WARNA_GARIS[idx % WARNA_GARIS.length]

            return (
              <div
                key={kiri.nomor}
                ref={el => {
                  kiriRefs.current[kiri.nomor] = el
                }}
                onClick={() => klikItemKiri(kiri.nomor)}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '13px 16px 13px 14px',
                  borderRadius: '10px',
                  border: sedangDipilih
                    ? '2px solid #2563eb'
                    : terhubungKe
                      ? `2px solid ${warnaItem}`
                      : '1px solid #cbd5e1',
                  background: sedangDipilih ? '#eff6ff' : '#f8fafc',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ fontSize: '1em', color: '#0f172a', lineHeight: 1.4 }}>
                  <strong style={{ marginRight: '8px' }}>{kiri.nomor}.</strong>
                  <span>{kiri.teks}</span>
                  {terhubungKe && (
                    <span
                      style={{
                        marginLeft: '8px',
                        fontSize: '1em',
                        fontWeight: 700,
                        color: warnaItem,
                        background: '#ffffff',
                        border: `1px solid ${warnaItem}`,
                        borderRadius: '999px',
                        padding: '1px 7px'
                      }}
                    >
                      → {terhubungKe}
                    </span>
                  )}
                </div>

                {terhubungKe && (
                  <button
                    type="button"
                    title="Hapus pasangan"
                    onClick={e => hapusPasanganKiri(kiri.nomor, e)}
                    style={{
                      border: 'none',
                      background: '#fee2e2',
                      color: '#b91c1c',
                      borderRadius: '6px',
                      padding: '2px 7px',
                      fontSize: '1em',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    ×
                  </button>
                )}

                <div
                  onPointerDown={e => mulaiTarikDariKiri(kiri.nomor, e)}
                  title="Tarik garis ke Kolom B"
                  style={{
                    position: 'absolute',
                    right: '-7px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    background: terhubungKe ? warnaItem : '#1d63a5',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 0 1px rgba(15,23,42,0.2)',
                    cursor: 'crosshair',
                    touchAction: 'none',
                    zIndex: 4
                  }}
                />
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative', zIndex: 2 }}>
          <div
            style={{
              background: '#1d63a5',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1em',
              textAlign: 'center',
              padding: '9px 12px',
              borderRadius: '8px'
            }}
          >
            Kolom B (Pasangan Jawaban)
          </div>

          {kolomKanan.map(kanan => {
            const nomorTerhubung = Object.entries(pasanganAktif).find(([, v]) => v === kanan.kode)?.[0]
            const isHover = hoverKanan === kanan.kode

            return (
              <div
                key={kanan.kode}
                ref={el => {
                  kananRefs.current[kanan.kode] = el
                }}
                onClick={() => klikItemKanan(kanan.kode)}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: isHover
                    ? '2px solid #2563eb'
                    : nomorTerhubung
                      ? '2px solid #93c5fd'
                      : '1px solid #cbd5e1',
                  background: isHover ? '#eff6ff' : '#f8fafc',
                  cursor: aktifMulai !== null ? 'pointer' : 'default',
                  transition: 'all 0.15s ease'
                }}
              >
                <strong style={{ fontSize: '1em', color: '#0f172a', minWidth: '18px' }}>
                  {kanan.kode}.
                </strong>
                <span style={{ fontSize: '1em', color: '#1e293b', lineHeight: 1.45, flex: 1 }}>
                  {kanan.teks}
                </span>
                {nomorTerhubung && (
                  <span
                    style={{
                      fontSize: '1em',
                      fontWeight: 700,
                      color: '#1d4ed8',
                      background: '#dbeafe',
                      borderRadius: '6px',
                      padding: '2px 6px'
                    }}
                  >
                    #{nomorTerhubung}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const JUDUL_PENGHIJAUAN = 'KEGIATAN PENGHIJAUAN DI SDN 07 JAKARTA'
const TEKS_PENGHIJAUAN = [
  'Pada hari Jumat, 20 November 2026, siswa kelas VI SDN 07 Jakarta melaksanakan kegiatan penghijauan di lingkungan sekolah. Kegiatan ini dimulai pukul 07.30 WIB dan dipimpin oleh wali kelas.',
  'Sebelum kegiatan dimulai, seluruh siswa berkumpul di halaman sekolah untuk mendapatkan arahan. Mereka dibagi menjadi tiga kelompok. Kelompok pertama bertugas menanam tanaman hias di taman sekolah. Kelompok kedua membersihkan lingkungan dan mengumpulkan sampah. Kelompok ketiga menyiram tanaman yang sudah ditanam sebelumnya.',
  'Setiap kelompok membawa peralatan sesuai tugasnya. Kelompok pertama membawa sekop kecil dan bibit tanaman. Kelompok kedua membawa sapu lidi dan kantong sampah. Sementara itu, kelompok ketiga membawa ember dan alat penyiram tanaman.',
  'Saat kegiatan berlangsung, beberapa siswa menemukan sampah plastik di sekitar taman. Mereka mengumpulkan sampah tersebut dan memasukkannya ke dalam kantong sampah. Sampah kemudian dipisahkan berdasarkan jenisnya agar lebih mudah didaur ulang.',
  'Kegiatan penghijauan berakhir pada pukul 09.30 WIB. Setelah kegiatan selesai, lingkungan sekolah terlihat lebih bersih dan asri. Para siswa merasa senang karena dapat bekerja sama menjaga kebersihan dan keindahan sekolah.'
]

const JUDUL_SEPATU_ADIK = 'SEPATU UNTUK ADIK'
const TEKS_SEPATU_ADIK = [
  'Pagi itu, Dimas melihat adiknya, Lala, duduk termenung di teras rumah. Ternyata, sepatu sekolah Lala sudah rusak. Lala merasa sedih karena takut tidak bisa mengikuti pelajaran olahraga.',
  'Dimas ingin membantu adiknya. Ia kemudian mengumpulkan uang sakunya selama beberapa hari. Namun, uang yang terkumpul belum cukup untuk membeli sepatu baru. Dimas merasa kecewa, tetapi ia tidak menyerah.',
  'Pada hari Minggu, Dimas mendapat ide untuk membuat kerajinan dari kertas bekas dan menjualnya kepada tetangga. Ibu membantu Dimas membuat kerajinan tersebut. Beberapa hari kemudian, hasil penjualannya cukup untuk membeli sepatu baru.',
  'Saat menerima sepatu itu, Lala sangat gembira. Ia memeluk kakaknya sambil mengucapkan terima kasih. Dimas merasa terharu dan bahagia melihat adiknya tersenyum.',
  'Sejak saat itu, Lala semakin rajin belajar. Ia berjanji akan menjaga sepatunya dengan baik. Dimas pun merasa bangga karena dapat membantu adiknya dengan usaha sendiri.'
]

const BACAAN_SEPATU_ADIK_SAMA = {
  bacaanJudul: JUDUL_SEPATU_ADIK,
  bacaanTeks: [...TEKS_SEPATU_ADIK]
}

const TEKS_SAMPAH_PLASTIK = [
  'Sampah plastik menjadi masalah serius bagi lingkungan. Plastik sulit terurai sehingga dapat mencemari tanah, sungai, dan laut. Untuk mengurangi sampah plastik, kita dapat melakukan beberapa hal, seperti mengurangi penggunaan plastik sekali pakai, mendaur ulang sampah plastik, dan membuang sampah pada tempatnya.'
]

const JUDUL_KERJA_BAKTI = 'Kerja Bakti di Sekolah'
const TEKS_KERJA_BAKTI = [
  'Pada hari Jumat, Siti dan teman-teman sekelasnya melaksanakan kegiatan kerja bakti di sekolah. Kegiatan tersebut bertujuan menjaga kebersihan lingkungan sekolah.',
  'Mereka membagi tugas. Siti dan Rina mengumpulkan daun-daun kering. Budi menyapu halaman sekolah, sedangkan Andi mengumpulkan sampah ke dalam kantong plastik.',
  'Setelah halaman bersih, mereka merapikan tanaman di sekitar sekolah. Semua siswa bekerja sama dengan penuh semangat. Mereka merasa senang karena halaman sekolah menjadi bersih, rapi, dan nyaman.'
]

const JUDUL_PETUALANGAN_SUNGAI = 'Petualangan Menjaga Sungai'
const TEKS_PETUALANGAN_SUNGAI = [
  'Pada hari Minggu, Budi dan Siti melihat sungai di dekat desa mereka terlihat kotor. Banyak sampah plastik dan botol bekas mengapung di permukaan sungai.',
  'Budi dan Siti merasa prihatin melihat keadaan tersebut. Mereka memutuskan untuk membersihkan sungai bersama. Mereka menggunakan sarung tangan dan kantong sampah untuk mengumpulkan sampah yang ada di sekitar sungai.',
  'Setelah selesai membersihkan sungai, keadaan sungai menjadi lebih bersih. Air sungai terlihat jernih dan lingkungan di sekitarnya menjadi lebih nyaman.'
]

const TEKS_PAK_RUDI = [
  'Pak Rudi dikenal sebagai seorang wirausahawan yang sangat sukses di desa kami. Usaha kerajinan kayunya kini sudah merambah pasar ekspor. Meskipun sudah kaya raya, ia tidak pernah memamerkan kekayaannya atau bersikap sombong kepada para tetangga. Setiap kali ada warga yang datang meminta bantuan, ia selalu menyambutnya dengan tangan terbuka dan senyuman ramah. Oleh karena itu, tidak heran jika Pak Rudi menjadi buah bibir di desa ini sebagai sosok yang dermawan dan rendah hati.'
]

const TEKS_BU_SARI = [
  'Menjelang akhir tahun, toko kue milik Bu Sari kebanjiran pesanan. Sejak pagi hingga larut malam, Bu Sari dan para karyawannya harus membanting tulang demi memenuhi semua permintaan pelanggan tepat waktu. Meskipun lelah, Bu Sari tetap menjaga kualitas rasa kuenya agar pelanggan tidak kecewa. Saat pengiriman paket kue ke luar kota mengalami keterlambatan akibat cuaca buruk, sempat ada pelanggan yang marah besar. Namun, Bu Sari menghadapi keluhan tersebut dengan kepala dingin. Ia meminta maaf dengan tulus dan memberikan potongan harga untuk pesanan berikutnya. Berkat sikapnya yang bijaksana dan kerja kerasnya, usaha Bu Sari semakin maju dan dipercaya banyak orang.'
]

const JUDUL_JALAN_PROVINSI = 'Kerusakan Jalan Provinsi dan Risiko Kecelakaan Lalu Lintas'
const TEKS_JALAN_PROVINSI = [
  'Jalan provinsi merupakan infrastruktur vital yang menunjang mobilitas masyarakat serta mendukung berbagai sektor, termasuk ekonomi, pendidikan, dan kesehatan. Namun, di banyak daerah, kondisi jalan yang rusak dan tak kunjung diperbaiki menjadi pemandangan yang umum. Misalnya, lubang menganga dan aspal yang mengelupas. Masalah ini tidak hanya menghambat aktivitas sehari-hari masyarakat, tetapi juga menimbulkan kerugian yang lebih luas.',
  'Kerusakan jalan berdampak pada meningkatnya risiko kecelakaan. Jalan yang berlubang, bergelombang, atau bahkan amblas dapat menjadi penyebab utama kecelakaan lalu lintas. Banyak pengendara yang harus mengubah arah kemudinya secara mendadak untuk menghindari lubang, yang sering kali berujung pada kecelakaan fatal. Pengguna kendaraan roda dua menjadi kelompok yang paling rentan terhadap bahaya ini.'
]

const JUDUL_DOKTER_CILIK = 'Rudi Terpilih Menjadi Dokter Cilik'
const TEKS_DOKTER_CILIK = [
  'Minggu depan adalah pengumuman pemilihan dokter cilik di sekolah Runi dan Rudi. Runi sangat bersemangat, tetapi berbeda dengan Rudi. Ia sama sekali tidak bersemangat karena ia tidak suka bertemu dokter. Rudi ingin menjawab pertanyaan saat tes dengan asal-asalan, tetapi ia tetap mengerjakan dengan jujur. Saat hasil diumumkan, Rudi terkejut karena ia yang terpilih menjadi dokter cilik.',
  'Selama pelatihan dokter cilik, Rudi merasa tidak bersemangat dibandingkan teman yang lainnya. Pada suatu sore, Rudi dan teman-temannya menonton pertandingan sepak bola antarsekolah. Tiba-tiba sahabatnya, Bayu, terjatuh. Rudi pun segera memberi pertolongan pertama. Ia mempraktikkan ilmu yang dipelajarinya saat pelatihan dokter cilik. Teman-teman mengapresiasi keberanian dan kepedulian Rudi. Akhirnya, Rudi menyadari bahwa dengan menjadi dokter cilik, ia dapat membantu teman-temannya.'
]

const TEKS_LAUTAN_PLASTIK = [
  'Lautan mengalami ancaman pemanasan dan menjadi semakin asam karena kita terus memompa lebih banyak CO2 ke atmosfer. Selain itu, lautan juga menghadapi ancaman lain dari manusia, yakni penggunaan plastik. Kehidupan modern saat ini didominasi oleh kemasan makanan berbahan plastik yang diolah dengan teknologi tinggi dan digunakan setiap hari oleh masyarakat. Dalam sebuah laporan telah disebutkan bahwa pada tahun 2050 sampah plastik di laut akan lebih banyak daripada jumlah ikan apabila kecenderungan ini terus berlanjut. Hal tersebut merupakan sebuah ancaman besar.',
  'Dibutuhkan tindakan skala besar untuk berpindah dari kecenderungan tersebut mengingat banyak pihak yang terlibat dalam bidang pekerjaan ini. Masyarakat sektor swasta dan masyarakat sipil perlu mobilisasi untuk menangkap peluang ekonomi lain di luar dari pengelolaan plastik.',
  'Solusi tersebut tidak mudah. Fakta bahwa harga minyak yang rendah mengakibatkan biaya yang dibutuhkan untuk daur ulang plastik jauh lebih mahal daripada memproduksi yang baru. Kondisi lain yang menunjukkan ekonomi di negara berkembang tumbuh lebih besar menjadikan penggunaan plastik juga meningkat. Solusi yang dibutuhkan adalah cara kita menggunakan plastik. Misalnya dengan mengurangi penggunaan plastik dalam kemasan atau menggunakannya kembali sebanyak yang kita bisa.',
  'Produsen plastik juga dapat membantu dalam pengelolaan plastik, seperti memproduksi barang-barang plastik yang dapat digunakan kembali atau beralih ke plastik yang dapat dijadikan kompos. Solusi apa pun akan membawa perubahan besar dalam cara menggunakan produk yang terbuat dari plastik.'
]

const TEKS_CERPEN_SERAGAM = [
  'Hampir 25 tahun lalu kami berpisah karena keluarga saya harus boyongan ke kota tempat kerja Ayah yang baru di luar pulau. Tak satu pun barang tertinggal di rumah lama. Begitu juga dengan sahabatku, kami harus berpisah.',
  'Bertemu dengannya setelah sekian lama, mengingatkan kembali pada pengalaman kami dahulu. Pengalaman yang menjadikan dia, walau tidak setiap waktu, selalu lekat di ingatan saya. Tentu dia mengingatnya pula, bahkan saya yakin rasa yang diidapnya lebih besar efeknya. Karena sebagai seorang sahabat, dia jelas jauh lebih tulus dan setia daripada saya. Tak terasa mata saya mulai berkaca-kaca.',
  'Saat malam itu saya berada di sini, memperhatikannya belajar. Selesai belajar, dia menyuruh saya pulang karena hendak pergi mencari jangkrik. Saya langsung menyatakan ingin ikut, tapi dia keberatan. Ayah dan ibunya pun melarang. Saya sering mendengar cerita mengasyikkan anak-anak beramai-ramai berangkat ke sawah selepas isya untuk mencari jangkrik. Sayang, Ayah tidak pernah membolehkan saya. Tapi malam itu saya nekat dan sahabat saya itu akhirnya tidak kuasa menolak. "Tidak ganti baju?" tanya saya heran begitu dia langsung memimpin untuk berangkat. Itu hari Jumat. Seragam cokelat Pramuka yang dikenakannya sejak pagi masih akan terpakai untuk bersekolah sehari lagi. Dia memang tidak memiliki banyak pakaian hingga seragam sekolah biasa dipakai kapan saja. Tapi memakainya untuk pergi ke sawah mencari jangkrik, rasanya sangat tidak elok.',
  'Saya mengambil alih obor dari tangannya. Rasanya belum terlalu lama kami berada di sana dan bumbung baru terisi beberapa ekor jangkrik ketika tiba-tiba angin berubah perangai. Kaget, pantat obor itu justru saya angkat tinggi-tinggi sehingga minyak mendorong sumbunya terlepas. Api dengan cepat berpindah membakar punggung saya! Terdengar teriakannya sembari melepaskan seragam cokelatnya untuk dipakai menyabet punggung saya. Baju yang saya kenakan habis sepertiganya. Sahabat saya itu tanggap melingkupi tubuh saya dengan seragam cokelatnya melihat saya mulai menangis.',
  'Dan menggigil antara kesakitan dan kedinginan. Sadar saya membutuhkan pertolongan secepatnya, dia menggendong saya lalu berlari sembari membujuk-bujuk saya untuk tetap tenang. Napasnya memburu kelelahan, tapi rasa tanggung jawab yang besar seperti memberinya kekuatan berlipat untuk tetap bersama saya.'
]

const BANK_SOAL_BINDO_PAKET_1: Omit<DataSoal, 'nomor'>[] = [
  {
    nomorAsli: 1,
    tipe: 'pg',
    bacaanJudul: JUDUL_PENGHIJAUAN,
    bacaanTeks: TEKS_PENGHIJAUAN,
    bacaanGambar: 'bindo6-soal-1.png',
    pertanyaan: 'Berdasarkan teks tersebut, pernyataan yang menunjukkan kesesuaian antara waktu pelaksanaan dan kegiatan adalah ....',
    opsi: [
      { kode: 'A', teks: 'A. Kegiatan dimulai pukul 09.30 WIB dan berakhir pukul 07.30 WIB.' },
      { kode: 'B', teks: 'B. Kegiatan dimulai pukul 07.30 WIB dan berakhir pukul 09.30 WIB.' },
      { kode: 'C', teks: 'C. Kegiatan dimulai pukul 08.00 WIB dan berakhir pukul 10.00 WIB.' },
      { kode: 'D', teks: 'D. Kegiatan dimulai pukul 07.00 WIB dan berakhir pukul 09.00 WIB.' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 2,
    tipe: 'pgk',
    bacaanJudul: JUDUL_PENGHIJAUAN,
    bacaanTeks: TEKS_PENGHIJAUAN,
    bacaanGambar: 'bindo6-soal-2.png',
    pertanyaan: 'Pernyataan yang menunjukkan kesesuaian antara kelompok, tugas, dan peralatan adalah ....',
    petunjuk: 'Pilihlah semua jawaban yang benar! Jawaban benar lebih dari satu.',
    opsi: [
      { kode: 'A', teks: 'Kelompok pertama membawa sekop kecil dan bibit tanaman.' },
      { kode: 'B', teks: 'Kelompok kedua membawa ember dan alat penyiram tanaman.' },
      { kode: 'C', teks: 'Kelompok ketiga bertugas menyiram tanaman yang sudah ditanam.' },
      { kode: 'D', teks: 'Kelompok kedua bertugas menanam tanaman hias.' }
    ],
    kunciKodePgk: ['A', 'C'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 3,
    tipe: 'tabel',
    bacaanJudul: 'Berkunjung ke Kebun Kakek dan Taman Satwa',
    bacaanTeks: [
      'Di halaman belakang rumah Kakek tumbuh sebatang pohon mangga yang rindang dan berbuah manis. Di dekat pagar kebun, mekar pula bunga melati berwarna putih yang harum semerbak.',
      'Sore harinya, Raka diajak Ayah berkunjung ke taman satwa di dekat kota. Di sana Raka melihat seekor hewan buas bernama singa yang sedang beristirahat di bawah bayangan batu.',
      'Saat pulang ke rumah Kakek, Raka membantu merapikan gundukan tanah di kebun menggunakan alat pertanian berupa cangkul.'
    ],
    bacaanGambar: 'bindo6-soal-3.png',
    pertanyaan: 'Tentukan apakah pernyataan-pernyataan di bawah ini Benar atau Salah berkaitan dengan konsep kosakata umum dan khusus dari teks tersebut!',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Kata "pohon" adalah kata umum yang mencakup kata khusus berupa "mangga"',
      'Kata "melati" adalah kata umum yang mencakup kata khusus berupa "bunga"',
      'Kata "hewan" adalah kata umum yang mencakup kata khusus berupa "singa"',
      'Kata "cangkul" adalah kata umum yang mencakup kata khusus berupa "alat"'
    ],
    kunciTabel: ['Benar', 'Salah', 'Benar', 'Salah'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 4,
    tipe: 'pg',
    bacaanGambar: 'bindo6-soal-4.png',
    pertanyaan: 'Objek yang dimaksud pada kutipan teks fiksi tersebut adalah ....',
    opsi: [
      { kode: 'A', teks: 'A. jam dinding tua' },
      { kode: 'B', teks: 'B. kotak musik ajaib' },
      { kode: 'C', teks: 'C. lemari pakaian kayu' },
      { kode: 'D', teks: 'D. radio saku modern' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 5,
    tipe: 'tabel',
    bacaanJudul: JUDUL_PENGHIJAUAN,
    bacaanTeks: TEKS_PENGHIJAUAN,
    bacaanGambar: 'bindo6-soal-5.png',
    pertanyaan: 'Berilah tanda centang ( ) pada kolom BENAR atau SALAH berdasarkan isi teks!',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Kegiatan penghijauan dipimpin oleh wali kelas.',
      'Seluruh siswa langsung bekerja tanpa mendapatkan arahan terlebih dahulu.',
      'Sampah dipisahkan berdasarkan jenisnya agar lebih mudah didaur ulang.',
      'Kegiatan penghijauan berlangsung selama tiga jam.'
    ],
    kunciTabel: ['Benar', 'Salah', 'Benar', 'Salah'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 6,
    tipe: 'tabel',
    bacaanJudul: JUDUL_PENGHIJAUAN,
    bacaanTeks: TEKS_PENGHIJAUAN,
    bacaanGambar: 'bindo6-soal-6.png',
    pertanyaan: 'Bacalah setiap pernyataan. Tentukan apakah pernyataan tersebut SESUAI atau TIDAK SESUAI dengan informasi dalam teks!',
    petunjuk: 'Pilih Sesuai atau Tidak Sesuai untuk setiap pernyataan!',
    kolomTabel: ['Sesuai', 'Tidak Sesuai'],
    barisTabel: [
      'Kegiatan penghijauan dilaksanakan pada hari Jumat, 20 November 2026.',
      'Kelompok pertama bertugas menyiram tanaman yang sudah ditanam sebelumnya.',
      'Sampah plastik yang ditemukan siswa dikumpulkan dan dimasukkan ke dalam kantong sampah.',
      'Setelah kegiatan selesai, lingkungan sekolah terlihat lebih bersih dan asri.'
    ],
    kunciTabel: ['Sesuai', 'Tidak Sesuai', 'Sesuai', 'Sesuai'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 7,
    tipe: 'pg',
    ...BACAAN_SEPATU_ADIK_SAMA,
    pertanyaan: 'Mengapa Dimas merasa kecewa ketika mengumpulkan uang untuk membeli sepatu Lala?',
    opsi: [
      { kode: 'A', teks: 'A. Karena Lala tidak mau menerima bantuan.' },
      { kode: 'B', teks: 'B. Karena uang yang terkumpul belum cukup untuk membeli sepatu.' },
      { kode: 'C', teks: 'C. Karena ibu tidak mau membantu membuat kerajinan.' },
      { kode: 'D', teks: 'D. Karena sepatu baru yang dibeli tidak disukai Lala.' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 8,
    tipe: 'pgk',
    ...BACAAN_SEPATU_ADIK_SAMA,
    pertanyaan: 'Pilihlah semua pernyataan yang menunjukkan respons emosional tokoh dalam cerita!',
    petunjuk: 'Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.',
    opsi: [
      { kode: 'A', teks: 'Lala merasa sedih karena sepatunya rusak.' },
      { kode: 'B', teks: 'Dimas merasa kecewa karena uangnya belum cukup.' },
      { kode: 'C', teks: 'Ibu merasa marah ketika membantu Dimas.' },
      { kode: 'D', teks: 'Lala merasa gembira saat menerima sepatu baru.' }
    ],
    kunciKodePgk: ['A', 'B', 'D'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 9,
    tipe: 'tabel',
    ...BACAAN_SEPATU_ADIK_SAMA,
    pertanyaan: 'Berilah tanda centang ( ) pada kolom BENAR atau SALAH berdasarkan cerita!',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Dimas ingin membantu Lala mendapatkan sepatu baru.',
      'Ibu membantu Dimas membuat kerajinan dari kertas bekas.',
      'Lala merasa kecewa ketika menerima sepatu baru.',
      'Dimas merasa bangga karena berhasil membantu adiknya melalui usahanya sendiri.'
    ],
    kunciTabel: ['Benar', 'Benar', 'Salah', 'Benar'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 10,
    tipe: 'tabel',
    ...BACAAN_SEPATU_ADIK_SAMA,
    pertanyaan: 'Bacalah setiap pernyataan, kemudian tentukan apakah sesuai atau tidak sesuai dengan isi cerita!',
    petunjuk: 'Pilih Sesuai atau Tidak Sesuai untuk setiap pernyataan!',
    kolomTabel: ['Sesuai', 'Tidak Sesuai'],
    barisTabel: [
      'Lala merasa sedih karena sepatu sekolahnya rusak.',
      'Dimas merasa putus asa dan berhenti berusaha ketika uangnya belum cukup.',
      'Lala merasa gembira dan berterima kasih setelah menerima sepatu baru.',
      'Dimas merasa malu karena harus membuat kerajinan untuk membantu adiknya.'
    ],
    kunciTabel: ['Sesuai', 'Tidak Sesuai', 'Sesuai', 'Tidak Sesuai'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 11,
    tipe: 'pg',
    bacaanJudul: 'Sampah Plastik',
    bacaanTeks: TEKS_SAMPAH_PLASTIK,
    bacaanGambar: 'bindo6-soal-11.png',
    pertanyaan: 'Perhatikan informasi berikut!',
    pertanyaanList: [
      '1. Plastik sulit terurai.',
      '2. Plastik dapat mencemari lingkungan.',
      '3. Mengurangi penggunaan plastik sekali pakai.',
      '4. Mendaur ulang sampah plastik.'
    ],
    pertanyaanPenutup: 'Urutan pengelompokan informasi yang tepat dalam bagan adalah ....',
    opsi: [
      { kode: 'A', teks: 'A. Penyebab: 1; Dampak: 2; Cara mengatasi: 3 dan 4.' },
      { kode: 'B', teks: 'B. Penyebab: 2; Dampak: 3; Cara mengatasi: 1 dan 4.' },
      { kode: 'C', teks: 'C. Penyebab: 3; Dampak: 1; Cara mengatasi: 2 dan 4.' },
      { kode: 'D', teks: 'D. Penyebab: 4; Dampak: 2; Cara mengatasi: 1 dan 3.' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 12,
    tipe: 'pg',
    bacaanJudul: JUDUL_KERJA_BAKTI,
    bacaanTeks: TEKS_KERJA_BAKTI,
    bacaanGambar: 'bindo6-soal-12.png',
    pertanyaan: 'Apa tujuan kegiatan kerja bakti yang dilakukan siswa?',
    opsi: [
      { kode: 'A', teks: 'A. Menghias ruang kelas' },
      { kode: 'B', teks: 'B. Menjaga kebersihan lingkungan sekolah' },
      { kode: 'C', teks: 'C. Mempersiapkan perlombaan' },
      { kode: 'D', teks: 'D. Mengadakan pesta sekolah' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 13,
    tipe: 'isian',
    bacaanJudul: JUDUL_PETUALANGAN_SUNGAI,
    bacaanTeks: TEKS_PETUALANGAN_SUNGAI,
    bacaanGambar: 'bindo6-soal-13.png',
    pertanyaan: 'Apa saja jenis sampah yang mengapung di permukaan sungai?....',
    placeholderIsian: 'Ketik jawaban di sini...',
    kunciIsianList: ['plastik', 'botol bekas', 'sampah plastik dan botol bekas'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 14,
    tipe: 'pg',
    bacaanTeks: TEKS_PAK_RUDI,
    bacaanGambar: 'bindo6-soal-14.png',
    pertanyaan: 'Perhatikan kalimat yang dicetak tebal pada teks di atas: "Pak Rudi menjadi buah bibir di desa ini..." Apakah makna ungkapan buah bibir dalam kalimat tersebut?',
    opsi: [
      { kode: 'A', teks: 'A. Bahan pembicaraan atau topik yang sering dibicarakan orang banyak' },
      { kode: 'B', teks: 'B. Orang yang suka memuji kebaikan orang lain di depan umum' },
      { kode: 'C', teks: 'C. Buah tangan yang sering dibawa oleh orang yang baru bepergian' },
      { kode: 'D', teks: 'D. Orang yang menjadi pusat perhatian karena kesombongannya.' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 15,
    tipe: 'pgk',
    bacaanTeks: TEKS_BU_SARI,
    bacaanGambar: 'bindo6-soal-15.png',
    pertanyaan: 'Berdasarkan teks di atas, terdapat dua ungkapan yang dicetak tebal, yaitu membanting tulang dan kepala dingin. Pilihlah dua pernyataan yang paling tepat menjelaskan makna ungkapan tersebut sesuai dengan konteks bacaan! (Jawaban benar lebih dari satu)',
    petunjuk: 'Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.',
    opsi: [
      { kode: 'A', teks: 'A. Ungkapan membanting tulang bermakna bekerja sangat keras dan sungguh-sungguh demi menyelesaikan pekerjaan.' },
      { kode: 'B', teks: 'B. Ungkapan membanting tulang bermakna mengalami kelelahan fisik yang parah hingga jatuh sakit.' },
      { kode: 'C', teks: 'C. Ungkapan kepala dingin bermakna bersikap tenang, sabar, dan tidak mudah terpancing emosi saat menghadapi masalah.' },
      { kode: 'D', teks: 'D. Ungkapan kepala dingin bermakna menunda penyelesaian masalah hingga suasana menjadi lebih baik.' }
    ],
    kunciKodePgk: ['A', 'C'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 16,
    tipe: 'tabel',
    bacaanJudul: JUDUL_JALAN_PROVINSI,
    bacaanTeks: TEKS_JALAN_PROVINSI,
    pertanyaan: 'Tentukan apakah pernyataan tersebut Benar atau Salah berdasarkan bacaan tersebut !',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Ide pokok paragraf pertama adalah kerusakan jalan provinsi',
      'Ide pokok paragraf kedua adalah meningkatnya risiko kecelakaan akibat kerusakan jalan provinsi',
      'Ide pokok paragraf kedua adalah jenis jenis kendaraan yang paling sering mengalami kecelakaan akibat kerusakan jalan'
    ],
    kunciTabel: ['Benar', 'Benar', 'Salah'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 17,
    tipe: 'pg',
    bacaanJudul: JUDUL_DOKTER_CILIK,
    bacaanTeks: TEKS_DOKTER_CILIK,
    pertanyaan: 'Apa amanat yang ingin disampaikan dalam cerita di atas?',
    opsi: [
      { kode: 'A', teks: 'A. Mempelajari hal baru tidak pernah sia-sia' },
      { kode: 'B', teks: 'B. Bersemangatlah melakukan hal-hal yang bermanfaat' },
      { kode: 'C', teks: 'C. Jangan pernah takut sebelum mencoba' },
      { kode: 'D', teks: 'D. Mengikuti hal baru merupakan hal yang membosankan' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 18,
    tipe: 'tabel',
    bacaanGambar: 'bindo6-soal-18.png',
    pertanyaan: 'Tentukan apakah pernyataan tersebut Benar atau Salah berdasarkan bacaan tersebut!',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Kegiatan penghijauan dilaksanakan pada hari Senin pukul 07.00 dan berakhir pukul 09.30',
      'Jumlah bibit pohon yang ditanam adalah 15 bibit.',
      'Bibit pohon yang ditanam terdiri atas pohon mangga, jambu, dan ketapang.',
      'Ikhtisar yang tepat hanya memuat nama-nama siswa tanpa menjelaskan kegiatan penghijauan.'
    ],
    kunciTabel: ['Benar', 'Benar', 'Benar', 'Salah'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 19,
    tipe: 'pg',
    bacaanTeks: [
      'Bacalah kutipan teks informasi berikut!',
      'Benda langit ini merupakan satelit alami Bumi yang tidak memancarkan cahaya sendiri, melainkan memantulkan cahaya Matahari. Permukaannya dipenuhi kawah akibat tumbukan meteorit dan memengaruhi pasang surut air laut di Bumi.',
      'Perhatikan pernyataan berikut :'
    ],
    bacaanList: [
      '(1) Objek yang dimaksud adalah Bulan.',
      '(2) Objek tersebut termasuk bintang yang menghasilkan cahaya sendiri.',
      '(3) Objek tersebut memiliki kawah dan memengaruhi pasang surut air laut.',
      '(4) Objek tersebut adalah planet terbesar di tata surya.'
    ],
    bacaanGambar: 'bindo6-soal-19.png',
    pertanyaan: 'Berdasarkan kosakata dalam teks nonfiksi tersebut, pernyataan yang tepat mengenai objek yang dimaksud adalah',
    opsi: [
      { kode: 'A', teks: 'A. (1) dan (2)' },
      { kode: 'B', teks: 'B. (1) dan (3)' },
      { kode: 'C', teks: 'C. (1) dan (4)' },
      { kode: 'D', teks: 'D. (2) dan (3)' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 20,
    tipe: 'tabel',
    bacaanGambar: 'bindo6-soal-20.png',
    pertanyaan: 'Perhatikan tabel kosakata yang menggambarkan sebuah kendaraan/alat transportasi berikut! Berilah tanda centang (✔) pada kolom Teks Fiksi atau Teks Nonfiksi sesuai asal kosakata objek tersebut!',
    petunjuk: 'Pilih Teks Fiksi atau Teks Nonfiksi untuk setiap baris!',
    kolomTabel: ['Teks Fiksi', 'Teks Nonfiksi'],
    barisTabel: [
      'kereta kencana bersayap emas yang ditarik kuda terbang',
      'lokomotif bertenaga diesel yang melaju di atas rel baja',
      'permadani terbang bermotif bintang yang melayang di atas awan',
      'pesawat terbang dengan sayap aerodinamis dan mesin turbin'
    ],
    kunciTabel: ['Teks Fiksi', 'Teks Nonfiksi', 'Teks Fiksi', 'Teks Nonfiksi'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 21,
    tipe: 'tabel',
    bacaanTeks: [
      'Proyek pembangunan taman bacaan di Kampung Melati sempat terancam gagal karena dana sumbangan warga belum mencukupi. Pak Damar, selaku ketua panitia, mencoba mengajukan proposal bantuan kepada seorang pengusaha sukses di kota. Awalnya, banyak warga pesimis karena pengusaha tersebut dikenal sangat berat tangan dalam urusan sosial. Namun, di luar dugaan, proposal itu justru disetujui. Sang pengusaha bersedia menanggung seluruh kekurangan biaya asalkan warga mau bergotong royong membangunnya. Mendengar kabar gembira itu, warga Kampung Melati langsung bergerak cepat. Tidak ada satu pun yang bersikap pangku tangan; mulai dari pemuda hingga orang tua ikut mengaduk semen dan menata buku. Hanya dalam waktu dua minggu, taman bacaan yang megah itu akhirnya berdiri tegak.'
    ],
    bacaanGambar: 'bindo6-soal-21.png',
    pertanyaan: 'Analisislah makna kedua ungkapan (berat tangan dan pangku tangan) berdasarkan alur cerita di atas, lalu tentukan apakah pernyataan-pernyataan berikut Benar atau Salah!',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Ungkapan berat tangan pada paragraf pertama memiliki makna yang sama dengan pangku tangan pada paragraf kedua, yaitu sama-sama menggambarkan sifat pemalas.',
      'Sikap sang pengusaha yang akhirnya mendanai proyek tersebut justru mematahkan anggapan awal warga bahwa ia adalah orang yang kikir atau enggan memberi bantuan (berat tangan)',
      'Kalimat "Tidak ada satu pun yang bersikap pangku tangan" menunjukkan bahwa seluruh warga ikut bekerja aktif dan tidak ada yang hanya berdiam diri melihat orang lain bekerja.',
      'Jika kata berat tangan dalam teks tersebut diganti dengan ungkapan ringan tangan, maka makna kalimat pada paragraf pertama tetap sesuai dengan rasa pesimis warga.'
    ],
    kunciTabel: ['Salah', 'Benar', 'Benar', 'Salah'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 22,
    tipe: 'tabel',
    bacaanJudul: 'Pilihan di Ujung Lorong',
    bacaanTeks: [
      'Hari itu adalah hari terakhir pengumpulan proyek sains. Fajar duduk termenung di depan meja kerjanya. Sebenarnya, proyek robotik kelompoknya sudah selesai sejak dua hari lalu. Namun, malam tadi, Doni-teman sekelompoknya yang sering kesulitan memahami materi-menghantar pesan dengan panik, meminta tolong agar namanya tetap dicantumkan. Doni mengaku sama sekali tidak sempat ikut merakit karena harus menjaga ibunya yang sakit di rumah dan bekerja membantu ayahnya menjaga warung.',
      'Fajar dihadapkan pada dilema besar. Di satu sisi, ia merasa kesal karena Doni tidak berkontribusi sama sekali dan menyerahkan seluruh beban kerja kepada dirinya dan Rian. Di sisi lain, ia tahu betul perjuangan berat yang sedang dihadapi keluarga Doni. Tanpa pikir panjang, Fajar akhirnya memutuskan untuk tetap menuliskan nama Doni di laporan kelompok, dengan catatan mereka harus berdiskusi sebentar agar Doni bisa menjelaskan cara kerja robot saat presentasi besok pagi.'
    ],
    pertanyaan: 'Berdasarkan cerita di atas, tentukan apakah pernyataan-pernyataan di bawah ini Sesuai atau Tidak Sesuai dengan realitas kehidupan sehari-hari!',
    petunjuk: 'Pilih Sesuai atau Tidak Sesuai untuk setiap pernyataan!',
    kolomTabel: ['Sesuai', 'Tidak Sesuai'],
    barisTabel: [
      'Tindakan Fajar yang tetap membantu Doni mencerminkan sikap empati dan solidaritas sosial, yang relevan ketika kita mendapati teman mengalami musibah atau beban hidup yang berat di luar kendalinya',
      'Keputusan Fajar meminta Doni tetap belajar dan memahami materi presentasi menunjukkan bahwa bantuan sosial harus diberikan secara bijak tanpa menoleransi sikap malas belajar yang merugikan diri sendiri.',
      'Dalam dunia nyata, tindakan Fajar membantu teman yang tidak bekerja sama justru akan mengajarkan hal yang buruk dan membenarkan budaya "menumpang nama" selamanya.',
      'Dilema yang dialami Fajar sering ditemui dalam kerja kelompok di sekolah maupun dunia kerja, di mana seseorang harus menyeimbangkan antara aturan/tanggung jawab profesional dengan nilai kemanusiaan.'
    ],
    kunciTabel: ['Sesuai', 'Sesuai', 'Tidak Sesuai', 'Sesuai'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 23,
    tipe: 'pgk',
    bacaanJudul: 'Belajar dari Kegagalan Panen Pak Tani',
    bacaanTeks: [
      'Musim kemarau tahun ini datang lebih cepat dari perkiraan. Di Desa Sukamaju, ladang jagung milik Pak Tani yang biasanya subur dan siap panen kini tampak mengering. Daun-daunnya menguning dan batangnya layu sebelum waktunya. Pak Tani sempat merasa sangat terpukul karena seluruh modal yang ia pinjam dari bank telah habis terkuras untuk bibit dan pupuk. Namun, alih-alih meratapi nasib atau menyalahkan cuaca, Pak Tani mulai mencari solusi. Ia mengingat kembali pengalaman saudaranya di desa sebelah yang berhasil beralih menanam tanaman palawija tahan kering saat kemarau melanda. Ia juga membaca artikel pertanian tentang pentingnya diversifikasi (penganekaragaman) tanaman dan teknik penghematan air sederhana menggunakan sistem irigasi tetes (drip irrigation) botol bekas.',
      'Berbekal pengetahuan baru dan pengalaman saudaranya itu, Pak Tani segera mengubah strategi. Musim berikutnya, ia tidak lagi hanya mengandalkan jagung, melainkan menanam kacang hijau dan kedelai yang membutuhkan lebih sedikit air. Hasilnya, meskipun keuntungan tidak sebesar panen raya jagung sebelumnya, ladangnya tetap menghasilkan dan ia bisa melunasi utangnya secara bertahap.'
    ],
    pertanyaan: 'Berdasarkan teks di atas, hubungkan peristiwa yang dialami oleh Pak Tani dengan situasi nyata dalam kehidupan sehari-hari. Pilihlah semua pernyataan yang dinilai RELEVAN!',
    petunjuk: 'Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.',
    opsi: [
      { kode: 'A', teks: 'A. Ketika menghadapi kegagalan dalam ujian atau kompetisi, seseorang harus segera bangkit dengan mengevaluasi cara belajar dan mencoba strategi baru yang lebih efektif, bukan sekadar menyerah pada keadaan.' },
      { kode: 'B', teks: 'B. Mengambil pinjaman uang dalam jumlah besar adalah satu-satunya jalan keluar terbaik ketika mengalami krisis keuangan tanpa harus memikirkan risiko jangka panjang.' },
      { kode: 'C', teks: 'C. Keputusan Pak Tani untuk mempelajari pengalaman sukses saudaranya dan membaca artikel pertanian menunjukkan bahwa sikap terbuka terhadap informasi baru sangat penting untuk memecahkan masalah kehidupan.' },
      { kode: 'D', teks: 'D. Mengandalkan satu jenis sumber penghasilan atau rencana saja (seperti hanya menanam satu jenis tanaman) sangat berisiko, sehingga diversifikasi atau memiliki rencana cadangan (plan B) adalah langkah bijak dalam menghadapi ketidakpastian.' },
      { kode: 'E', teks: 'E. Menyalahkan faktor eksternal seperti cuaca atau nasib buruk adalah cara paling efektif untuk menyelesaikan masalah kegagalan usaha di masa depan.' }
    ],
    kunciKodePgk: ['A', 'C', 'D'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 24,
    tipe: 'pg',
    bacaanJudul: 'Jebakan Produktivitas Semu di Era Digital',
    bacaanTeks: [
      'Dika selalu merasa bangga setiap kali melihat daftar tugas (to-do list) di ponselnya penuh terisi dan berhasil dicentang satu per satu. Setiap hari, ia sibuk membalas pesan grup secara instan, merapikan tampilan folder dokumen, hingga mengikuti berbagai webinar secara bersamaan sambil mengerjakan tugas sekolah. Dari luar, Dika tampak sebagai pelajar yang sangat sibuk dan produktif. Namun, menjelang tenggat waktu pengumpulan karya tulis ilmiah, Dika justru panik. Ratusan jam yang ia habiskan di depan layar ternyata habis untuk hal-hal remeh yang mendesak, sementara kerangka utama karya tulisnya belum tersentuh sama sekali. Ia baru menyadari bahwa selama ini ia terjebak dalam produktivitas semu-sebuah kondisi ketika seseorang terus-menerus sibuk bergerak, tetapi tidak benar-benar melangkah menuju tujuan utama yang paling berdampak.'
    ],
    pertanyaan: 'Berdasarkan pengalaman dan pengetahuan umum mengenai manajemen waktu, manakah penilaian yang paling tepat dan relevan untuk mengevaluasi situasi Dika tersebut?',
    opsi: [
      { kode: 'A', teks: 'A. Kesibukan yang padat dan kecepatan merespons setiap notifikasi merupakan indikator utama bahwa seseorang telah mengelola waktunya secara efektif.' },
      { kode: 'B', teks: 'B. Menggabungkan berbagai aktivitas sekaligus (multitasking) adalah solusi terbaik agar seluruh pekerjaan remeh maupun pekerjaan utama dapat selesai bersamaan.' },
      { kode: 'C', teks: 'C. Seseorang perlu membedakan antara aktivitas yang sekadar membuat sibuk dan aktivitas yang benar-benar penting, sehingga energi tidak terkuras pada hal-hal yang tidak prioritas.' },
      { kode: 'D', teks: 'D. Penggunaan aplikasi pencatat tugas digital justru menghambat produktivitas seseorang dan sebaiknya diganti sepenuhnya dengan metode manual.' },
      { kode: 'E', teks: 'E. Tenggat waktu yang mepet adalah pemicu adrenalin terbaik untuk menyelesaikan tugas besar meskipun persiapan awal diabaikan.' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 25,
    tipe: 'pg',
    bacaanTeks: TEKS_LAUTAN_PLASTIK,
    pertanyaan: 'Makna istilah mobilisasi pada paragraf kedua teks tersebut adalah',
    opsi: [
      { kode: 'A', teks: 'A. Bergerak bersama' },
      { kode: 'B', teks: 'B. Melangkah cepat' },
      { kode: 'C', teks: 'C. Beradu cepat' },
      { kode: 'D', teks: 'D. Mengatur bersama' },
      { kode: 'E', teks: 'E. Berpikir bersama' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 26,
    tipe: 'pg',
    bacaanTeks: TEKS_LAUTAN_PLASTIK,
    pertanyaan: 'Apa gagasan utama yang disampaikan pada paragraf pertama teks tersebut?',
    opsi: [
      { kode: 'A', teks: 'A. Ancaman plastik terhadap lautan.' },
      { kode: 'B', teks: 'B. Efek dari pemanasan laut.' },
      { kode: 'C', teks: 'C. Kadar tingkat keasaman laut.' },
      { kode: 'D', teks: 'D. Pemompaan CO2 ke atmosfer.' },
      { kode: 'E', teks: 'E. Ancaman bagi negara berkembang.' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 27,
    tipe: 'pgk',
    bacaanTeks: TEKS_LAUTAN_PLASTIK,
    pertanyaan: 'Mengapa lautan menghadapi ancaman pada 2050? Pilihlah jawaban yang benar! Jawaban benar lebih dari satu.',
    petunjuk: 'Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.',
    opsi: [
      { kode: 'A', teks: 'A. Sampah plastik di laut akan lebih banyak daripada jumlah ikan.' },
      { kode: 'B', teks: 'B. Lautan akan terus mengalami pemanasan dan semakin asam.' },
      { kode: 'C', teks: 'C. Manusia terus memompa lebih banyak CO2 ke atmosfer.' },
      { kode: 'D', teks: 'D. Jumlah ikan yang terancam punah semakin banyak.' },
      { kode: 'E', teks: 'E. Penggunaan plastik terus meningkat dan tidak dikelola dengan baik.' }
    ],
    kunciKodePgk: ['A', 'E'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 28,
    tipe: 'tabel',
    bacaanTeks: TEKS_LAUTAN_PLASTIK,
    pertanyaan: '"Solusi tersebut tidak mudah." Mengapa penulis menggunakan kalimat tersebut pada teks? Tentukan Benar atau Salah untuk setiap pernyataan berikut!',
    petunjuk: 'Pilih Benar atau Salah untuk setiap pernyataan!',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Menginformasikan kepada pembaca bahwa pemecahan masalah sampah merupakan tanggung jawab utama kita sebagai masyarakat sipil sehingga sulit untuk diselesaikan.',
      'Menunjukkan kepada pembaca bahwa permasalahan sampah plastik sangat rumit dan tidak bisa diselesaikan dalam jangka waktu singkat.',
      'Membuktikan kepada pembaca bahwa permasalahan sampah yang rumit disebabkan pemecahan masalah yang bergantung pada perekonomian negara berkembang.'
    ],
    kunciTabel: ['Salah', 'Benar', 'Benar'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 29,
    tipe: 'pg',
    bacaanJudul: 'Kutipan Cerpen Seragam (Aris Kurniawan Basuki)',
    bacaanTeks: TEKS_CERPEN_SERAGAM,
    pertanyaan: '"Hampir 25 tahun lalu kami berpisah karena keluarga saya harus boyongan ke kota tempat kerja Ayah yang baru di luar pulau." Penggunaan kata serapan boyongan dapat memperjelas peristiwa yang dialami tokoh saya, yaitu ...',
    opsi: [
      { kode: 'A', teks: 'A. Peristiwa pindahan yang sering dialami pegawai suatu instansi untuk kepentingan promosi jabatan.' },
      { kode: 'B', teks: 'B. Peristiwa pindah rumah dari kampung halaman ke tempat yang jauh untuk jangka waktu lama.' },
      { kode: 'C', teks: 'C. Pindah rumah bersama seluruh anggota keluarga dengan membawa semua barang rumah tangga.' },
      { kode: 'D', teks: 'D. Pindah rumah untuk mengikuti tugas kedinasan orang tua di tempat baru yang letaknya sangat jauh.' },
      { kode: 'E', teks: 'E. Kegiatan pindah rumah untuk sementara waktu dan akan berpindah lagi ke rumah dinas yang lain.' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 30,
    tipe: 'tabel',
    bacaanJudul: 'Kutipan Cerpen Seragam (Aris Kurniawan Basuki)',
    bacaanTeks: TEKS_CERPEN_SERAGAM,
    pertanyaan: 'Peristiwa apa yang mungkin akan terjadi kepada sahabatnya jika tokoh saya tidak ikut mencari jangkrik malam itu? Tentukan Tepat atau Tidak Tepat untuk setiap pernyataan berikut!',
    petunjuk: 'Pilih Tepat atau Tidak Tepat untuk setiap pernyataan!',
    kolomTabel: ['Tepat', 'Tidak Tepat'],
    barisTabel: [
      'Sahabat tokoh saya masih memiliki seragam pramuka untuk dipakai.',
      'Punggung sahabat tokoh saya tidak akan memiliki luka bakar.',
      'Sahabat tokoh saya akan mencari jangkrik tanpa perlu berlari.'
    ],
    kunciTabel: ['Tepat', 'Tidak Tepat', 'Tepat'],
    kunciText: '',
    kunciTeksReviu: ''
  }
]

const BANK_SOAL_MATEMATIKA_PAKET_1: Omit<DataSoal, 'nomor'>[] = [
  {
    nomorAsli: 1,
    tipe: 'pg',
    bacaanTeks: [
      'Bu Lina mempunyai usaha pembuatan puding susu. Bu Lina membeli 1 liter 350 mililiter susu pada hari Senin, 2 liter 275 mililiter susu pada hari Selasa, dan 1 liter 640 mililiter susu pada hari Rabu.'
    ],
    bacaanGambar: 'mtk6-soal-1.png',
    pertanyaan: 'Total susu yang dibeli Bu Lina selama tiga hari adalah',
    opsi: [
      { kode: 'A', teks: 'a. 4 liter 165 mililiter' },
      { kode: 'B', teks: 'b. 4 liter 265 mililiter' },
      { kode: 'C', teks: 'c. 5 liter 165 mililiter' },
      { kode: 'D', teks: 'd. 5 liter 265 mililiter' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 2,
    tipe: 'pgk',
    bacaanTeks: ['Alisa menuliskan sebuah pecahan di selembar kertas seperti berikut: 4/12.'],
    bacaanGambar: 'mtk6-soal-2.png',
    pertanyaan:
      'Nilai bagian yang diarsir pada gambar berikut yang senilai dengan pecahan yang dituliskan Alisa adalah',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a.', gambar: 'mtk6-soal-2-a.png' },
      { kode: 'B', teks: 'b.', gambar: 'mtk6-soal-2-b.png' },
      { kode: 'C', teks: 'c.', gambar: 'mtk6-soal-2-c.png' },
      { kode: 'D', teks: 'd.', gambar: 'mtk6-soal-2-d.png' }
    ],
    kunciKodePgk: ['B', 'D'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 3,
    tipe: 'pg',
    bacaanTeks: [
      'Seorang peneliti sedang mengamati koloni bakteri yang berjumlah 83.527 bakteri. Peneliti tersebut memasukkan obat untuk mengurangi bakteri yang ada. Beberapa menit kemudian, banyak bakteri menjadi 32.485.'
    ],
    bacaanGambar: 'mtk6-soal-3.png',
    pertanyaan: 'Banyak bakteri yang mati setelah diberi obat adalah ... bakteri.',
    opsi: [
      { kode: 'A', teks: 'a. 51.042' },
      { kode: 'B', teks: 'b. 51.112' },
      { kode: 'C', teks: 'c. 51.902' },
      { kode: 'D', teks: 'd. 51.962' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 4,
    tipe: 'tabel',
    bacaanTeks: [
      'Ibu membuat minuman sirup melon untuk acara arisan keluarga. Pada kemasan botol sirup tertulis aturan penyajian: "Campurkan sirup melon dan air matang dengan perbandingan 2: 7". Ibu menuangkan 400 ml sirup melon ke dalam sebuah teko besar, lalu menambahkan air matang sesuai takaran pada kemasan.'
    ],
    bacaanGambar: 'mtk6-soal-4.png',
    pertanyaan: 'Tentukan Benar atau Salah dari setiap pernyataan berikut!',
    petunjuk: 'Tentukan Benar atau Salah pada setiap pernyataan.',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Volume air matang yang ditambahkan Ibu adalah 1.400 ml.',
      'Total volume minuman sirup melon yang dibuat Ibu kurang dari 1,5 liter.',
      'Jika Ibu ingin membuat 2,7 liter minuman dengan rasa yang sama, Ibu memerlukan 600 ml sirup melon.'
    ],
    kunciTabel: ['Salah', 'Benar', 'Benar'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 5,
    tipe: 'pg',
    bacaanTeks: [
      'Amati gambar berikut! Suatu bangunan mempunyai bentuk seperti gambar tersebut. Bangunan tersebut terdiri atas trapesium sama kaki dan segitiga siku-siku.'
    ],
    bacaanGambar: 'mtk6-soal-5.png',
    pertanyaan: 'Luas daerah bangunan tersebut adalah ... m².',
    opsi: [
      { kode: 'A', teks: 'a. 413' },
      { kode: 'B', teks: 'b. 405' },
      { kode: 'C', teks: 'c. 344' },
      { kode: 'D', teks: 'd. 336' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 6,
    tipe: 'pgk',
    bacaanTeks: [
      'Bu Nina mempunyai 48 permen dan 36 bungkus wafer. Bu Nina akan membagikan permen dan wafer kepada beberapa anak secara merata.'
    ],
    bacaanGambar: 'mtk6-soal-6.png',
    pertanyaan: 'Pernyataan yang sesuai dengan informasi tersebut adalah',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a. banyak anak yang diberi permen dan wafer ada 12 anak' },
      { kode: 'B', teks: 'b. banyak anak yang diberi permen dan wafer ada 10 anak' },
      { kode: 'C', teks: 'c. setiap anak mendapat 4 permen' },
      { kode: 'D', teks: 'd. setiap anak mendapat 4 bungkus wafer' }
    ],
    kunciKodePgk: ['A', 'C'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 7,
    tipe: 'pg',
    bacaanTeks: ['Tiga murid menulis pecahan di kertas seperti gambar berikut.'],
    bacaanGambar: 'mtk6-soal-7.png',
    pertanyaan: 'Urutan murid yang menulis pecahan dari nilai terkecil adalah',
    opsi: [
      { kode: 'A', teks: 'a. Riki, Irfan, Maya' },
      { kode: 'B', teks: 'b. Irfan, Maya, Riki' },
      { kode: 'C', teks: 'c. Maya, Riki, Irfan' },
      { kode: 'D', teks: 'd. Maya, Irfan, Riki' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 8,
    tipe: 'pg',
    bacaanTeks: [
      'Rumah Ria, Dita, dan Lisa terletak pada satu jalan yang lurus. Rumah Dita diantara rumah Ria dan Lisa. Jarak antara rumah Ria dan Dita adalah 1,28 km. Jarak antara rumah Ria dan Lisa adalah 30,5 hm 200 m.'
    ],
    bacaanGambar: 'mtk6-soal-8.png',
    pertanyaan: 'Jarak antara rumah Dita dan Lisa adalah....',
    opsi: [
      { kode: 'A', teks: 'a. lebih dari 2 km' },
      { kode: 'B', teks: 'b. kurang dari 1,5 km' },
      { kode: 'C', teks: 'c. kurang dari 1.000 m' },
      { kode: 'D', teks: 'd. lebih dari 1.500 m' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 9,
    tipe: 'pgk',
    bacaanTeks: [
      'Amati gambar berikut! Diketahui kotak yang diisi kubus-kubus berukuran sama.'
    ],
    bacaanGambar: 'mtk6-soal-9.png',
    pertanyaan: 'Pernyataan yang sesuai adalah ....',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a. ada 6 kubus yang tidak terletak di dasar kotak' },
      { kode: 'B', teks: 'b. ada 22 kubus di dalam kotak tersebut' },
      { kode: 'C', teks: 'c. Agar dasar kotak terisi penuh, harus ditambahkan 16 kubus' },
      { kode: 'D', teks: 'd. volume kotak tersebut adalah 120 kubus satuan' }
    ],
    kunciKodePgk: ['B', 'D'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 10,
    tipe: 'pg',
    bacaanTeks: [
      'Dalam rangka kegiatan bakti sosial, siswa dan guru SD Nusantara bekerja sama menyiapkan bantuan berupa buku bacaan dan alat tulis. Barang-barang tersebut akan dikemas menjadi paket bantuan dan dibagikan kepada siswa yang membutuhkan.',
      'Panitia mencatat bahwa perbandingan jumlah buku bacaan dan alat tulis yang disiapkan adalah 5: 3. Setelah semua barang dikumpulkan, diketahui jumlah seluruhnya mencapai 120 buah.'
    ],
    bacaanGambar: 'mtk6-soal-10.png',
    pertanyaan:
      'Berdasarkan informasi tersebut, berapakah selisih jumlah buku bacaan dan alat tulis yang disiapkan oleh panitia?',
    opsi: [
      { kode: 'A', teks: 'a. 15 buah' },
      { kode: 'B', teks: 'b. 30 buah' },
      { kode: 'C', teks: 'c. 45 buah' },
      { kode: 'D', teks: 'd. 75 buah' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 11,
    tipe: 'pg',
    bacaanTeks: [
      'Pak Roni pergi ke toko pakan ternak. Pak Rudi membeli pakan ikan dan pakan ayam sebagai berikut.'
    ],
    bacaanGambar: 'mtk6-soal-11.png',
    pertanyaan: 'Pernyataan berikut yang benar adalah',
    opsi: [
      { kode: 'A', teks: 'a. pakan ayam lebih berat dari pada pakan ikan' },
      { kode: 'B', teks: 'b. berat belanjaan Pak Roni kurang dari 2.500 gram' },
      { kode: 'C', teks: 'c. pakan ayam yang dibeli Pak Roni beratnya 100 hg' },
      { kode: 'D', teks: 'd. selisih berat pakan ayam dan pakan ikan adalah 2 hg' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 12,
    tipe: 'tabel',
    bacaanTeks: ['Hasil dari 8/9 : 4 adalah a/b dengan a dan b bilangan cacah.'],
    bacaanGambar: 'mtk6-soal-12.png',
    pertanyaan: 'Tentukan Benar atau Salah pada setiap pernyataan',
    petunjuk: 'Tentukan Benar atau Salah pada setiap pernyataan.',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'b habis dibagi a.',
      'a + b bilangan prima.',
      'Bilangan 14 merupakan kelipatan dari a.'
    ],
    kunciTabel: ['Salah', 'Benar', 'Benar'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 13,
    tipe: 'pg',
    bacaanTeks: [
      'Rian mempunyai akuarium seperti berikut. Akuarium tersebut akan digunakan untuk memelihara ikan emas. Rian akan mengisi akuarium tersebut dua pertiga bagian.'
    ],
    bacaanGambar: 'mtk6-soal-13.png',
    pertanyaan: 'Volume air dalam akuarium adalah ... liter.',
    opsi: [
      { kode: 'A', teks: 'a. 50.000' },
      { kode: 'B', teks: 'b. 25.000' },
      { kode: 'C', teks: 'c. 50' },
      { kode: 'D', teks: 'd. 25' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 14,
    tipe: 'pgk',
    bacaanTeks: [
      'Ibu membeli 24 kotak pensil. Setiap kotak berisi 2.750 pensil. Dengan sifat distributif, perkalian 24 x 2.750 dapat diurutkan menjadi ....'
    ],
    bacaanGambar: 'mtk6-soal-14.png',
    pertanyaan: 'Pilihlah lebih dari satu jawaban yang benar.',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a. (10 × 2.750) + (14 × 2.750)' },
      { kode: 'B', teks: 'b. (10 × 2.000) + (14 × 750)' },
      { kode: 'C', teks: 'c. (20 × 2.750) + (4 × 2.750)' },
      { kode: 'D', teks: 'd. (20 × 2.000) + (4 × 750)' }
    ],
    kunciKodePgk: ['A', 'C'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 15,
    tipe: 'pg',
    bacaanTeks: [
      'Diagram batang berikut menyajikan data jenis hewan peliharaan dari murid SD Harapan Bangsa.'
    ],
    bacaanGambar: 'mtk6-soal-15.png',
    pertanyaan: 'Banyak hewan yang dipelihara murid SD Harapan Bangsa ada ... ekor.',
    opsi: [
      { kode: 'A', teks: 'a. 25' },
      { kode: 'B', teks: 'b. 26' },
      { kode: 'C', teks: 'c. 28' },
      { kode: 'D', teks: 'd. 30' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 16,
    tipe: 'pg',
    bacaanTeks: ['Amati ciri-ciri segi empat berikut!'],
    bacaanList: [
      '(1) Mempunyai dua sumbu simetri.',
      '(2) Terdiri atas empat segitiga siku-siku.',
      '(3) Mempunyai dua pasang sisi sejajar.',
      '(4) Diagonal-diagonalnya saling berpotongan tegak lurus.'
    ],
    bacaanGambar: 'mtk6-soal-16.png',
    pertanyaan: 'Ciri-ciri yang dimiliki belah ketupat dan layang-layang adalah ....',
    opsi: [
      { kode: 'A', teks: 'a. (1) dan (2)' },
      { kode: 'B', teks: 'b. (1) dan (3)' },
      { kode: 'C', teks: 'c. (1) dan (3)' },
      { kode: 'D', teks: 'd. (2) dan (4)' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 17,
    tipe: 'pgk',
    bacaanTeks: ['Bu Erna hendak membuat kolak. Berikut santan yang dibeli Bu Erna.'],
    bacaanGambar: 'mtk6-soal-17.png',
    pertanyaan: 'Pernyataan yang benar adalah',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a. Bu Erna membeli 390 mililiter santan' },
      { kode: 'B', teks: 'b. santan yang dibeli Bu Erna semuanya ada 0,5 liter' },
      { kode: 'C', teks: 'c. ada tujuh kemasan santan yang dibeli Bu Erna' },
      { kode: 'D', teks: 'd. setiap kemasan santan volumenya kurang dari sepersepuluh liter' }
    ],
    kunciKodePgk: ['A', 'D'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 18,
    tipe: 'pg',
    bacaanTeks: [
      'Amati gambar berikut! Satu kubus ditambahkan pada bagian yang ditunjuk anak panah. Tampilan bangun ruang baru ketika dilihat dari atas adalah'
    ],
    bacaanGambar: 'mtk6-soal-18.png',
    pertanyaan: 'Pilihlah satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a.', gambar: 'mtk6-soal-18-a.png' },
      { kode: 'B', teks: 'b.', gambar: 'mtk6-soal-18-b.png' },
      { kode: 'C', teks: 'c.', gambar: 'mtk6-soal-18-c.png' },
      { kode: 'D', teks: 'd.', gambar: 'mtk6-soal-18-d.png' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 19,
    tipe: 'pg',
    bacaanTeks: [
      'Pak Cahyo memiliki sebidang tanah berbentuk persegi panjang yang akan dimanfaatkan untuk membangun rumah dan taman kecil. Sebelum memulai pembangunan, Pak Cahyo mengukur tanahnya agar dapat membuat perencanaan dengan tepat. Hasil pengukuran menunjukkan bahwa tanah tersebut memiliki panjang 16,23 meter dan lebar 10,77 meter.',
      'Pak Cahyo ingin mengetahui selisih antara panjang dan lebar tanahnya. Ia meminta bantuan anaknya untuk menghitung selisih tersebut dalam satuan desimeter (dm) dengan melakukan pembulatan atau perkiraan terlebih dahulu.'
    ],
    bacaanGambar: 'mtk6-soal-19.png',
    pertanyaan:
      'Berdasarkan informasi tersebut, selisih panjang dan lebar tanah Pak Cahyo kira-kira berapa desimeter (dm)?',
    opsi: [
      { kode: 'A', teks: 'a. 4' },
      { kode: 'B', teks: 'b. 5' },
      { kode: 'C', teks: 'c. 40' },
      { kode: 'D', teks: 'd. 50' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 20,
    tipe: 'tabel',
    bacaanTeks: [
      'Erika membuat balok seperti berikut dari kertas karton. Volume balok tersebut adalah 6.480 cm³.'
    ],
    bacaanGambar: 'mtk6-soal-20.png',
    pertanyaan: 'Tentukan Benar atau Salah pada setiap pernyataan',
    petunjuk: 'Tentukan Benar atau Salah pada setiap pernyataan.',
    kolomTabel: ['Benar', 'Salah'],
    barisTabel: [
      'Panjang rusuk NM lebih dari 25 cm.',
      'Selisih luas sisi HIML dan IJMN adalah 144 cm².',
      'Keliling sisi GHLK adalah 60 cm.'
    ],
    kunciTabel: ['Salah', 'Benar', 'Benar'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 21,
    tipe: 'pg',
    bacaanTeks: [
      'Farha memperoleh uang saku Rp120.000,00 setiap minggunya. Farha membelanjakan 1/24 uang sakunya pada hari Senin, 1/4 bagian pada hari Selasa, dan 1/3 bagian pada hari Rabu.'
    ],
    bacaanGambar: 'mtk6-soal-21.png',
    pertanyaan: 'Sisa uang saku Farha pada hari Kamis adalah',
    opsi: [
      { kode: 'A', teks: 'a. Rp12.000,00' },
      { kode: 'B', teks: 'b. Rp14.000,00' },
      { kode: 'C', teks: 'c. Rp15.000,00' },
      { kode: 'D', teks: 'd. Rp18.000,00' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 22,
    tipe: 'pgk',
    bacaanTeks: [
      'Komang menyiapkan kartu bilangan 1 sampai 9. Komang akan mengambil empat kartu secara acak. Selanjutnya, kartu-kartu tersebut disusun membentuk bilangan desimal dengan skema berikut.',
      'Pengambilan pertama diperoleh kartu 2. Pengambilan kedua diperoleh kartu 4. Pengambilan ketiga diperoleh kartu 8. Pengambilan keempat diperoleh kartu 5.'
    ],
    bacaanGambar: 'mtk6-soal-22.png',
    pertanyaan: 'Pernyataan yang benar adalah',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a. angka 2 bernilai 20' },
      { kode: 'B', teks: 'b. angka 8 bernilai 0,08' },
      { kode: 'C', teks: 'c. angka 4 menempati nilai tempat satuan' },
      { kode: 'D', teks: 'd. angka 5 menempati nilai tempat persepuluhan' }
    ],
    kunciKodePgk: ['A', 'B', 'C', 'D'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 23,
    tipe: 'pg',
    bacaanTeks: [
      'Pak Edi mempunyai empat kandang untuk beternak ayam. Berikut banyak ayam di setiap kandang.'
    ],
    bacaanGambar: 'mtk6-soal-23.png',
    bacaanTeksBawah: [
      'Keterangan: 🐓 mewakili 10 ekor ayam.',
      'Jika seekor ayam dijual seharga Rp32.000,00,'
    ],
    pertanyaan:
      'uang yang diperoleh Pak Edi dari hasil penjualan ayam di kandang D adalah',
    opsi: [
      { kode: 'A', teks: 'a. Rp2.180.000,00' },
      { kode: 'B', teks: 'b. Rp2.240.000,00' },
      { kode: 'C', teks: 'c. Rp2.290.000,00' },
      { kode: 'D', teks: 'd. Rp2.320.000,00' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 24,
    tipe: 'pg',
    bacaanTeks: ['Diberikan beberapa pernyataan terkait KPK dari 15 dan 25.'],
    bacaanList: [
      '(1) KPK-nya merupakan bilangan kelipatan 10',
      '(2) Nilai tempat satuan ditempati angka 5.',
      '(3) Nilai tempat puluhan ditempati angka 7.'
    ],
    bacaanGambar: 'mtk6-soal-24.png',
    pertanyaan: 'Pernyataan yang benar adalah',
    opsi: [
      { kode: 'A', teks: 'a. (1) dan (2)' },
      { kode: 'B', teks: 'b. (1) dan (3)' },
      { kode: 'C', teks: 'c. (1) dan (3)' },
      { kode: 'D', teks: 'd. (2), dan (3)' }
    ],
    kunciKodePg: 'D',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 25,
    tipe: 'pg',
    bacaanTeks: [
      'Amatilah gambar berikut! Pak Arga akan membuat meja yang panjangnya 60 cm lebih pendek dari meja tersebut.'
    ],
    bacaanGambar: 'mtk6-soal-25.png',
    pertanyaan: 'Pernyataan berikut yang benar adalah',
    opsi: [
      { kode: 'A', teks: 'a. panjang meja yang akan dibuat Pak Arga adalah 150 cm' },
      { kode: 'B', teks: 'b. meja yang akan dibuat Pak Arga panjangnya kurang dari 150 cm' },
      { kode: 'C', teks: 'c. panjang meja yang akan dibuat Pak Arga lebih dari 200 cm' },
      { kode: 'D', teks: 'd. Pak Arga akan membuat meja dengan panjang 260 cm' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 26,
    tipe: 'pgk',
    bacaanTeks: ['Amati gambar berikut!'],
    bacaanGambar: 'mtk6-soal-26.png',
    pertanyaan:
      'Bangun baru yang dapat disusun menggunakan bangun-bangun penyusun persegi panjang tersebut adalah',
    petunjuk: 'Pilihlah lebih dari satu jawaban yang benar.',
    opsi: [
      { kode: 'A', teks: 'a. trapesium sama kaki' },
      { kode: 'B', teks: 'b. belah ketupat' },
      { kode: 'C', teks: 'c. jajargenjang' },
      { kode: 'D', teks: 'd. layang-layang' }
    ],
    kunciKodePgk: ['B', 'C'],
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 27,
    tipe: 'pg',
    bacaanTeks: [
      'Sebuah mobil melaju dengan kecepatan 60 km/jam untuk menempuh jarak 90 km. Jika mobil tersebut berangkat pukul 09.15.'
    ],
    bacaanGambar: 'mtk6-soal-27.png',
    pertanyaan: 'mobil akan tiba di tujuan pada pukul ....',
    opsi: [
      { kode: 'A', teks: 'a. 10.15' },
      { kode: 'B', teks: 'b. 10.30' },
      { kode: 'C', teks: 'c. 10.45' },
      { kode: 'D', teks: 'd. 11.00' }
    ],
    kunciKodePg: 'C',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 28,
    tipe: 'pg',
    bacaanTeks: [
      'Rosa mempunyai mainan berbentuk kubus kecil-kecil sebanyak berikut. Rosa menyusun kubus-kubus tersebut menjadi angka dan huruf.'
    ],
    bacaanGambar: 'mtk6-soal-28.png',
    pertanyaan: 'Susunan yang tidak dapat dibuat Rosa adalah',
    opsi: [
      { kode: 'A', teks: 'a.', gambar: 'mtk6-soal-28-a.png' },
      { kode: 'B', teks: 'b.', gambar: 'mtk6-soal-28-b.png' },
      { kode: 'C', teks: 'c.', gambar: 'mtk6-soal-28-c.png' },
      { kode: 'D', teks: 'd.', gambar: 'mtk6-soal-28-d.png' }
    ],
    kunciKodePg: 'B',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 29,
    tipe: 'pg',
    bacaanTeks: [
      'Arah mata angin adalah pedoman yang digunakan untuk menentukan posisi atau orientasi di permukaan bumi. Konsep mata angin ini telah dikenal sejak zaman kuno dan menjadi dasar bagi berbagai peralatan navigasi, seperti kompas dan peta. Ada dua jenis utama arah mata angin, yaitu arah primer (utara, timur, selatan, barat) dan arah interkardinal (timur laut, tenggara, barat daya, barat laut).'
    ],
    bacaanGambar: 'mtk6-soal-29.png',
    pertanyaan: 'Sudut yang terbentuk antara arah timur dan barat daya adalah',
    opsi: [
      { kode: 'A', teks: 'a. 45°' },
      { kode: 'B', teks: 'b. 90°' },
      { kode: 'C', teks: 'c. 135°' },
      { kode: 'D', teks: 'd. 180°' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  },
  {
    nomorAsli: 30,
    tipe: 'pg',
    bacaanTeks: [
      'Pak Fajar membagikan uang berikut kepada tiga anaknya sama banyak. Salah satu anak Pak Fajar menggunakan uangnya untuk membeli kaus kaki dengan harga Rp13.700,00.'
    ],
    bacaanGambar: 'mtk6-soal-30.png',
    pertanyaan: 'Sisa uang anak tersebut adalah',
    opsi: [
      { kode: 'A', teks: 'a. Rp17.800,00' },
      { kode: 'B', teks: 'b. Rp18.600,00' },
      { kode: 'C', teks: 'c. Rp19.000,00' },
      { kode: 'D', teks: 'd. Rp19.700,00' }
    ],
    kunciKodePg: 'A',
    kunciText: '',
    kunciTeksReviu: ''
  }
]

const MAPEL_TERSEDIA = [
  'Bahasa Indonesia - SD Sederajat (Paket 1)',
  'Matematika - SD Sederajat (Paket 1)'
]

const daftarMapel = [
  'Matematika - SD Sederajat (Paket 1)',
  'Matematika - SD Sederajat (Paket 2)',
  'Bahasa Indonesia - SD Sederajat (Paket 1)',
  'Bahasa Indonesia - SD Sederajat (Paket 2)',
  'Bahasa Inggris - SD Sederajat (Paket 1)',
  'Bahasa Inggris - SD Sederajat (Paket 2)'
]

function susunSoalBerdasarkanMapel(namaMapel: string): DataSoal[] {
  if (namaMapel === 'Bahasa Indonesia - SD Sederajat (Paket 1)') {
    return BANK_SOAL_BINDO_PAKET_1.map((item, index) => ({
      ...item,
      nomor: index + 1
    }))
  }

  if (namaMapel === 'Matematika - SD Sederajat (Paket 1)') {
    return BANK_SOAL_MATEMATIKA_PAKET_1.map((item, index) => ({
      ...item,
      nomor: index + 1
    }))
  }

  return []
}

function App() {
  const [halaman, setHalaman] = useState<'awal' | 'login' | 'konfirmasi' | 'konfirmasiTes' | 'ujian' | 'konfirmasiSelesai' | 'reviu'>('awal')
  const [sesiKey, setSesiKey] = useState(0)
  const [sedangMengirim, setSedangMengirim] = useState(false)
  const [pesanSudahSelesai, setPesanSudahSelesai] = useState('')
  const bacaanRef = useRef<HTMLDivElement | null>(null)
  const pertanyaanRef = useRef<HTMLDivElement | null>(null)

  const [jenjang, setJenjang] = useState('SD/MI/Sederajat')
  const [jenis, setJenis] = useState('Mata Pelajaran Wajib')
  const [mapel, setMapel] = useState('')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [namaLembaga, setNamaLembaga] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorLogin, setErrorLogin] = useState('')

  const [namaPesertaManual, setNamaPesertaManual] = useState('')
  const [lockAutofillNama, setLockAutofillNama] = useState(false)
  const [jenisKelamin, setJenisKelamin] = useState('')
  const [hari, setHari] = useState('')
  const [bulan, setBulan] = useState('')
  const [tahun, setTahun] = useState('')

  const [token, setToken] = useState(() => buatToken())
  const [tokenInput, setTokenInput] = useState('')
  const [logoError, setLogoError] = useState(false)

  const [bankSoalAktif, setBankSoalAktif] = useState<DataSoal[]>([])
  const [nomorAktif, setNomorAktif] = useState(1)
  const [jawaban, setJawaban] = useState<Jawaban>({})
  const [ragu, setRagu] = useState<number[]>([])
  const [sisaWaktu, setSisaWaktu] = useState(75 * 60)
  const [lihatDaftar, setLihatDaftar] = useState(false)
  const [lihatInfo, setLihatInfo] = useState(false)
  const [ukuranFont, setUkuranFont] = useState(16)

  const [isFullscreenAktif, setIsFullscreenAktif] = useState(false)
  const [jumlahPelanggaran, setJumlahPelanggaran] = useState(0)
  const [modalPeringatanPelanggaran, setModalPeringatanPelanggaran] = useState<string | null>(null)
  const lockPelanggaranRef = useRef(false)

  const [waktuTes] = useState(() =>
    new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  )

  const jenjangValid = jenjang === 'SD/MI/Sederajat'
  const jenisValid = jenjangValid && jenis === 'Mata Pelajaran Wajib'
  const mapelValid = jenisValid && MAPEL_TERSEDIA.includes(mapel)
  const infoJadwalAktif = getInfoJadwalMapel(mapel)
  const isLembagaTerkunci = cekLembagaTerkunci(namaLembaga)
  const labelPesertaKanan = 'PESERTA TRY OUT TKA 1'

  const masukLayarPenuh = useCallback(() => {
    const docAny = document as Document & {
      webkitFullscreenElement?: Element | null
    }
    if (document.fullscreenElement || docAny.webkitFullscreenElement) {
      setIsFullscreenAktif(true)
      return
    }

    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void
    }

    if (el.requestFullscreen) {
      el.requestFullscreen()
        .then(() => setIsFullscreenAktif(true))
        .catch(() => {})
    } else if (el.webkitRequestFullscreen) {
      try {
        el.webkitRequestFullscreen()
        setIsFullscreenAktif(true)
      } catch {
        // abaikan jika ditolak browser
      }
    }
  }, [])

  useEffect(() => {
    const syncFullscreenStatus = () => {
      const docAny = document as Document & {
        webkitFullscreenElement?: Element | null
      }
      setIsFullscreenAktif(Boolean(document.fullscreenElement || docAny.webkitFullscreenElement))
    }

    syncFullscreenStatus()
    document.addEventListener('fullscreenchange', syncFullscreenStatus)
    document.addEventListener('webkitfullscreenchange', syncFullscreenStatus)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenStatus)
      document.removeEventListener('webkitfullscreenchange', syncFullscreenStatus)
    }
  }, [])

  const pindahKeNomor = useCallback(
    (targetNomor: number) => {
      const total = bankSoalAktif.length > 0 ? bankSoalAktif.length : 30
      const aman = Math.min(Math.max(Math.round(targetNomor), 1), total)
      setNomorAktif(aman)
      requestAnimationFrame(() => {
        if (bacaanRef.current) bacaanRef.current.scrollTop = 0
        if (pertanyaanRef.current) pertanyaanRef.current.scrollTop = 0
      })
    },
    [bankSoalAktif.length]
  )

  const kirimPayloadKeAppsScript = useCallback((payload: PayloadNilai) => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3500)

    fetch(URL_APPS_SCRIPT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
      .catch(() => {
        const antreanLama = bacaAntreanNilai()
        simpanAntreanNilai([...antreanLama, payload])
      })
      .finally(() => {
        window.clearTimeout(timer)
      })
  }, [])

  const prosesAntreanNilai = useCallback(() => {
    if (!navigator.onLine) return
    const antrean = bacaAntreanNilai()
    if (antrean.length === 0) return

    simpanAntreanNilai([])
    antrean.forEach(item => {
      kirimPayloadKeAppsScript(item)
    })
  }, [kirimPayloadKeAppsScript])

  useEffect(() => {
    prosesAntreanNilai()
    const handleOnline = () => {
      prosesAntreanNilai()
    }
    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [prosesAntreanNilai])

  useEffect(() => {
    try {
      const rawSesi = localStorage.getItem(KEY_SESI_UJIAN)
      if (!rawSesi) return
      const tersimpan = JSON.parse(rawSesi)
      if (!tersimpan || !Array.isArray(tersimpan.bankSoalAktif) || tersimpan.bankSoalAktif.length === 0) {
        return
      }

      if (!getInfoJadwalMapel(tersimpan.mapel || '').diizinkan) {
        localStorage.removeItem(KEY_SESI_UJIAN)
        return
      }

      if (cekLembagaTerkunci(tersimpan.namaLembaga || '')) {
        localStorage.removeItem(KEY_SESI_UJIAN)
        return
      }

      const rekamanSelesai = cariRekamanSelesai(
        tersimpan.username || '',
        tersimpan.namaLembaga || '',
        tersimpan.namaPeserta || '',
        tersimpan.mapel || ''
      )
      if (rekamanSelesai) {
        localStorage.removeItem(KEY_SESI_UJIAN)
        return
      }

      const soalDinormalkan: DataSoal[] = tersimpan.bankSoalAktif.map((item: DataSoal, idx: number) => ({
        ...item,
        nomor: idx + 1
      }))
      const nomorPulih = Math.min(
        Math.max(Number(tersimpan.nomorAktif) || 1, 1),
        soalDinormalkan.length
      )

      setMapel(tersimpan.mapel || '')
      setUsername(tersimpan.username || '')
      setNamaPesertaManual('')
      setNamaLembaga(tersimpan.namaLembaga || '')
      setBankSoalAktif(soalDinormalkan)
      setNomorAktif(nomorPulih)
      setJawaban(tersimpan.jawaban || {})
      setRagu(Array.isArray(tersimpan.ragu) ? tersimpan.ragu : [])
      setSisaWaktu(
        typeof tersimpan.sisaWaktu === 'number' && tersimpan.sisaWaktu > 0
          ? tersimpan.sisaWaktu
          : 75 * 60
      )
      setJumlahPelanggaran(Number(tersimpan.jumlahPelanggaran) || 0)
      setPesanSudahSelesai('')
      setHalaman('ujian')
    } catch {
      // abaikan jika data sesi rusak
    }
  }, [])

  useEffect(() => {
    if (halaman !== 'ujian' || bankSoalAktif.length === 0) return
    const nomorAman = Math.min(Math.max(nomorAktif, 1), bankSoalAktif.length)
    try {
      localStorage.setItem(
        KEY_SESI_UJIAN,
        JSON.stringify({
          mapel,
          username,
          namaPeserta: 'PESERTA TRY OUT TKA 1',
          namaLembaga,
          bankSoalAktif,
          nomorAktif: nomorAman,
          jawaban,
          ragu,
          sisaWaktu,
          jumlahPelanggaran
        })
      )
    } catch {
      // abaikan jika storage penuh
    }
  }, [halaman, mapel, username, namaLembaga, bankSoalAktif, nomorAktif, jawaban, ragu, sisaWaktu, jumlahPelanggaran])

  useEffect(() => {
    if (halaman !== 'ujian') return

    const catatPelanggaran = (alasan: string) => {
      if (lockPelanggaranRef.current) return
      lockPelanggaranRef.current = true
      window.setTimeout(() => {
        lockPelanggaranRef.current = false
      }, 900)

      setJumlahPelanggaran(prev => {
        const totalBaru = prev + 1
        if (totalBaru >= BATAS_PELANGGARAN_ANTI_CONTEK) {
          setModalPeringatanPelanggaran(
            `Batas pengawasan terlampaui (${totalBaru}/${BATAS_PELANGGARAN_ANTI_CONTEK} kali keluar/pindah layar karena ${alasan}). Sesi ujian diarahkan ke konfirmasi penyelesaian.`
          )
          setHalaman('konfirmasiSelesai')
        } else {
          setModalPeringatanPelanggaran(
            `Peringatan Anti-Nyontek (${totalBaru}/${BATAS_PELANGGARAN_ANTI_CONTEK}): Terdeteksi ${alasan}. Jangan membuka tab atau aplikasi lain selama ujian berlangsung!`
          )
        }
        return totalBaru
      })
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        catatPelanggaran('berpindah tab atau meminimalkan halaman ujian')
      }
    }

    const handleWindowBlur = () => {
      catatPelanggaran('keluar dari jendela aplikasi ujian')
    }

    const handleFullscreenChange = () => {
      const docAny = document as Document & {
        webkitFullscreenElement?: Element | null
      }
      if (!document.fullscreenElement && !docAny.webkitFullscreenElement) {
        catatPelanggaran('keluar dari mode layar penuh (fullscreen)')
      }
    }

    const handleInteraksiLayarPenuh = () => {
      const docAny = document as Document & {
        webkitFullscreenElement?: Element | null
      }
      if (!document.fullscreenElement && !docAny.webkitFullscreenElement) {
        masukLayarPenuh()
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    const handleCopyOrCut = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      const sedangMengetikJawaban =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      if (!sedangMengetikJawaban) {
        e.preventDefault()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleWindowBlur)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('pointerdown', handleInteraksiLayarPenuh)
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('copy', handleCopyOrCut)
    document.addEventListener('cut', handleCopyOrCut)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleWindowBlur)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('pointerdown', handleInteraksiLayarPenuh)
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('copy', handleCopyOrCut)
      document.removeEventListener('cut', handleCopyOrCut)
    }
  }, [halaman, masukLayarPenuh])

  useEffect(() => {
    if (halaman === 'ujian') {
      if (bacaanRef.current) bacaanRef.current.scrollTop = 0
      if (pertanyaanRef.current) pertanyaanRef.current.scrollTop = 0
    }
  }, [halaman, nomorAktif, mapel])

  useEffect(() => {
    if (halaman !== 'konfirmasi') return
    setNamaPesertaManual('')
    setLockAutofillNama(true)
    const timer = window.setTimeout(() => {
      setNamaPesertaManual('')
      setLockAutofillNama(false)
    }, 150)
    return () => window.clearTimeout(timer)
  }, [halaman, sesiKey])

  const keluarKeHalamanAwal = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
    setJenjang('SD/MI/Sederajat')
    setJenis('Mata Pelajaran Wajib')
    setMapel('')

    setUsername('')
    setPassword('')
    setNamaLembaga('')
    setShowPassword(false)
    setErrorLogin('')
    setPesanSudahSelesai('')

    setNamaPesertaManual('')
    setLockAutofillNama(false)
    setJenisKelamin('')
    setHari('')
    setBulan('')
    setTahun('')

    const tokenBaru = buatToken()
    setToken(tokenBaru)
    setTokenInput('')

    setBankSoalAktif([])
    setNomorAktif(1)
    setJawaban({})
    setRagu([])
    setSisaWaktu(75 * 60)
    setJumlahPelanggaran(0)
    setModalPeringatanPelanggaran(null)
    setLihatDaftar(false)
    setLihatInfo(false)
    setUkuranFont(16)
    setSedangMengirim(false)

    setSesiKey(k => k + 1)
    setHalaman('awal')
  }

  const alihkanKeSudahSelesai = (rekaman: RekamanSelesai) => {
    const soalMapel = susunSoalBerdasarkanMapel(rekaman.mapel)
    if (soalMapel.length > 0) {
      setBankSoalAktif(soalMapel)
    }
    setJawaban(rekaman.jawaban || {})
    setPesanSudahSelesai(
      `Mata pelajaran "${rekaman.mapel}" sudah Anda kerjakan (1 kali pengerjaan). Pengerjaan ulang tidak diperbolehkan.`
    )
    setHalaman('reviu')
  }

  const kirimNilaiKeGuru = () => {
    if (sedangMengirim) return
    setSedangMengirim(true)

    let totalPoinMentah = 0
    const maxPoinTotal = Math.max(bankSoalAktif.length, 1)

    bankSoalAktif.forEach(soal => {
      const jawabSiswa = jawaban[soal.nomor]
      totalPoinMentah += hitungPoinSoalBerkeadilan(soal, jawabSiswa)
    })

    const nilaiSkala100 = Math.min(
      100,
      Math.max(0, Math.round((totalPoinMentah / maxPoinTotal) * 100))
    )

    const namaFinal = namaPesertaManual.trim() || 'PESERTA TRY OUT TKA 1'

    const payload: PayloadNilai = {
      namaPeserta: namaFinal,
      username: username.trim(),
      namaLembaga: namaLembaga.trim(),
      mapel: mapel,
      skor: nilaiSkala100,
      jawaban: jawaban,
      waktuKirim: new Date().toISOString(),
      jumlahPelanggaran
    }

    simpanRekamanSelesai({
      kunci: buatKunciPesertaMapel(username, namaLembaga, namaFinal, mapel),
      namaPeserta: namaFinal,
      username: username.trim(),
      namaLembaga: namaLembaga.trim(),
      mapel: mapel,
      skor: nilaiSkala100,
      jawaban: jawaban,
      waktuSelesai: payload.waktuKirim!
    })

    try {
      localStorage.removeItem(KEY_SESI_UJIAN)
    } catch {
      // abaikan jika storage tidak tersedia
    }

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }

    if (navigator.onLine) {
      kirimPayloadKeAppsScript(payload)
    } else {
      const antreanLama = bacaAntreanNilai()
      simpanAntreanNilai([...antreanLama, payload])
    }

    setModalPeringatanPelanggaran(null)
    setPesanSudahSelesai('')
    setSedangMengirim(false)
    setHalaman('reviu')
  }

  useEffect(() => {
    if (halaman !== 'ujian') return

    const interval = window.setInterval(() => {
      setSisaWaktu(waktu => {
        if (waktu <= 1) {
          window.clearInterval(interval)
          setHalaman('konfirmasiSelesai')
          return 0
        }
        return waktu - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [halaman])

  useEffect(() => {
    if (halaman !== 'ujian' || bankSoalAktif.length === 0) return

    const indeksTarget = [nomorAktif - 2, nomorAktif - 1, nomorAktif, nomorAktif + 1]
    const urlsToPreload: string[] = []

    indeksTarget.forEach(idx => {
      const soal = bankSoalAktif[idx]
      if (!soal) return
      if (soal.bacaanGambar) {
        urlsToPreload.push(resolveAssetUrl(soal.bacaanGambar))
      }
      soal.opsi?.forEach(opt => {
        if (opt.gambar) {
          urlsToPreload.push(resolveAssetUrl(opt.gambar))
        }
      })
    })

    const preloaded = Array.from(new Set(urlsToPreload)).map(url => {
      const img = new Image()
      img.decoding = 'async'
      img.src = url
      return img
    })

    return () => {
      preloaded.length = 0
    }
  }, [halaman, bankSoalAktif, nomorAktif])

  const formatWaktu = (detik: number) => {
    const menit = Math.floor(detik / 60)
    const sisaDetik = detik % 60
    return `${String(menit).padStart(2, '0')}:${String(sisaDetik).padStart(2, '0')}`
  }

  const mulaiSimulasi = () => {
    masukLayarPenuh()

    if (!mapelValid) {
      alert('Pilihan kosong atau tidak tersedia untuk soal saat ini.')
      return
    }
    const infoJadwal = getInfoJadwalMapel(mapel)
    if (!infoJadwal.diizinkan) {
      alert(infoJadwal.pesan)
      return
    }
    setErrorLogin('')
    setPesanSudahSelesai('')
    setHalaman('login')
  }

  const loginPeserta = () => {
    masukLayarPenuh()

    const userBersih = username.trim()
    const passBersih = password.trim()
    const lembagaBersih = namaLembaga.trim()

    if (cekLembagaTerkunci(lembagaBersih)) {
      const pesanKunci =
        'Akses untuk SDN KROPAK 1 telah digembok karena sudah menyelesaikan pengerjaan (Bahasa Indonesia & Matematika). Tidak dapat melanjutkan ke halaman berikutnya.'
      setErrorLogin(pesanKunci)
      alert(pesanKunci)
      return
    }

    if (!userBersih || !passBersih || !lembagaBersih) {
      setErrorLogin('Username, Password, dan Nama Lembaga / Sekolah wajib diisi semua.')
      alert('Username, Password, dan Nama Lembaga / Sekolah wajib diisi semua.')
      return
    }

    const sudahSelesaiByUser = cariRekamanSelesai(userBersih, lembagaBersih, '', mapel)
    if (sudahSelesaiByUser) {
      setErrorLogin('')
      setUsername(userBersih)
      setPassword(passBersih)
      setNamaLembaga(lembagaBersih)
      alihkanKeSudahSelesai(sudahSelesaiByUser)
      return
    }

    setErrorLogin('')
    setUsername(userBersih)
    setPassword(passBersih)
    setNamaLembaga(lembagaBersih)
    setNamaPesertaManual('')
    const tBaru = buatToken()
    setToken(tBaru)
    setTokenInput('')
    setHalaman('konfirmasi')
  }

  const refreshToken = () => {
    const tBaru = buatToken()
    setToken(tBaru)
    setTokenInput('')
  }

  const submitKonfirmasi = () => {
    masukLayarPenuh()

    if (cekLembagaTerkunci(namaLembaga)) {
      alert('Akses untuk SDN KROPAK 1 telah digembok. Tidak dapat melanjutkan ke halaman berikutnya.')
      setHalaman('login')
      return
    }

    const namaManualBersih = namaPesertaManual.trim()
    if (!namaManualBersih) {
      alert('Silakan tulis Nama Peserta secara manual terlebih dahulu.')
      return
    }

    const sudahSelesai = cariRekamanSelesai(username, namaLembaga, namaManualBersih, mapel)
    if (sudahSelesai) {
      alihkanKeSudahSelesai(sudahSelesai)
      return
    }

    if (tokenInput.trim().toUpperCase() !== token.trim().toUpperCase()) {
      alert('Token yang Anda tulis belum sesuai dengan token di atas. Silakan tulis ulang token dengan benar.')
      return
    }

    const bankSoalFinal = susunSoalBerdasarkanMapel(mapel)
    if (bankSoalFinal.length === 0) {
      alert('Soal belum tersedia untuk mata pelajaran ini.')
      return
    }

    setBankSoalAktif(bankSoalFinal)
    setNomorAktif(1)
    setHalaman('konfirmasiTes')
  }

  const mulaiUjian = () => {
    masukLayarPenuh()

    const infoJadwal = getInfoJadwalMapel(mapel)
    if (!infoJadwal.diizinkan) {
      alert(infoJadwal.pesan)
      keluarKeHalamanAwal()
      return
    }

    if (cekLembagaTerkunci(namaLembaga)) {
      alert('Akses untuk SDN KROPAK 1 telah digembok. Tidak dapat memulai ujian.')
      setHalaman('login')
      return
    }

    const sudahSelesai = cariRekamanSelesai(
      username,
      namaLembaga,
      namaPesertaManual.trim() || 'PESERTA TRY OUT TKA 1',
      mapel
    )
    if (sudahSelesai) {
      alihkanKeSudahSelesai(sudahSelesai)
      return
    }

    const soalSiap =
      bankSoalAktif.length > 0 ? bankSoalAktif : susunSoalBerdasarkanMapel(mapel)
    if (soalSiap.length > 0) {
      setBankSoalAktif(soalSiap)
    }

    setJawaban({})
    setRagu([])
    setNomorAktif(1)
    setSisaWaktu(75 * 60)
    setJumlahPelanggaran(0)
    setModalPeringatanPelanggaran(null)
    setLihatDaftar(false)
    setLihatInfo(false)
    setHalaman('ujian')
  }

  const pilihJawaban = (nomorTampil: number, nilai: any) => {
    setJawaban((lama: Jawaban) => ({
      ...lama,
      [nomorTampil]: nilai
    }))
  }

  const pilihJawabanKompleks = (nomorTampil: number, nilai: string) => {
    const lama: string[] = jawaban[nomorTampil] || []
    const baru = lama.includes(nilai)
      ? lama.filter(item => item !== nilai)
      : [...lama, nilai]
    pilihJawaban(nomorTampil, baru)
  }

  const pilihBaris = (nomorTampil: number, baris: number, nilai: string) => {
    const lama = jawaban[nomorTampil] || {}
    pilihJawaban(nomorTampil, {
      ...lama,
      [baris]: nilai
    })
  }

  const tandaiRagu = () => {
    const nomorAman = bankSoalAktif.length > 0
      ? Math.min(Math.max(nomorAktif, 1), bankSoalAktif.length)
      : nomorAktif
    setRagu(lama =>
      lama.includes(nomorAman)
        ? lama.filter(n => n !== nomorAman)
        : [...lama, nomorAman]
    )
  }

  const LogoTutWuri = () => (
    <div className="pus-logo">
      {!logoError ? (
        <img
          src={`${import.meta.env.BASE_URL}logo-tutwuri.png`}
          alt="Logo Tut Wuri Handayani"
          onError={() => setLogoError(true)}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      ) : (
        <span>🎓</span>
      )}
    </div>
  )

  const Header = ({ peserta = false, reviu = false }: { peserta?: boolean; reviu?: boolean }) => (
    <header
      className={`anbk-header ${peserta ? 'header-peserta-mode' : ''}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
        padding: '0 3.5%',
        minHeight: '84px',
        boxSizing: 'border-box'
      }}
    >
      <div className="anbk-brand">
        <LogoTutWuri />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.4 }}>
          <TeksTetap as="strong" teks="PUSMENDIK" />
          <TeksTetap as="small" teks="APLIKASI TRY OUT TKA 1" />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#ffffff' }}>
        {reviu && (
          <span style={{ fontSize: '13px', color: '#ffffff', fontWeight: 500 }}>Reviu Hasil Simulasi</span>
        )}
        {peserta && (
          <TeksTetap
            as="span"
            teks={labelPesertaKanan}
            style={{ fontSize: '14px', fontWeight: 500, color: '#ffffff' }}
          />
        )}
        <button
          type="button"
          onClick={masukLayarPenuh}
          title="Aktifkan Layar Penuh"
          style={{
            background: isFullscreenAktif ? '#16a34a' : 'rgba(255,255,255,0.18)',
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.45)',
            borderRadius: '6px',
            padding: '6px 10px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {isFullscreenAktif ? '✓ Fullscreen' : '⛶ Fullscreen'}
        </button>
        <span
          title="Simulasi TKA"
          style={{
            background: '#60a5fa',
            borderRadius: '6px',
            width: '32px',
            height: '32px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '17px',
            lineHeight: 1
          }}
        >
          🎓
        </span>
      </div>
    </header>
  )

  if (halaman === 'awal') {
    return (
      <div key={`awal-${sesiKey}`} className="awal-page">
        <header className="awal-header" style={{ justifyContent: 'space-between', padding: '12px 24px' }}>
          <div className="awal-brand">
            <LogoTutWuri />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.35 }}>
              <TeksTetap as="strong" teks="PUSMENDIK" />
              <TeksTetap as="small" teks="APLIKASI TRY OUT TKA 1" />
            </div>
          </div>

          <button
            type="button"
            onClick={masukLayarPenuh}
            style={{
              background: isFullscreenAktif ? '#16a34a' : 'rgba(255,255,255,0.18)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.45)',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {isFullscreenAktif ? '✓ Mode Layar Penuh' : '⛶ Layar Penuh'}
          </button>
        </header>

        <main className="awal-main">
          <div className="awal-card">
            <div className="awal-icon">🎓</div>
            <TeksTetap
              as="h1"
              teks="TRY OUT TKA 1"
              style={{ color: '#0f172a', fontWeight: 800 }}
            />
            <p className="awal-subtitle">Pilih jenjang dan mata pelajaran untuk memulai simulasi</p>

            <div className="awal-group">
              <label>📚 &nbsp;Jenjang Pendidikan:</label>
              <select
                value={jenjang}
                onChange={e => {
                  setJenjang(e.target.value)
                  setMapel('')
                }}
              >
                <option value="SD/MI/Sederajat">SD/MI/Sederajat</option>
                <option value="SMP/MTs/Sederajat">SMP/MTs/Sederajat</option>
                <option value="SMA/MA/SMK/MAK/Sederajat">SMA/MA/SMK/MAK/Sederajat</option>
              </select>
              {!jenjangValid && (
                <div style={{ marginTop: '6px', color: '#64748b', fontSize: '13px' }}>
                  (Kosong / tidak tersedia)
                </div>
              )}
            </div>

            <div className="awal-group">
              <label>▣ &nbsp;Jenis Mata Pelajaran:</label>
              <select
                value={jenis}
                onChange={e => {
                  setJenis(e.target.value)
                  setMapel('')
                }}
              >
                <option value="Mata Pelajaran Wajib">Mata Pelajaran Wajib</option>
                <option value="Mata Pelajaran Pilihan">Mata Pelajaran Pilihan</option>
              </select>
              {jenjangValid && !jenisValid && (
                <div style={{ marginTop: '6px', color: '#64748b', fontSize: '13px' }}>
                  (Kosong / tidak tersedia)
                </div>
              )}
            </div>

            <div className="awal-group">
              <label>📖 &nbsp;Mata Pelajaran:</label>
              <select value={mapel} onChange={e => setMapel(e.target.value)}>
                <option value="">Pilih mata pelajaran...</option>
                {daftarMapel.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {jenisValid && mapel !== '' && !mapelValid && (
                <div style={{ marginTop: '6px', color: '#64748b', fontSize: '13px' }}>
                  (Kosong / belum tersedia)
                </div>
              )}
              {mapelValid && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    lineHeight: 1.45,
                    background: infoJadwalAktif.diizinkan ? '#ecfdf5' : '#fef2f2',
                    border: `1px solid ${infoJadwalAktif.diizinkan ? '#a7f3d0' : '#fecaca'}`,
                    color: infoJadwalAktif.diizinkan ? '#065f46' : '#991b1b'
                  }}
                >
                  <strong>Jadwal Pengerjaan:</strong> {infoJadwalAktif.labelTanggal} (WIB).{' '}
                  {infoJadwalAktif.diizinkan
                    ? 'Akses dibuka hari ini.'
                    : 'Di luar tanggal tersebut aplikasi tidak dapat dikerjakan.'}
                </div>
              )}
            </div>

            <button className="awal-button" onClick={mulaiSimulasi}>
              ▶ &nbsp; Mulai Ujian
            </button>
          </div>

          <div className="awal-copyright">
            Copyright © 2026 <TeksTetap as="span" teks="Pusmendik" />. All rights reserved.
          </div>
        </main>
      </div>
    )
  }

  if (halaman === 'login') {
    return (
      <div key={`login-${sesiKey}`} className="login-page">
        <Header />
        <main className="login-main">
          <form
            className="login-card"
            autoComplete="off"
            onSubmit={e => {
              e.preventDefault()
              loginPeserta()
            }}
          >
            <h3>Selamat Datang</h3>
            <p>Silakan login untuk memulai simulasi</p>

            <div className="login-field">
              <span>👤</span>
              <input
                type="text"
                name={`tka_user_${sesiKey}`}
                autoComplete="off"
                placeholder="Username"
                value={username}
                onChange={e => {
                  setUsername(e.target.value)
                  if (errorLogin && !isLembagaTerkunci) setErrorLogin('')
                }}
              />
            </div>

            <div className="login-field">
              <span>🔒</span>
              <input
                type="text"
                name={`tka_kode_akses_${sesiKey}`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                data-form-type="other"
                data-lpignore="true"
                placeholder="Password"
                value={password}
                onChange={e => {
                  setPassword(e.target.value)
                  if (errorLogin && !isLembagaTerkunci) setErrorLogin('')
                }}
                style={
                  {
                    WebkitTextSecurity: showPassword ? 'none' : 'disc',
                    textSecurity: showPassword ? 'none' : 'disc'
                  } as any
                }
              />
              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '◉'}
              </button>
            </div>

            <div
              className="login-field"
              style={{
                borderColor: isLembagaTerkunci ? '#dc2626' : undefined,
                backgroundColor: isLembagaTerkunci ? '#fef2f2' : undefined
              }}
            >
              <span>{isLembagaTerkunci ? '🔒' : '🏫'}</span>
              <select
                name={`tka_lembaga_${sesiKey}`}
                value={namaLembaga}
                onChange={e => {
                  const pilihan = e.target.value
                  setNamaLembaga(pilihan)
                  if (cekLembagaTerkunci(pilihan)) {
                    setErrorLogin(
                      `Akses untuk ${pilihan} telah digembok karena sudah menyelesaikan pengerjaan (Bahasa Indonesia & Matematika).`
                    )
                  } else {
                    setErrorLogin('')
                  }
                }}
                style={{
                  color: isLembagaTerkunci
                    ? '#dc2626'
                    : namaLembaga
                      ? '#0f172a'
                      : '#77818d',
                  fontWeight: isLembagaTerkunci ? 700 : 400
                }}
              >
                <option value="">Nama Lembaga / Sekolah...</option>
                {DAFTAR_SD_24.map(sd => {
                  const terkunci = cekLembagaTerkunci(sd)
                  return (
                    <option key={sd} value={sd}>
                      {terkunci ? `🔒 ${sd} (Terkunci)` : sd}
                    </option>
                  )
                })}
              </select>
            </div>

            {errorLogin && (
              <div
                style={{
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  color: '#dc2626',
                  fontSize: '13px',
                  fontWeight: 600,
                  marginBottom: '12px',
                  textAlign: 'left',
                  lineHeight: 1.45
                }}
              >
                {errorLogin}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={isLembagaTerkunci}
              style={{
                backgroundColor: isLembagaTerkunci ? '#94a3b8' : undefined,
                cursor: isLembagaTerkunci ? 'not-allowed' : 'pointer'
              }}
            >
              {isLembagaTerkunci ? '🔒 SDN KROPAK 1 Terkunci' : 'Login'}
            </button>
          </form>
        </main>
      </div>
    )
  }

  if (halaman === 'konfirmasi') {
    return (
      <div key={`konfirmasi-${sesiKey}`} className="konfirmasi-page">
        <Header peserta />

        <main className="konfirmasi-layout">
          <section className="token-card">
            <div className="token-content">
              <span>Token :</span>
              <strong>{token}</strong>
              <button type="button" onClick={refreshToken}>Refresh</button>
            </div>
          </section>

          <section className="data-card">
            <div className="data-content">
              <h2>Konfirmasi data Peserta</h2>

              <div className="data-group">
                <label>Username</label>
                <div className="readonly-value">{username}</div>
              </div>

              <div className="data-group">
                <label>Nama Peserta</label>
                <div className="readonly-value">
                  <TeksTetap as="span" teks={labelPesertaKanan} />
                </div>
              </div>

              <div className="data-group">
                <label>Nama Lembaga</label>
                <div className="readonly-value">{namaLembaga}</div>
              </div>

              <div className="data-group">
                <label>Jenis Kelamin</label>
                <select
                  value={jenisKelamin}
                  onChange={e => setJenisKelamin(e.target.value)}
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="Laki-Laki">Laki-Laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              <div className="data-group">
                <label>Mata Ujian</label>
                <div className="readonly-value">{mapel}</div>
              </div>

              <div className="data-group">
                <label>Nama Peserta</label>
                <input
                  key={`nama-peserta-manual-${sesiKey}`}
                  type="text"
                  name={`nama_peserta_tulis_tangan_${sesiKey}`}
                  autoComplete="new-password"
                  autoCorrect="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  readOnly={lockAutofillNama}
                  placeholder="Ketikkan Nama Peserta"
                  value={namaPesertaManual}
                  onFocus={() => {
                    if (lockAutofillNama) setLockAutofillNama(false)
                  }}
                  onChange={e => setNamaPesertaManual(e.target.value)}
                />
              </div>

              <div className="data-group">
                <label>Tanggal Lahir</label>
                <div className="tanggal-row">
                  <select value={hari} onChange={e => setHari(e.target.value)}>
                    <option value="">Hari</option>
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>

                  <select value={bulan} onChange={e => setBulan(e.target.value)}>
                    <option value="">Bulan</option>
                    {[
                      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
                    ].map((item, i) => (
                      <option key={item} value={i + 1}>{item}</option>
                    ))}
                  </select>

                  <select value={tahun} onChange={e => setTahun(e.target.value)}>
                    <option value="">Tahun</option>
                    {Array.from({ length: 40 }, (_, i) => (
                      <option key={i} value={2026 - i}>{2026 - i}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="data-group token-input-group">
                <label>Token</label>
                <input
                  key={`token-input-${token}-${sesiKey}`}
                  type="text"
                  name={`manual_kode_token_${token}_${sesiKey}`}
                  autoComplete="new-password"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Ketikkan Token sesuai di atas"
                  value={tokenInput}
                  onChange={e => setTokenInput(e.target.value.toUpperCase())}
                />
              </div>

              <button type="button" className="submit-data" onClick={submitKonfirmasi}>
                Submit
              </button>
            </div>
          </section>
        </main>
      </div>
    )
  }

  if (halaman === 'konfirmasiTes') {
    return (
      <div className="login-page">
        <Header peserta />
        <main className="tes-main">
          <section className="tes-card">
            <h2>Konfirmasi Tes</h2>
            <div className="tes-group">
              <label>Nama Tes</label>
              <div>{mapel}</div>
            </div>
            <div className="tes-group">
              <label>Status Tes</label>
              <div>Tes Baru (1x Pengerjaan)</div>
            </div>
            <div className="tes-group">
              <label>Jadwal Pengerjaan</label>
              <div>{infoJadwalAktif.labelTanggal}</div>
            </div>
            <div className="tes-group">
              <label>Mode Pengawasan</label>
              <div>Anti-Nyontek Aktif (Maks. {BATAS_PELANGGARAN_ANTI_CONTEK}x pindah/keluar layar)</div>
            </div>
            <div className="tes-group">
              <label>Waktu Tes</label>
              <div>{waktuTes}</div>
            </div>
            <div className="tes-group">
              <label>Alokasi Waktu Tes</label>
              <div>75 Menit</div>
            </div>
            <button className="login-button" onClick={mulaiUjian}>
              Mulai
            </button>
          </section>
        </main>
      </div>
    )
  }

  if (halaman === 'konfirmasiSelesai') {
    return (
      <div className="login-page" style={{ position: 'relative' }}>
        <Header peserta />
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100dvh',
          background: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999
        }}>
          <div style={{
            background: '#ffffff',
            padding: '32px',
            borderRadius: '16px',
            width: '450px',
            maxWidth: '92vw',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            textAlign: 'left'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '20px', color: '#1e293b' }}>Konfirmasi Tes</h3>
            {modalPeringatanPelanggaran && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                borderRadius: '8px',
                padding: '10px 12px',
                fontSize: '13px',
                fontWeight: 600,
                marginBottom: '14px',
                lineHeight: 1.5
              }}>
                {modalPeringatanPelanggaran}
              </div>
            )}
            <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, marginBottom: '24px' }}>
              Terimakasih telah berpartisipasi dalam tes ini. Silahkan tekan tombol <span style={{ background: '#dc2626', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>SELESAI TES</span> untuk mengakhiri tes (setelah selesai, mapel ini tidak dapat dikerjakan ulang). Atau tekan tombol <span style={{ background: '#059669', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>KEMBALI</span> untuk kembali ke halaman tes.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-start' }}>
              <button
                type="button"
                disabled={sedangMengirim}
                onClick={kirimNilaiKeGuru}
                style={{
                  background: sedangMengirim ? '#9ca3af' : '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: sedangMengirim ? 'not-allowed' : 'pointer'
                }}
              >
                {sedangMengirim ? 'MEMPROSES...' : 'SELESAI TES'}
              </button>
              <button
                type="button"
                disabled={sedangMengirim || jumlahPelanggaran >= BATAS_PELANGGARAN_ANTI_CONTEK}
                onClick={() => {
                  setModalPeringatanPelanggaran(null)
                  setHalaman('ujian')
                }}
                style={{
                  background: jumlahPelanggaran >= BATAS_PELANGGARAN_ANTI_CONTEK ? '#94a3b8' : '#059669',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: sedangMengirim || jumlahPelanggaran >= BATAS_PELANGGARAN_ANTI_CONTEK ? 'not-allowed' : 'pointer'
                }}
              >
                KEMBALI
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (halaman === 'reviu') {
    const jumlahSoalReviu = bankSoalAktif.length

    return (
      <div className="login-page" style={{ background: '#2563eb', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
        <Header peserta reviu />

        <main style={{ flex: 1, padding: '30px 5%' }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '30px',
            maxWidth: '1000px',
            margin: '0 auto',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
          }}>
            {pesanSudahSelesai && (
              <div
                style={{
                  background: '#fef3c7',
                  border: '1px solid #f59e0b',
                  color: '#92400e',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  marginBottom: '20px',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              >
                {pesanSudahSelesai}
              </div>
            )}

            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                background: '#0284c7',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto',
                color: '#fff',
                fontSize: '20px'
              }}>
                📈
              </div>
              <h2 style={{ margin: 0, fontSize: '22px', color: '#1e293b' }}>Reviu Jawaban Simulasi</h2>
              <div style={{
                display: 'inline-block',
                background: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '20px',
                padding: '6px 16px',
                marginTop: '10px',
                fontSize: '13px',
                color: '#334155'
              }}>
                📖 &nbsp;{mapel || 'Matematika - SD Sederajat (Paket 1)'}
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '100px 1fr',
              background: '#3b82f6',
              color: '#ffffff',
              padding: '12px 16px',
              borderRadius: '8px 8px 0 0',
              fontWeight: 600,
              fontSize: '14px'
            }}>
              <div>No.</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>👤 Jawaban Anda</div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderTop: 'none', borderRadius: '0 0 8px 8px', marginBottom: '30px' }}>
              {bankSoalAktif.map(soal => {
                const jawabSiswa = jawaban[soal.nomor]
                let teksJawabanSiswa = '-'

                if (jawabSiswa !== undefined && jawabSiswa !== null) {
                  if (soal.tipe === 'pg') {
                    const pilihanObj = soal.opsi?.find(o => o.kode === jawabSiswa)
                    teksJawabanSiswa = pilihanObj ? pilihanObj.teks : jawabSiswa
                  } else if (soal.tipe === 'pgk' && Array.isArray(jawabSiswa) && jawabSiswa.length > 0) {
                    teksJawabanSiswa = jawabSiswa.map(kode => {
                      const o = soal.opsi?.find(item => item.kode === kode)
                      return o ? o.teks : kode
                    }).join(', ')
                  } else if (typeof jawabSiswa === 'string' && jawabSiswa.trim() !== '') {
                    teksJawabanSiswa = jawabSiswa
                  } else if (Array.isArray(jawabSiswa) && jawabSiswa.length > 0) {
                    teksJawabanSiswa = jawabSiswa.join(', ')
                  } else if (typeof jawabSiswa === 'object' && Object.keys(jawabSiswa).length > 0) {
                    teksJawabanSiswa = Object.entries(jawabSiswa)
                      .map(([k, v]) => `${k}-${v}`)
                      .join(', ')
                  }
                }

                return (
                  <div key={soal.nomor} style={{
                    display: 'grid',
                    gridTemplateColumns: '100px 1fr',
                    padding: '16px',
                    borderBottom: '1px solid #f1f5f9',
                    alignItems: 'center',
                    background: soal.nomor % 2 === 0 ? '#fafafa' : '#ffffff'
                  }}>
                    <div style={{ fontWeight: 600, color: '#334155' }}>
                      No. {soal.nomor}
                    </div>
                    <div style={{ color: '#0f172a', paddingRight: '12px' }}>
                      <span style={{ borderLeft: '3px solid #3b82f6', paddingLeft: '10px', display: 'block' }}>
                        {teksJawabanSiswa}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '20px 24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  background: '#1e3a8a',
                  color: '#fff',
                  width: '44px',
                  height: '44px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px'
                }}>
                  📋
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '16px', color: '#1e293b' }}>Total Soal</strong>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>
                    {jumlahSoalReviu} Pertanyaan — Jawaban Anda telah tersimpan (Pelanggaran layar: {jumlahPelanggaran}x)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={keluarKeHalamanAwal}
                style={{
                  background: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                🚪 &nbsp;Keluar
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const totalSoalAktif = bankSoalAktif.length > 0 ? bankSoalAktif.length : 1
  const indeksSoalAman = Math.min(Math.max(nomorAktif - 1, 0), totalSoalAktif - 1)
  const soalAktif = bankSoalAktif[indeksSoalAman] || bankSoalAktif[0]
  const nomorTampilSoal = soalAktif?.nomor ?? indeksSoalAman + 1
  const daftarNomorAktif = Array.from({ length: totalSoalAktif }, (_, i) => i + 1)

  const isBindo = mapel === 'Bahasa Indonesia - SD Sederajat (Paket 1)'
  const isMtkKelas6 = mapel === 'Matematika - SD Sederajat (Paket 1)'
  const isSepatuAdikGroup = Boolean(isBindo && soalAktif && [7, 8, 9, 10].includes(soalAktif.nomorAsli))
  const isMtkGambarBesarTanpaTeks = Boolean(
    isMtkKelas6 &&
      soalAktif &&
      !soalAktif.bacaanTeks &&
      [2, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].includes(soalAktif.nomorAsli)
  )
  const isBindoGambar1to4 = Boolean(isBindo && soalAktif && [1, 2, 3, 4].includes(soalAktif.nomorAsli))
  const isBindoGambarScrollPenuh = Boolean(
    isBindo && soalAktif && NOMOR_BINDO_GAMBAR_SCROLL_PENUH.includes(soalAktif.nomorAsli)
  )
  const isBindoNomor20_29_30 = Boolean(
    isBindo && soalAktif && [20, 29, 30].includes(soalAktif.nomorAsli)
  )
  const isBindoGambarBesarTanpaTeks = Boolean(
    isBindo &&
      soalAktif &&
      !isBindoGambarScrollPenuh &&
      [10, 11, 12, 13, 19, 22, 25, 28].includes(soalAktif.nomorAsli)
  )
  const isBindoPasKotakPutih = Boolean(
    isBindo &&
      soalAktif &&
      !isBindoGambarScrollPenuh &&
      [25, 28].includes(soalAktif.nomorAsli)
  )
  const isBindoGambarScrollBesar = Boolean(
    isBindo && soalAktif && [19, 23, 24, 26, 27].includes(soalAktif.nomorAsli)
  )
  const isBindoNomor18GambarSaja = Boolean(isBindo && soalAktif && soalAktif.nomorAsli === 18)
  const isBindoNo4GambarSaja = Boolean(isBindo && soalAktif && soalAktif.nomorAsli === 4)

  const ukuranFontSeragam = `${ukuranFont}px`

  return (
    <div className="login-page" style={{ userSelect: 'none' }}>
      <Header peserta />

      {modalPeringatanPelanggaran && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '24px',
              maxWidth: '440px',
              width: '100%',
              boxShadow: '0 20px 30px rgba(0,0,0,0.25)',
              textAlign: 'left',
              borderTop: '5px solid #dc2626'
            }}
          >
            <h3 style={{ margin: '0 0 10px 0', color: '#b91c1c', fontSize: '18px' }}>
              ⚠️ Peringatan Anti-Nyontek
            </h3>
            <p style={{ margin: '0 0 18px 0', color: '#334155', fontSize: '14px', lineHeight: 1.6 }}>
              {modalPeringatanPelanggaran}
            </p>
            <button
              type="button"
              onClick={() => {
                setModalPeringatanPelanggaran(null)
                masukLayarPenuh()
              }}
              style={{
                background: '#1d4ed8',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 18px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Saya Mengerti & Lanjutkan Ujian
            </button>
          </div>
        </div>
      )}

      <main className="lembar-ujian">
        <div className="ujian-top">
          <div className="judul-soal-area">
            <strong>Soal nomor {nomorTampilSoal}</strong>

            <div className="pengatur-font">
              <span>Ukuran font soal:</span>
              <button onClick={() => setUkuranFont(14)}>A</button>
              <button onClick={() => setUkuranFont(16)}>A</button>
              <button onClick={() => setUkuranFont(20)}>A</button>
            </div>
          </div>

          <div className="ujian-tools">
            <button onClick={() => setLihatInfo(!lihatInfo)}>INFORMASI SOAL</button>

            <button type="button" onClick={masukLayarPenuh}>
              {isFullscreenAktif ? '✓ Layar Penuh' : '⛶ Layar Penuh'}
            </button>

            <span
              title="Jumlah terdeteksi pindah tab / keluar layar"
              style={{
                background: jumlahPelanggaran > 0 ? '#fef2f2' : '#f1f5f9',
                color: jumlahPelanggaran > 0 ? '#b91c1c' : '#334155',
                border: `1px solid ${jumlahPelanggaran > 0 ? '#fca5a5' : '#cbd5e1'}`,
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12.5px',
                fontWeight: 600
              }}
            >
              🛡️ Pelanggaran: {jumlahPelanggaran}/{BATAS_PELANGGARAN_ANTI_CONTEK}
            </span>

            <span className={sisaWaktu < 300 ? 'timer-warning' : ''}>
              Sisa Waktu : <strong>{formatWaktu(sisaWaktu)}</strong>
            </span>

            <button onClick={() => setLihatDaftar(!lihatDaftar)}>Daftar Soal ▦</button>
          </div>
        </div>

        {lihatInfo && (
          <div className="info-soal">
            <strong>Informasi Soal</strong>
            <p>
              {isMtkKelas6
                ? 'Baca deskripsi dan perhatikan gambar ilustrasi di sebelah kiri, lalu jawab pertanyaan di sebelah kanan dengan teliti.'
                : 'Bacalah cerita dengan cermat. Jawablah setiap soal sesuai petunjuk. Periksa kembali jawaban sebelum mengakhiri tes.'}
            </p>
            <button onClick={() => setLihatInfo(false)}>Tutup</button>
          </div>
        )}

        {lihatDaftar && (
          <div className="daftar-soal-panel">
            <div className="daftar-soal-header">
              <strong>Daftar Soal</strong>
              <button className="tutup-daftar" onClick={() => setLihatDaftar(false)}>×</button>
            </div>

            <div className="daftar-soal-grid">
              {daftarNomorAktif.map(n => (
                <button
                  key={n}
                  className={`
                    ${nomorTampilSoal === n ? 'aktif' : ''}
                    ${jawaban[n] !== undefined ? 'terjawab' : ''}
                    ${ragu.includes(n) ? 'ditandai-ragu' : ''}
                  `}
                  onClick={() => {
                    pindahKeNomor(n)
                    setLihatDaftar(false)
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="ujian-mapel">{mapel}</div>

        {soalAktif && (
          <div
            key={`soal-${mapel}-${nomorTampilSoal}-${soalAktif.nomorAsli}`}
            className="area-soal"
            style={{ fontSize: ukuranFontSeragam }}
          >
            <div
              ref={bacaanRef}
              className="bacaan-soal"
              style={{
                fontSize: ukuranFontSeragam,
                height: '440px',
                maxHeight: '440px',
                overflowY: isBindoNomor18GambarSaja || isBindoNo4GambarSaja ? 'hidden' : 'auto',
                overflowX: isBindoNomor18GambarSaja || isBindoNo4GambarSaja ? 'hidden' : 'auto',
                padding: isSepatuAdikGroup
                  ? '14px 16px 36px 12px'
                  : isBindoNomor20_29_30 || isBindoGambarScrollPenuh
                    ? '12px 14px 44px 10px'
                    : isMtkKelas6
                      ? '10px 12px 24px 8px'
                      : isBindoNo4GambarSaja
                        ? '6px'
                        : isBindoNomor18GambarSaja
                          ? '10px'
                          : isBindoGambarScrollBesar
                            ? '10px'
                            : '12px 14px 28px 10px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent:
                  isBindoNomor18GambarSaja ||
                  isBindoNo4GambarSaja ||
                  isMtkGambarBesarTanpaTeks
                    ? 'center'
                    : 'flex-start',
                alignItems: isSepatuAdikGroup || isBindoNomor20_29_30 || isBindoGambarScrollPenuh
                  ? 'stretch'
                  : 'center'
              }}
            >
              {soalAktif.bacaanJudul && (
                <h3
                  style={{
                    marginTop: '2px',
                    marginBottom: '12px',
                    textAlign: 'center',
                    color: '#1e293b',
                    width: '100%',
                    fontSize: '1em',
                    fontWeight: 700
                  }}
                >
                  {soalAktif.bacaanJudul}
                </h3>
              )}

              {soalAktif.bacaanTeks && soalAktif.bacaanTeks.length > 0 && (
                <div
                  style={{
                    fontSize: '1em',
                    textAlign: 'left',
                    lineHeight: isSepatuAdikGroup ? 1.75 : 1.7,
                    marginBottom: '10px',
                    paddingBottom: isSepatuAdikGroup ? '24px' : '6px',
                    width: '100%'
                  }}
                >
                  {soalAktif.bacaanTeks.map((paragraf, idx) => (
                    <p
                      key={idx}
                      style={{
                        fontSize: '1em',
                        marginTop: 0,
                        marginBottom: isSepatuAdikGroup
                          ? idx === soalAktif.bacaanTeks!.length - 1
                            ? '28px'
                            : '14px'
                          : idx === soalAktif.bacaanTeks!.length - 1
                            ? '12px'
                            : '10px',
                        textIndent: isBindo ? '2em' : '0'
                      }}
                    >
                      {paragraf}
                    </p>
                  ))}
                </div>
              )}

              {soalAktif.bacaanList && soalAktif.bacaanList.length > 0 && (
                <ul
                  style={{
                    fontSize: '1em',
                    textAlign: 'left',
                    lineHeight: 1.7,
                    marginTop: '-4px',
                    marginBottom: '12px',
                    paddingLeft: '24px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                >
                  {soalAktif.bacaanList.map((item, idx) => (
                    <li key={idx} style={{ fontSize: '1em', marginBottom: '4px' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {soalAktif.bacaanTabel && (
                <div style={{ fontSize: '1em', width: '100%', marginBottom: '12px', overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '1em',
                      background: '#ffffff'
                    }}
                  >
                    <thead>
                      <tr>
                        {soalAktif.bacaanTabel.headers.map((head, idx) => (
                          <th
                            key={idx}
                            style={{
                              fontSize: '1em',
                              border: '1px solid #cbd5e1',
                              background: '#e2e8f0',
                              color: '#0f172a',
                              padding: '8px 12px',
                              textAlign: 'left',
                              fontWeight: 700
                            }}
                          >
                            {head}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {soalAktif.bacaanTabel.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              style={{
                                fontSize: '1em',
                                border: '1px solid #cbd5e1',
                                padding: '8px 12px',
                                color: '#1e293b'
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {soalAktif.bacaanGambar && (
                <GambarSoal
                  srcRaw={soalAktif.bacaanGambar}
                  alt={`Ilustrasi Soal ${nomorTampilSoal}`}
                  nomorAsli={soalAktif.nomorAsli}
                  isMtk={isMtkKelas6}
                  isBindoGambar1to4={isBindoGambar1to4}
                  fullWidthScroll={isBindoGambarScrollBesar || isBindoNomor20_29_30}
                  expandFullWidth={isBindoNo4GambarSaja || isBindoGambarScrollPenuh || isBindoNomor20_29_30}
                  fitInsideBox={isBindoNo4GambarSaja}
                  maxHeight={
                    isBindoNomor20_29_30 || isBindoGambarScrollPenuh
                      ? 'none'
                      : isBindoNo4GambarSaja || isBindoNomor18GambarSaja
                        ? '410px'
                        : isMtkKelas6
                          ? '320px'
                          : isBindoPasKotakPutih
                            ? '360px'
                            : isBindoGambarScrollBesar
                              ? '360px'
                              : isBindoGambarBesarTanpaTeks
                                ? '380px'
                                : isBindoGambar1to4
                                  ? '290px'
                                  : '260px'
                  }
                />
              )}

              {soalAktif.bacaanTeksBawah && soalAktif.bacaanTeksBawah.length > 0 && (
                <div style={{ fontSize: '1em', textAlign: 'left', lineHeight: 1.65, marginTop: '6px', marginBottom: '12px', width: '100%' }}>
                  {soalAktif.bacaanTeksBawah.map((paragraf, idx) => (
                    <p key={idx} style={{ fontSize: '1em', marginTop: 0, marginBottom: '8px' }}>
                      {paragraf}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div
              ref={pertanyaanRef}
              className="pertanyaan-soal"
              style={{
                fontSize: ukuranFontSeragam,
                height: '440px',
                maxHeight: '440px',
                overflowY: 'auto',
                paddingRight: '12px',
                boxSizing: 'border-box'
              }}
            >
              <p className="teks-pertanyaan" style={{ fontSize: '1em', marginBottom: soalAktif.pertanyaanList ? '8px' : undefined }}>
                {soalAktif.pertanyaan}
              </p>

              {soalAktif.pertanyaanList && soalAktif.pertanyaanList.length > 0 && (
                <div
                  style={{
                    fontSize: '1em',
                    textAlign: 'left',
                    lineHeight: 1.65,
                    marginBottom: '10px',
                    paddingLeft: '14px'
                  }}
                >
                  {soalAktif.pertanyaanList.map((baris, idx) => (
                    <div key={idx} style={{ fontSize: '1em', marginBottom: '3px' }}>
                      {baris}
                    </div>
                  ))}
                </div>
              )}

              {soalAktif.pertanyaanPenutup && (
                <p className="teks-pertanyaan" style={{ fontSize: '1em', marginTop: '4px', marginBottom: '12px' }}>
                  {soalAktif.pertanyaanPenutup}
                </p>
              )}

              {soalAktif.tipe === 'pgk' && (
                <p className="petunjuk-soal" style={{ fontSize: '1em', color: '#2563eb', fontWeight: 500, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>🔗</span> {soalAktif.petunjuk || 'Klik pada setiap pilihan jawaban benar! Jawaban benar lebih dari satu.'}
                </p>
              )}

              {soalAktif.petunjuk && soalAktif.tipe !== 'pgk' && (
                <p className="petunjuk-soal" style={{ fontSize: '1em', color: '#2563eb', fontWeight: 500, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>🔗</span> {soalAktif.petunjuk}
                </p>
              )}

              {soalAktif.tipe === 'pg' &&
                soalAktif.opsi?.map(item => (
                  <label
                    className="pilihan-jawaban"
                    key={item.kode}
                    style={{
                      fontSize: '1em',
                      display: 'flex',
                      alignItems: item.gambar ? 'flex-start' : 'center',
                      gap: '10px',
                      cursor: 'pointer',
                      marginBottom: '12px'
                    }}
                  >
                    <input
                      type="radio"
                      name={`soal-${nomorTampilSoal}`}
                      checked={jawaban[nomorTampilSoal] === item.kode}
                      onChange={() => pilihJawaban(nomorTampilSoal, item.kode)}
                      style={{ marginTop: item.gambar ? '4px' : undefined }}
                    />
                    <span style={{ fontSize: '1em', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '1em' }}>{item.teks}</span>
                      {item.gambar && (
                        <GambarOpsi srcRaw={item.gambar} alt={`Opsi ${item.kode} Soal ${nomorTampilSoal}`} />
                      )}
                    </span>
                  </label>
                ))}

              {soalAktif.tipe === 'pgk' &&
                soalAktif.opsi?.map(item => (
                  <label
                    className="pilihan-jawaban pilihan-kompleks"
                    key={item.kode}
                    style={{
                      fontSize: '1em',
                      display: 'flex',
                      alignItems: item.gambar ? 'flex-start' : 'center',
                      gap: '10px',
                      cursor: 'pointer',
                      marginBottom: '12px'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={(jawaban[nomorTampilSoal] || []).includes(item.kode)}
                      onChange={() => pilihJawabanKompleks(nomorTampilSoal, item.kode)}
                      style={{ marginTop: item.gambar ? '4px' : undefined }}
                    />
                    <span style={{ fontSize: '1em', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '1em' }}>{item.teks}</span>
                      {item.gambar && (
                        <GambarOpsi srcRaw={item.gambar} alt={`Opsi ${item.kode} Soal ${nomorTampilSoal}`} />
                      )}
                    </span>
                  </label>
                ))}

              {soalAktif.tipe === 'tabel' &&
                soalAktif.kolomTabel &&
                soalAktif.barisTabel && (
                  <div className="tabel-jawaban" style={{ fontSize: '1em' }}>
                    <div className="tabel-header" style={{ fontSize: '1em' }}>
                      <span>No.</span>
                      <span>Pernyataan</span>
                      <span>{soalAktif.kolomTabel[0]}</span>
                      <span>{soalAktif.kolomTabel[1]}</span>
                    </div>

                    {soalAktif.barisTabel.map((teks, i) => {
                      const kolom1 = soalAktif.kolomTabel![0]
                      const kolom2 = soalAktif.kolomTabel![1]

                      return (
                        <div className="tabel-baris" key={i} style={{ fontSize: '1em' }}>
                          <span>{i + 1}</span>
                          <span>{teks}</span>
                          <label>
                            <input
                              type="radio"
                              name={`soal${nomorTampilSoal}-${i + 1}`}
                              checked={jawaban[nomorTampilSoal]?.[i + 1] === kolom1}
                              onChange={() => pilihBaris(nomorTampilSoal, i + 1, kolom1)}
                            />
                          </label>
                          <label>
                            <input
                              type="radio"
                              name={`soal${nomorTampilSoal}-${i + 1}`}
                              checked={jawaban[nomorTampilSoal]?.[i + 1] === kolom2}
                              onChange={() => pilihBaris(nomorTampilSoal, i + 1, kolom2)}
                            />
                          </label>
                        </div>
                      )
                    })}
                  </div>
                )}

              {soalAktif.tipe === 'jodoh' &&
                soalAktif.kolomKiri &&
                soalAktif.kolomKanan && (
                  <PanelMenjodohkanTarikGaris
                    nomorSoal={nomorTampilSoal}
                    kolomKiri={soalAktif.kolomKiri}
                    kolomKanan={soalAktif.kolomKanan}
                    nilaiJawaban={jawaban[nomorTampilSoal]}
                    onPilihPasangan={(barisKiri, kodeKanan) => {
                      if (!kodeKanan) {
                        const salinan = { ...(jawaban[nomorTampilSoal] || {}) }
                        delete salinan[barisKiri]
                        pilihJawaban(nomorTampilSoal, salinan)
                      } else {
                        pilihBaris(nomorTampilSoal, barisKiri, kodeKanan)
                      }
                    }}
                  />
                )}

              {soalAktif.tipe === 'isian' && (
                <input
                  className="isian-jawaban"
                  type="text"
                  placeholder="Ketik jawaban di sini..."
                  value={jawaban[nomorTampilSoal] || ''}
                  onChange={e => pilihJawaban(nomorTampilSoal, e.target.value)}
                  style={{ fontSize: '1em' }}
                />
              )}

              {soalAktif.tipe === 'uraian' && (
                <textarea
                  className="isian-jawaban"
                  rows={5}
                  style={{ width: '100%', resize: 'vertical', padding: '12px', fontSize: '1em' }}
                  placeholder="Ketik jawaban di sini..."
                  value={jawaban[nomorTampilSoal] || ''}
                  onChange={e => pilihJawaban(nomorTampilSoal, e.target.value)}
                />
              )}
            </div>
          </div>
        )}

        <div className="navigasi-ujian">
          <button
            className="tombol-sebelumnya"
            disabled={nomorTampilSoal <= 1}
            onClick={() => pindahKeNomor(nomorTampilSoal - 1)}
          >
            ◀ Soal sebelumnya
          </button>

          <button
            className={`tombol-ragu ${ragu.includes(nomorTampilSoal) ? 'ragu-aktif' : ''}`}
            onClick={tandaiRagu}
          >
            □ {ragu.includes(nomorTampilSoal) ? 'Hapus Ragu-ragu' : 'Ragu-ragu'}
          </button>

          {nomorTampilSoal < daftarNomorAktif.length ? (
            <button
              className="tombol-berikutnya"
              onClick={() => pindahKeNomor(nomorTampilSoal + 1)}
            >
              Soal berikutnya ▶
            </button>
          ) : (
            <button
              className="tombol-selesai"
              onClick={() => setHalaman('konfirmasiSelesai')}
            >
              Selesai
            </button>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
