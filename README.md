# Royalty-Free Music Generator Web App

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Aplikasi web untuk menghasilkan musik instrumental bebas royalti siapapun

## 📝 Latar Belakang

Web app ini dibuat agar pengguna dapat:

- Menghasilkan musik instrumental secara real-time
- Memilih berbagai genre musik
- Menyimpan playlist (untuk akun premium)


## ✨ Fitur Utama

- 🎵 **Generator Musik Real-time**:
  - 5 genre musik: Ambient, Jazz, Pop, Electronic, Classical
  - Durasi customizable (1-10 menit)
  - Visualizer spektrum audio

- 🔐 **Sistem Akun**:
  - Akun gratis: 3 generasi/hari
  - Akun premium: Generasi tak terbatas + penyimpanan playlist
  - Autentikasi pengguna

- 📱 **Progressive Web App**:
  - Bisa diinstall di perangkat
  - Bekerja offline
  - Cepat dan responsif

- 💾 **Manajemen Playlist** (Premium):
  - Simpan track favorit
  - Putar ulang musik yang sudah digenerate
  - Sistem proteksi file musik

## 🛠 Teknologi yang Digunakan

- **Frontend**:
  - HTML5, CSS3, JavaScript ES6+
  - Web Audio API untuk generasi musik
  - Canvas API untuk visualizer audio
  - Progressive Web App (PWA) capabilities

- **Backend** (Simulasi):
  - Local Storage untuk penyimpanan data
  - Service Worker untuk caching offline

## 🚀 Cara Menjalankan

### Persyaratan Sistem
- Node.js (v14 atau lebih baru)
- NPM atau Yarn

### Instalasi
1. Clone repository ini:
   ```bash
   git clone https://github.com/username/royalty-free-music-app.git
   cd royalty-free-music-app