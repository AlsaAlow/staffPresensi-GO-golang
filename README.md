# 🚀 Staff Presensi System (Go + React)

![Go](https://img.shields.io/badge/Backend-Go-blue)
![React](https://img.shields.io/badge/Frontend-React-green)
![License](https://img.shields.io/badge/License-Educational-orange)

Sistem presensi berbasis web yang dibangun menggunakan **Golang (Gin + GORM)** sebagai backend dan **React (Vite)** sebagai frontend.

Project ini dirancang untuk mengelola kehadiran staff secara modern dengan fitur:

* 🔐 Login & Register
* 📍 Presensi berbasis lokasi (GPS)
* 🔢 Token QR dinamis (anti kecurangan)
* 📊 Dashboard admin
* 👨‍💼 Manajemen user & presensi
* 📈 Statistik kehadiran

---

## 🧠 Tech Stack

### 🔧 Backend

* Golang (Gin Framework)
* GORM (ORM)
* MySQL
* CORS Middleware

### 🎨 Frontend

* React (Vite)
* Tailwind CSS
* React Router

---

## 📁 Project Structure

```
📦 staffPresensi-GO-golang
├── backend/              # Golang API
│   ├── main.go
│   ├── go.mod
│   └── go.sum
├── src/                  # React frontend
│   ├── components/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── public/
├── package.json
├── vite.config.js
└── .gitignore
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/AlsaAlow/staffPresensi-GO-golang.git
cd staffPresensi-GO-golang
```

---

## 🔧 Backend Setup (Go)

### 2️⃣ Masuk ke folder backend

```bash
cd backend
```

### 3️⃣ Install dependency

```bash
go mod tidy
```

### 4️⃣ Setup Database MySQL

Edit pada file `main.go`:

```go
dsn := "root:123456@tcp(127.0.0.1:3306)/presensi_db"
```

👉 Sesuaikan dengan database kamu

---

### 5️⃣ Jalankan backend

```bash
go run main.go
```

Server berjalan di:

```
http://localhost:3000
```

---

## 🎨 Frontend Setup (React)

### 6️⃣ Kembali ke root

```bash
cd ..
```

### 7️⃣ Install dependency

```bash
npm install
```

### 8️⃣ Jalankan frontend

```bash
npm run dev
```

Frontend berjalan di:

```
http://localhost:5173
```

---

## 🔐 Default Admin Login

```
Email    : admin@unklab.ac.id
Password : admin
```

---

## 📡 API Endpoints

### 🔓 Public

| Method | Endpoint         | Description |
| ------ | ---------------- | ----------- |
| POST   | /api/login       | Login       |
| POST   | /api/register    | Register    |
| POST   | /api/checkin     | Check-in    |
| POST   | /api/checkout    | Check-out   |
| GET    | /api/history/:id | Riwayat     |
| GET    | /api/token       | Token       |

---

### 🔐 Admin

| Method | Endpoint              |
| ------ | --------------------- |
| GET    | /api/admin/users      |
| POST   | /api/admin/users      |
| PUT    | /api/admin/users/:id  |
| DELETE | /api/admin/users/:id  |
| GET    | /api/admin/attendance |
| GET    | /api/admin/stats      |

---

## 🔥 Fitur Utama

### 📍 Presensi Berbasis Lokasi

* Validasi GPS user
* Radius kantor configurable

### 🔢 Token Dinamis

* Token berubah tiap interval
* Menghindari manipulasi presensi

### 📊 Dashboard Admin

* Statistik kehadiran
* Grafik mingguan
* Top user paling aktif

### 👥 Manajemen User

* CRUD user
* Reset password
* Aktif / nonaktif user

---

## 🛡️ Security Notes

⚠️ Saat ini:

* Password masih plain text (development only)

👉 Untuk production:

* Gunakan **bcrypt**
* Gunakan **JWT authentication**

---

## 🚧 Future Improvements

* 🔐 JWT Authentication
* 📱 Mobile friendly UI
* 🔔 Notifikasi real-time
* 📊 Export laporan (PDF/Excel)
* 🌐 Deployment (Docker / VPS)

---


## 👨‍💻 Author

**Alsa Alow** **Ralf Abas** **Bilgard**

GitHub:
👉 https://github.com/AlsaAlow

---

## ⭐ Support

Jika project ini membantu:

* ⭐ Star repository
* 🍴 Fork project

---

## 📌 License

This project is for educational purposes.
