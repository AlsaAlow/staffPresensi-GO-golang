package main

import (
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

type User struct {
	ID       uint   `gorm:"primaryKey" json:"id"`
	Name     string `json:"name"`
	Email    string `gorm:"unique" json:"email"`
	Password string `json:"-"`
	Role     string `gorm:"default:user" json:"role"`
	IsActive bool   `gorm:"default:true" json:"is_active"`
}

type Attendance struct {
	ID       uint   `gorm:"primaryKey" json:"id"`
	UserID   uint   `json:"user_id"`
	Date     string `json:"date"`
	CheckIn  string `json:"checkin"`
	CheckOut string `json:"checkout"`
	Status   string `json:"status"`
}

type Setting struct {
	ID    uint   `gorm:"primaryKey" json:"id"`
	Key   string `gorm:"uniqueIndex" json:"key"`
	Value string `json:"value"`
}

var db *gorm.DB

func initDB() {
	// 🔥 GANTI PASSWORD SESUAI MYSQL KAMU
	dsn := "root:123456@tcp(127.0.0.1:3306)/presensi_db?charset=utf8mb4&parseTime=True&loc=Local"

	var err error
	db, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("❌ Failed to connect to database:", err)
	}

	log.Println("✅ Connected to database")

	// Auto Migrate
	if err := db.AutoMigrate(&User{}, &Attendance{}, &Setting{}); err != nil {
		log.Fatal("❌ Migration failed:", err)
	}

	log.Println("✅ Database migrated")

	// ================= SEED =================

	settings := []Setting{
		{Key: "office_lat", Value: "1.417430"},
		{Key: "office_lng", Value: "124.982991"},
		{Key: "office_radius", Value: "100"},
		{Key: "token_interval", Value: "1"},
		{Key: "office_start", Value: "07:00"},
		{Key: "office_late", Value: "07:30"},
	}

	for _, s := range settings {
		var exist Setting
		if err := db.Where("`key` = ?", s.Key).First(&exist).Error; err != nil {
			db.Create(&Setting{Key: s.Key, Value: s.Value})
		}
	}

	// Admin default
	var admin User
	if err := db.Where("email = ?", "admin@unklab.ac.id").First(&admin).Error; err != nil {
		db.Create(&User{
			Name:     "Administrator",
			Email:    "admin@unklab.ac.id",
			Password: "admin",
			Role:     "admin",
			IsActive: true,
		})
		log.Println("✅ Admin created")
	}

	// Fix data lama
	db.Model(&User{}).
		Where("role = '' OR role IS NULL").
		Updates(map[string]interface{}{"role": "user", "is_active": true})

	db.Model(&User{}).
		Where("is_active IS NULL").
		Update("is_active", true)
}

func main() {
	initDB()

	r := gin.Default()

	// CORS to allow React frontend (running on :5173 usually) to access Go backend (:8080)
	// CORS Configuration yang lebih longgar agar tidak "Failed to fetch"
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization", "ngrok-skip-browser-warning", "Bypass-Tunnel-Reminder"}
	r.Use(cors.New(config))

	api := r.Group("/api")
	{
		api.POST("/login", loginHandler)
		api.POST("/register", registerHandler)
		api.GET("/status/:user_id", statusHandler)
		api.POST("/checkin", checkinHandler)
		api.POST("/checkout", checkoutHandler)
		api.GET("/history/:user_id", historyHandler)
		api.POST("/change-password", changePasswordHandler)
		api.GET("/token", tokenHandler)
		api.GET("/settings/location", getOfficeLocation)
		api.POST("/settings/location", setOfficeLocation)
	}

	// ============ ADMIN ROUTES ============
	admin := r.Group("/api/admin")
	{
		// Manajemen User
		admin.GET("/users", adminGetUsers)
		admin.POST("/users", adminCreateUser)
		admin.PUT("/users/:id", adminUpdateUser)
		admin.DELETE("/users/:id", adminDeleteUser)
		admin.POST("/users/:id/reset", adminResetPassword)
		admin.PUT("/users/:id/toggle", adminToggleUser)

		// Manajemen Presensi
		admin.GET("/attendance", adminGetAttendance)
		admin.PUT("/attendance/:id", adminUpdateAttendance)
		admin.DELETE("/attendance/:id", adminDeleteAttendance)

		// Dashboard & Statistik
		admin.GET("/stats", adminGetStats)
	}

	r.Run(":3000")
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// [FUNGSI: LOGIN USER]
// Tempat memproses pengecekan email dan password saat login
func loginHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user User
	if err := db.Where("email = ? AND password = ?", req.Email, req.Password).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	if !user.IsActive {
		c.JSON(http.StatusForbidden, gin.H{"error": "Akun anda telah dinonaktifkan. Hubungi admin."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Login successful",
		"user":    user,
	})
}

type RegisterRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
	Role     string `json:"role"`
}

// [FUNGSI: PENDAFTARAN USER]
// Tempat membuat akun baru (Email, Nama, Password, Role)
func registerHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Cek apakah email sudah dipakai
	var existingUser User
	if err := db.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Email sudah terdaftar!"})
		return
	}

	role := "user"
	if req.Role != "" {
		role = req.Role
	}

	newUser := User{
		Name:     req.Name,
		Email:    req.Email,
		Password: req.Password,
		Role:     role,
		IsActive: true,
	}

	if err := db.Create(&newUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat akun"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Pendaftaran berhasil, silakan login",
	})
}

// [FUNGSI: CEK STATUS ABSEN]
// Menghitung jumlah absen hari ini (max 3) dan cek sesi aktif
func statusHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	userID := c.Param("user_id")

	// Since frontend uses toLocaleDateString(), let's use standard Go "2006-01-02" and we will adapt frontend to use ISO strings or just pass today's date from frontend.
	// Actually, let's just find the last record for this user today by looking at Date or just use latest record.
	// We'll standardize Date as "YYYY-MM-DD" in db.
	todayStr := time.Now().Format("2006-01-02")

	var activeSession Attendance
	hasActive := db.Where("user_id = ? AND date = ? AND check_out = '-'", userID, todayStr).First(&activeSession).Error == nil

	var count int64
	db.Model(&Attendance{}).Where("user_id = ? AND date = ?", userID, todayStr).Count(&count)

	c.JSON(http.StatusOK, gin.H{
		"has_active_session": hasActive,
		"attendance_count":   count,
		"is_limit_reached":   count >= 3,
	})
}

type CheckInRequest struct {
	UserID uint   `json:"user_id"`
	Code   string `json:"code"`
}

// [FUNGSI: PROSES CHECK-IN]
// Mencatat waktu masuk dan memvalidasi kode token (Limit 3x sehari)
func checkinHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	var req CheckInRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 🔥 VALIDASI USER
	if req.UserID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "User ID tidak valid"})
		return
	}

	expectedToken := generateUniversalToken(time.Now())

	if req.Code != expectedToken {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Token salah atau sudah kedaluwarsa! Pastikan Anda memindai QR terbaru."})
		return
	}

	todayStr := time.Now().Format("2006-01-02")

	// 🔍 Cek sesi aktif (belum checkout)
	var activeSession Attendance
	if err := db.Where("user_id = ? AND date = ? AND check_out = '-'", req.UserID, todayStr).First(&activeSession).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Anda harus Check-Out dari sesi sebelumnya dulu!"})
		return
	}

	// 🔍 Cek jumlah absen hari ini
	var count int64
	if err := db.Model(&Attendance{}).Where("user_id = ? AND date = ?", req.UserID, todayStr).Count(&count).Error; err != nil {
		log.Println("❌ Gagal menghitung attendance:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membaca data attendance"})
		return
	}

	if count >= 3 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Batas absen 3 kali sehari sudah tercapai!"})
		return
	}

	// 🔍 Ambil setting jam kerja
	var startTime, lateTime Setting
	db.Where("`key` = ?", "office_start").First(&startTime)
	db.Where("`key` = ?", "office_late").First(&lateTime)

	nowTime := time.Now().Format("15:04")

	status := "Tepat Waktu"
	if lateTime.Value != "" && nowTime > lateTime.Value {
		status = "Terlambat"
	}

	attendance := Attendance{
		UserID:   req.UserID,
		Date:     time.Now().Format("2006-01-02"),
		CheckIn:  time.Now().Format("15:04:05"),
		CheckOut: "-",
		Status:   status,
	}

	// 🔥 WAJIB: cek error insert
	if err := db.Create(&attendance).Error; err != nil {
		log.Println("❌ Gagal insert attendance:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan ke database"})
		return
	}

	log.Println("✅ Attendance berhasil disimpan:", attendance)

	c.JSON(http.StatusOK, gin.H{
		"message": "Check-in berhasil!",
		"count":   count + 1,
	})
}

type CheckOutRequest struct {
	UserID uint   `json:"user_id"`
	Code   string `json:"code"`
}

// [FUNGSI: PROSES CHECK-OUT]
// Mencatat waktu keluar untuk sesi check-in terakhir yang masih terbuka
func checkoutHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	var req CheckOutRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	expectedToken := generateUniversalToken(time.Now())

	if req.Code != expectedToken {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Token salah atau sudah kedaluwarsa! Pastikan Anda memindai QR terbaru."})
		return
	}

	todayStr := time.Now().Format("2006-01-02")

	var attendance Attendance
	// Cari sesi terakhir yang belum di-checkout
	if err := db.Where("user_id = ? AND date = ? AND check_out = '-'", req.UserID, todayStr).Order("id desc").First(&attendance).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tidak ada sesi Check-In yang aktif!"})
		return
	}

	attendance.CheckOut = time.Now().Format("15:04:05")
	db.Save(&attendance)

	c.JSON(http.StatusOK, gin.H{"message": "Check-out berhasil!"})
}

// [FUNGSI: RIWAYAT ABSENSI]
// Mengambil seluruh data absen user untuk ditampilkan di tabel riwayat
func historyHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	userID := c.Param("user_id")
	var history []Attendance
	db.Where("user_id = ?", userID).Order("date desc, id desc").Find(&history)

	c.JSON(http.StatusOK, history)
}

type ChangePasswordRequest struct {
	UserID      uint   `json:"user_id"`
	OldPassword string `json:"old_password"`
	NewPassword string `json:"new_password"`
}

// [FUNGSI: GANTI PASSWORD]
// Mengubah password user yang sudah login
func changePasswordHandler(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}
	var req ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var user User
	if err := db.First(&user, req.UserID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	if user.Password != req.OldPassword {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Password lama salah"})
		return
	}
	user.Password = req.NewPassword
	db.Save(&user)
	c.JSON(http.StatusOK, gin.H{"message": "Password berhasil diubah"})
}

// [FUNGSI: GENERATE TOKEN]
// Rumus matematika untuk membuat kode 6 digit yang berubah sesuai interval (Universal)
func generateUniversalToken(t time.Time) string {
	var interval Setting
	db.Where("`key` = ?", "token_interval").First(&interval)
	secs := int64(60) // Default 1 menit
	if interval.Value != "" {
		if val, err := strconv.ParseInt(interval.Value, 10, 64); err == nil {
			secs = val * 60
		}
	}

	timeBlock := t.Unix() / secs
	val := (timeBlock*12345 + 98765) % 1000000
	return fmt.Sprintf("%06d", val)
}

// [FUNGSI: REQUEST TOKEN]
// Endpoint yang dipanggil frontend untuk mendapatkan kode absen terbaru
func tokenHandler(c *gin.Context) {
	var interval Setting
	db.Where("`key` = ?", "token_interval").First(&interval)
	secs := int64(60)
	if interval.Value != "" {
		if val, err := strconv.ParseInt(interval.Value, 10, 64); err == nil {
			secs = val * 60
		}
	}
	token := generateUniversalToken(time.Now())
	c.JSON(http.StatusOK, gin.H{
		"token":         token,
		"interval_secs": secs,
	})
}

// [FUNGSI: AMBIL LOKASI KANTOR]
// Mengambil titik koordinat kantor dari database (Setting)
func getOfficeLocation(c *gin.Context) {
	var lat, lng, radius, interval, start, late Setting
	db.Where("`key` = ?", "office_lat").First(&lat)
	db.Where("`key` = ?", "office_lng").First(&lng)
	db.Where("`key` = ?", "office_radius").First(&radius)
	db.Where("`key` = ?", "token_interval").First(&interval)
	db.Where("`key` = ?", "office_start").First(&start)
	db.Where("`key` = ?", "office_late").First(&late)

	// Default values
	if radius.Value == "" {
		radius.Value = "100"
	}
	if interval.Value == "" {
		interval.Value = "1"
	}
	if start.Value == "" {
		start.Value = "07:00"
	}
	if late.Value == "" {
		late.Value = "07:30"
	}

	c.JSON(http.StatusOK, gin.H{
		"lat":            lat.Value,
		"lng":            lng.Value,
		"radius":         radius.Value,
		"token_interval": interval.Value,
		"office_start":   start.Value,
		"office_late":    late.Value,
	})
}

// [FUNGSI: SIMPAN LOKASI KANTOR]
// Menyimpan titik koordinat kantor baru (Reset Lokasi)
func setOfficeLocation(c *gin.Context) {
	var req struct {
		Lat      string `json:"lat"`
		Lng      string `json:"lng"`
		Radius   string `json:"radius"`
		Interval string `json:"token_interval"`
		Start    string `json:"office_start"`
		Late     string `json:"office_late"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	db.Model(&Setting{}).Where("`key` = ?", "office_lat").Update("value", req.Lat)
	db.Model(&Setting{}).Where("`key` = ?", "office_lng").Update("value", req.Lng)
	if req.Radius != "" {
		db.Model(&Setting{}).Where("`key` = ?", "office_radius").Update("value", req.Radius)
	}
	if req.Interval != "" {
		db.Model(&Setting{}).Where("`key` = ?", "token_interval").Update("value", req.Interval)
	}
	if req.Start != "" {
		db.Model(&Setting{}).Where("`key` = ?", "office_start").Update("value", req.Start)
	}
	if req.Late != "" {
		db.Model(&Setting{}).Where("`key` = ?", "office_late").Update("value", req.Late)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Konfigurasi berhasil diperbarui"})
}

// ================================================================
// ==================== ADMIN HANDLER FUNCTIONS ====================
// ================================================================

// [ADMIN: AMBIL SEMUA USER]
// Menampilkan daftar seluruh user dengan filter pencarian
func adminGetUsers(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	search := c.Query("search")
	var users []User

	query := db.Order("id asc")
	if search != "" {
		searchLower := "%" + strings.ToLower(search) + "%"
		query = query.Where("LOWER(name) LIKE ? OR LOWER(email) LIKE ?", searchLower, searchLower)
	}
	query.Find(&users)

	// Return password field for admin display (masked)
	type UserResponse struct {
		ID       uint   `json:"id"`
		Name     string `json:"name"`
		Email    string `json:"email"`
		Role     string `json:"role"`
		IsActive bool   `json:"is_active"`
	}

	var result []UserResponse
	for _, u := range users {
		result = append(result, UserResponse{
			ID:       u.ID,
			Name:     u.Name,
			Email:    u.Email,
			Role:     u.Role,
			IsActive: u.IsActive,
		})
	}

	c.JSON(http.StatusOK, result)
}

// [ADMIN: TAMBAH USER BARU]
func adminCreateUser(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	var req struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
		Role     string `json:"role"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Role == "" {
		req.Role = "user"
	}
	if req.Password == "" {
		req.Password = "123456" // Default password
	}

	// Cek duplikat email
	var existing User
	if err := db.Where("email = ?", req.Email).First(&existing).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Email sudah terdaftar!"})
		return
	}

	newUser := User{
		Name:     req.Name,
		Email:    req.Email,
		Password: req.Password,
		Role:     req.Role,
		IsActive: true,
	}
	if err := db.Create(&newUser).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User berhasil ditambahkan", "user_id": newUser.ID})
}

// [ADMIN: EDIT USER]
func adminUpdateUser(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	id := c.Param("id")
	var user User
	if err := db.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	var req struct {
		Name  string `json:"name"`
		Email string `json:"email"`
		Role  string `json:"role"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Name != "" {
		user.Name = req.Name
	}
	if req.Email != "" {
		// Cek duplikat email (exclude current user)
		var existing User
		if err := db.Where("email = ? AND id != ?", req.Email, user.ID).First(&existing).Error; err == nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Email sudah dipakai user lain!"})
			return
		}
		user.Email = req.Email
	}
	if req.Role != "" {
		user.Role = req.Role
	}

	db.Save(&user)
	c.JSON(http.StatusOK, gin.H{"message": "User berhasil diperbarui"})
}

// [ADMIN: HAPUS USER]
func adminDeleteUser(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	id := c.Param("id")
	var user User
	if err := db.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	// Jangan izinkan hapus diri sendiri (admin utama)
	if user.Email == "admin@unklab.ac.id" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Tidak bisa menghapus admin utama!"})
		return
	}

	// Hapus juga data attendance milik user tersebut
	db.Where("user_id = ?", user.ID).Delete(&Attendance{})
	db.Delete(&user)

	c.JSON(http.StatusOK, gin.H{"message": "User dan data presensinya berhasil dihapus"})
}

// [ADMIN: RESET PASSWORD USER]
func adminResetPassword(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	id := c.Param("id")
	var user User
	if err := db.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	var req struct {
		NewPassword string `json:"new_password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil || req.NewPassword == "" {
		// Default reset ke "123456"
		req.NewPassword = "123456"
	}

	user.Password = req.NewPassword
	db.Save(&user)
	c.JSON(http.StatusOK, gin.H{"message": fmt.Sprintf("Password user '%s' berhasil direset", user.Name)})
}

// [ADMIN: TOGGLE AKTIF/NONAKTIF USER]
func adminToggleUser(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	id := c.Param("id")
	var user User
	if err := db.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User tidak ditemukan"})
		return
	}

	if user.Email == "admin@unklab.ac.id" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Tidak bisa menonaktifkan admin utama!"})
		return
	}

	user.IsActive = !user.IsActive
	db.Save(&user)

	status := "diaktifkan"
	if !user.IsActive {
		status = "dinonaktifkan"
	}
	c.JSON(http.StatusOK, gin.H{"message": fmt.Sprintf("User '%s' berhasil %s", user.Name, status), "is_active": user.IsActive})
}

// [ADMIN: AMBIL SEMUA DATA PRESENSI]
func adminGetAttendance(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	dateFilter := c.Query("date")
	userFilter := c.Query("user_id")
	search := c.Query("search")

	type AttendanceWithUser struct {
		ID       uint   `json:"id"`
		UserID   uint   `json:"user_id"`
		UserName string `json:"user_name"`
		Email    string `json:"email"`
		Date     string `json:"date"`
		CheckIn  string `json:"checkin"`
		CheckOut string `json:"checkout"`
		Status   string `json:"status"`
	}

	query := db.Model(&Attendance{}).
		Select("attendances.*, users.name as user_name, users.email").
		Joins("LEFT JOIN users ON users.id = attendances.user_id")

	if dateFilter != "" {
		query = query.Where("attendances.date = ?", dateFilter)
	}
	if userFilter != "" {
		query = query.Where("attendances.user_id = ?", userFilter)
	}
	if search != "" {
		searchLower := "%" + strings.ToLower(search) + "%"
		query = query.Where("LOWER(users.name) LIKE ? OR LOWER(users.email) LIKE ?", searchLower, searchLower)
	}

	var results []AttendanceWithUser
	query.Order("attendances.date desc, attendances.id desc").Find(&results)

	c.JSON(http.StatusOK, results)
}

// [ADMIN: EDIT DATA PRESENSI]
func adminUpdateAttendance(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	id := c.Param("id")
	var attendance Attendance
	if err := db.First(&attendance, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Data presensi tidak ditemukan"})
		return
	}

	var req struct {
		CheckIn  string `json:"checkin"`
		CheckOut string `json:"checkout"`
		Status   string `json:"status"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.CheckIn != "" {
		attendance.CheckIn = req.CheckIn
	}
	if req.CheckOut != "" {
		attendance.CheckOut = req.CheckOut
	}
	if req.Status != "" {
		attendance.Status = req.Status
	}

	db.Save(&attendance)
	c.JSON(http.StatusOK, gin.H{"message": "Data presensi berhasil diperbarui"})
}

// [ADMIN: HAPUS DATA PRESENSI]
func adminDeleteAttendance(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	id := c.Param("id")
	var attendance Attendance
	if err := db.First(&attendance, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Data presensi tidak ditemukan"})
		return
	}

	db.Delete(&attendance)
	c.JSON(http.StatusOK, gin.H{"message": "Data presensi berhasil dihapus"})
}

// [ADMIN: DASHBOARD STATISTIK]
func adminGetStats(c *gin.Context) {
	if db == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database not connected"})
		return
	}

	todayStr := time.Now().Format("2006-01-02")

	// Total Users
	var totalUsers int64
	db.Model(&User{}).Where("role = ?", "user").Count(&totalUsers)

	// Active Users
	var activeUsers int64
	db.Model(&User{}).Where("role = ? AND is_active = ?", "user", true).Count(&activeUsers)

	// Kehadiran hari ini
	var todayAttendance int64
	db.Model(&Attendance{}).Where("date = ?", todayStr).Count(&todayAttendance)

	// Unique users yang hadir hari ini
	var todayUniqueUsers int64
	db.Model(&Attendance{}).Where("date = ?", todayStr).Distinct("user_id").Count(&todayUniqueUsers)

	// Persentase kehadiran hari ini
	var percentage float64
	if activeUsers > 0 {
		percentage = float64(todayUniqueUsers) / float64(activeUsers) * 100
	}

	// Kehadiran 7 hari terakhir (untuk grafik)
	type DailyStat struct {
		Date  string `json:"date"`
		Count int64  `json:"count"`
	}
	var weeklyStats []DailyStat
	for i := 6; i >= 0; i-- {
		d := time.Now().AddDate(0, 0, -i).Format("2006-01-02")
		var count int64
		db.Model(&Attendance{}).Where("date = ?", d).Distinct("user_id").Count(&count)
		weeklyStats = append(weeklyStats, DailyStat{Date: d, Count: count})
	}

	// Top 5 user paling rajin (30 hari terakhir)
	type TopUser struct {
		UserID   uint   `json:"user_id"`
		UserName string `json:"user_name"`
		Count    int64  `json:"count"`
	}
	var topUsers []TopUser
	thirtyDaysAgo := time.Now().AddDate(0, 0, -30).Format("2006-01-02")
	db.Model(&Attendance{}).
		Select("attendances.user_id, users.name as user_name, COUNT(*) as count").
		Joins("LEFT JOIN users ON users.id = attendances.user_id").
		Where("attendances.date >= ?", thirtyDaysAgo).
		Group("attendances.user_id, users.name").
		Order("count desc").
		Limit(5).
		Find(&topUsers)

	c.JSON(http.StatusOK, gin.H{
		"total_users":      totalUsers,
		"active_users":     activeUsers,
		"today_attendance": todayAttendance,
		"today_unique":     todayUniqueUsers,
		"percentage":       fmt.Sprintf("%.1f", percentage),
		"weekly_stats":     weeklyStats,
		"top_users":        topUsers,
	})
}
