import { TariffItem } from '../types';

export const ASCOMP_TARIFFS: TariffItem[] = [
  // Kerusakan Ringan & Software
  {
    id: 'soft-1',
    category: 'Software',
    name: 'Flashing / Install Ulang OS',
    description: 'Perbaikan bootloop, hang logo, atau ganti ROM Android',
    price: 'Rp 75.000',
    estimatedTime: '1 - 3 Jam'
  },
  {
    id: 'soft-2',
    category: 'Software',
    name: 'Bypass FRP / Akun Google',
    description: 'Membuka kunci Factory Reset Protection setelah reset',
    price: 'Rp 50.000',
    estimatedTime: '30 - 45 Menit'
  },
  {
    id: 'soft-3',
    category: 'Software',
    name: 'Unlock Jaringan / Operator',
    description: 'Membuka blokir sinyal untuk HP luar negeri (IMEI/Unlock)',
    price: 'Rp 250.000',
    estimatedTime: '1 - 2 Hari'
  },
  {
    id: 'soft-4',
    category: 'Software',
    name: 'Backup & Recovery Data',
    description: 'Penyelamatan data penting yang hilang atau HP mati total',
    price: 'Rp 100.000',
    estimatedTime: '1 - 3 Jam'
  },
  {
    id: 'soft-5',
    category: 'Software',
    name: 'Pembersihan Virus / Malware',
    description: 'Membersihkan iklan pop-up atau aplikasi berbahaya',
    price: 'Rp 30.000',
    estimatedTime: '30 Menit'
  },

  // Perbaikan Hardware
  {
    id: 'hard-1',
    category: 'Hardware',
    name: 'Ganti LCD / Layar Set (Basic)',
    description: 'Penggantian modul layar satu set kualitas standar OEM (tergantung tipe HP)',
    price: 'Rp 250.000',
    estimatedTime: '1 Jam'
  },
  {
    id: 'hard-2',
    category: 'Hardware',
    name: 'Ganti LCD / Layar Set (Premium)',
    description: 'Penggantian modul layar satu set kualitas tinggi mendekati ori (tergantung tipe HP)',
    price: 'Rp 350.000',
    estimatedTime: '1 Jam'
  },
  {
    id: 'hard-3',
    category: 'Hardware',
    name: 'Ganti LCD / Layar Set (Original)',
    description: 'Penggantian modul layar satu set kualitas Original bawaan pabrik (tergantung tipe HP)',
    price: 'Rp 450.000',
    estimatedTime: '1 Jam'
  },
  {
    id: 'hard-4',
    category: 'Hardware',
    name: 'Ganti Baterai (Android)',
    description: 'Penggantian baterai internal bawaan pabrik',
    price: 'Rp 250.000 - Rp 350.000',
    estimatedTime: '1 Jam'
  },

  // Konektor & Audio
  {
    id: 'aud-1',
    category: 'Konektor & Audio',
    name: 'Ganti Konektor Charger (Type-C / Micro)',
    description: 'Perbaikan masalah tidak bisa ngecas atau data tidak terbaca',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'aud-2',
    category: 'Konektor & Audio',
    name: 'Ganti Fleksibel Charger / PCB Board',
    description: 'Penggantian satu papan modul bawah konektor cas',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'aud-3',
    category: 'Konektor & Audio',
    name: 'Ganti Speaker Musik / Buzzer',
    description: 'Perbaikan suara sember atau tidak ada suara',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'aud-4',
    category: 'Konektor & Audio',
    name: 'Ganti Mic (Mikrofon)',
    description: 'Perbaikan suara tidak terdengar saat telepon/rekam',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'aud-5',
    category: 'Konektor & Audio',
    name: 'Ganti Earpiece (Speaker Telinga)',
    description: 'Perbaikan suara lawan bicara kecil saat telepon',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },

  // Tombol & Kamera
  {
    id: 'btn-1',
    category: 'Tombol & Kamera',
    name: 'Perbaikan / Ganti Tombol (Power/Volume)',
    description: 'Tombol keras, pendam, atau putus fleksibelnya',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'btn-2',
    category: 'Tombol & Kamera',
    name: 'Ganti Kamera Depan',
    description: 'Perbaikan kamera buram, blank, atau tidak bisa dibuka',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'btn-3',
    category: 'Tombol & Kamera',
    name: 'Ganti Kamera Belakang',
    description: 'Perbaikan modul kamera utama rusak/bergaris',
    price: 'Rp 50.000',
    estimatedTime: '45 Menit'
  },
  {
    id: 'btn-4',
    category: 'Tombol & Kamera',
    name: 'Ganti Kaca Kamera Luar',
    description: 'Penggantian kaca pelindung kamera yang pecah',
    price: 'Rp 30.000',
    estimatedTime: '45 Menit'
  },

  // Mesin & Perbaikan Berat
  {
    id: 'eng-1',
    category: 'Mesin & Berat',
    name: 'Cleaning / Perawatan HP Masuk Air',
    description: 'Pembersihan mesin dari korosi cairan ultrasonic',
    price: 'Rp 50.000',
    estimatedTime: '2 - 3 Jam'
  },
  {
    id: 'eng-2',
    category: 'Mesin & Berat',
    name: 'Perbaikan Sinyal / No Service',
    description: 'Perbaikan jalur sinyal, IC PA, atau baseband',
    price: 'Rp 50.000',
    estimatedTime: '1 Hari'
  },
  {
    id: 'eng-3',
    category: 'Mesin & Berat',
    name: 'Ganti IC Power / IC Charging',
    description: 'Perbaikan HP mati total akibat korsleting daya',
    price: 'Rp 200.000',
    estimatedTime: '1 Hari'
  },
  {
    id: 'eng-4',
    category: 'Mesin & Berat',
    name: 'Reball / Ganti IC eMMC / UFS (Memory)',
    description: 'Perbaikan HP stuck logo atau memori internal rusak',
    price: 'Rp 200.000',
    estimatedTime: '1 Hari'
  },
  {
    id: 'eng-5',
    category: 'Mesin & Berat',
    name: 'Jasa Solder / Repair Jalur PCB',
    description: 'Perbaikan jalur putus di papan mesin utama',
    price: 'Rp 100.000',
    estimatedTime: '1 Hari'
  }
];
