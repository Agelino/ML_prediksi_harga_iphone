# 📋 Analisis Catatan Revisi vs Proyek Kita

Perbandingan catatan revisi teman dengan kondisi proyek **Prediksi Harga iPhone** (TA_DASISLDAT) saat ini.

---

## 🔍 Ringkasan Status Proyek Kita Saat Ini

| Komponen | Status |
|---|---|
| Frontend (React + Vite) | ✅ 3 halaman: Home, About, Predict |
| Backend (Flask) | ✅ API: health, dataset, models, predict, retrain |
| Model ML | ✅ Decision Tree, Random Forest, Ridge Regression |
| Dataset | ✅ Kaggle iPhone (Sri Lanka/LKR), 619 baris |
| GridSearchCV (HPO) | ✅ Sudah ada di ketiga model |
| StandardScaler | ✅ Sudah diterapkan |
| OrdinalEncoder | ✅ Sudah ada untuk kategorikal |
| Retrain endpoint | ✅ `/api/retrain` sudah ada |
| Tambah data baru | ✅ `/api/dataset/add` sudah ada |
| Update harga | ⚠️ `/api/dataset/update-price` ada tapi referensi LKR |

---

## 📊 Pemetaan Setiap Catatan Revisi

### 1️⃣ "Halaman awal buat keterangan"

| Status | ✅ **SUDAH ADA** |
|---|---|
| Di proyek kita | [Home.jsx](file:///d:/TA_DASISLDAT/frontend/src/pages/Home.jsx) sudah menampilkan: badge TA Data Science, deskripsi proyek, 3 model ML, statistik (619 data, 3 model, 13 fitur, 98%+ R²), dan CTA ke prediksi |
| Aksi | **Tidak perlu perubahan** — sudah sangat lengkap |

---

### 2️⃣ "Informasi model masukin parameter"

| Status | ⚠️ **SEBAGIAN ADA** |
|---|---|
| Di proyek kita | Halaman About sudah menampilkan metrik model (R², MAE, RMSE). `best_params` sudah **disimpan** di `model_metrics.json`, tapi **belum ditampilkan** di frontend |
| Aksi | **Perlu ditambahkan**: Tampilkan `best_params` (parameter terbaik dari GridSearch) di halaman About pada setiap kartu model |

> [!TIP]
> Ini mudah diterapkan karena data `best_params` sudah ada di backend — tinggal render di frontend.

---

### 3️⃣ "Update harga masih error"

| Status | ⚠️ **PERLU DIPERBAIKI** |
|---|---|
| Di proyek kita | Endpoint `/api/dataset/update-price` sudah ada di [app.py](file:///d:/TA_DASISLDAT/backend/app.py#L207-L259), tapi ada masalah: |
| Masalah 1 | Referensi kolom masih `current_price(LKR)` — inconsistent jika kita sudah migrasi ke IDR |
| Masalah 2 | Referensi `IMEI_number` — kolom ini di-drop saat training tapi masih ada di CSV |
| Masalah 3 | Belum ada UI di frontend untuk update harga |
| Aksi | **Perlu diperbaiki**: Fix referensi kolom, dan tambah UI di frontend untuk update data |

---

### 4️⃣ "HPO dan GridSearch, parameter ga di-setting manual"

| Status | ✅ **SUDAH ADA** |
|---|---|
| Di proyek kita | [train_models.py](file:///d:/TA_DASISLDAT/backend/train_models.py#L126-L215) sudah menggunakan `GridSearchCV` untuk ketiga model: |
| Detail | - **Decision Tree**: `max_depth`, `min_samples_split`, `min_samples_leaf` |
|  | - **Random Forest**: `n_estimators`, `max_depth`, `min_samples_split` |
|  | - **Ridge**: `alpha` |
| Aksi | **Tidak perlu perubahan** — sudah otomatis via GridSearch |

---

### 5️⃣ & 6️⃣ "Terapin di data Indonesia" / "Dataset selain India, di negara lain"

| Status | ⚠️ **SEBAGIAN ADA** |
|---|---|
| Di proyek kita | Frontend sudah diterjemahkan ke bahasa Indonesia. Konversi LKR→IDR sudah ada di `Predict.jsx` (×50). Tapi dataset asli tetap dari **Sri Lanka** (bukan India) |
| Perbedaan proyek | Proyek teman mungkin tentang dataset India. **Proyek kita** sudah dari Sri Lanka → konversi ke IDR |
| Aksi | **Relevan tapi konteks beda** — kita sudah handle ini. Yang bisa ditingkatkan: tambah kolom `country` di dataset atau gunakan dataset iPhone Indonesia dari marketplace lokal (Tokopedia/OLX) |

---

### 7️⃣ "Tambahin negara"

| Status | ❌ **BELUM ADA** |
|---|---|
| Aksi | **Bisa diterapkan** — tambah field `country` pada dataset dan UI dropdown negara di halaman prediksi. Tapi ini opsional untuk proyek kita karena fokus kita pada satu konteks (Indonesia/Sri Lanka) |

> [!IMPORTANT]
> Ini fitur yang cukup besar dan mungkin **tidak prioritas** untuk TA kita. Perlu dataset dari multiple negara yang valid.

---

### 8️⃣ "Bikin prototype dulu"

| Status | ✅ **SUDAH ADA** |
|---|---|
| Di proyek kita | Proyek sudah berbentuk **working prototype** — fullstack React + Flask dengan 3 halaman fungsional |
| Aksi | **Tidak perlu perubahan** |

---

## 📊 Catatan Tambahan (Teknik ML)

### ✅ Yang SUDAH Ada di Proyek Kita

| Teknik | Lokasi | Detail |
|---|---|---|
| **GridSearchCV (HPO)** | [train_models.py:L134-L197](file:///d:/TA_DASISLDAT/backend/train_models.py#L134-L197) | Sudah untuk semua 3 model |
| **StandardScaler (Standarisasi)** | [train_models.py:L103-L107](file:///d:/TA_DASISLDAT/backend/train_models.py#L103-L107) | `StandardScaler` sudah diterapkan ke semua fitur |
| **Encoding (OrdinalEncoder)** | [train_models.py:L97-L99](file:///d:/TA_DASISLDAT/backend/train_models.py#L97-L99) | Sudah encode kolom kategorikal |
| **Model selalu update / Retrain** | [app.py:L262-L276](file:///d:/TA_DASISLDAT/backend/app.py#L262-L276) | Endpoint `/api/retrain` sudah ada |
| **Masuk data baru → model baru** | [app.py:L162-L204](file:///d:/TA_DASISLDAT/backend/app.py#L162-L204) | `/api/dataset/add` + retrain otomatis |

---

### ⚠️ Yang BELUM Ada Tapi RELEVAN untuk Diterapkan

| Teknik | Relevansi | Penjelasan |
|---|---|---|
| **One-Hot Encoding** | 🟡 Sedang | Kita pakai OrdinalEncoder. One-Hot Encoding bisa **meningkatkan performa Ridge Regression** karena model linear sensitif terhadap ordinal encoding yang memberikan urutan artifisial |
| **Normalisasi (MinMaxScaler)** | 🟡 Sedang | Kita sudah pakai StandardScaler. Bisa **bandingkan** hasilnya dengan MinMaxScaler sebagai eksperimen |
| **Distribusi Normal / Transformasi** | 🟡 Sedang | Bisa tambahkan cek distribusi (skewness) dan apply log-transform atau Box-Cox pada fitur yang skew. Relevan untuk Ridge Regression |
| **SMOTE** | 🔴 **TIDAK RELEVAN** | SMOTE untuk **data imbalance pada klasifikasi**. Proyek kita adalah **regresi** — tidak ada kelas yang di-balance |
| **Jetscore** | 🔴 **KURANG JELAS** | Mungkin maksudnya Cross-Validation Score — ini sudah tercover oleh GridSearchCV yang pakai `cv=5` / `cv=3` |

---

### ❌ Yang TIDAK Relevan untuk Proyek Kita

| Teknik | Alasan |
|---|---|
| **SMOTE** | Hanya untuk klasifikasi dengan data imbalance — proyek kita **regresi** |
| **Data Seimbang** | Relevan untuk klasifikasi, bukan regresi. Target kita adalah harga (kontinu), bukan kelas |
| **Google Colab workflow** | Ini cara kerja teman — TA kita sudah fullstack web app |

---

## 🎯 Rekomendasi Prioritas: Yang Harus Dikerjakan

Berdasarkan analisis di atas, berikut urutan prioritas dari yang **paling penting dan relevan**:

### 🟢 Prioritas Tinggi (Harus Dikerjakan)

| # | Item | Effort | Dampak |
|---|---|---|---|
| 1 | **Tampilkan best_params di About** | Rendah | Dosen bisa lihat parameter model |
| 2 | **Fix update harga endpoint** | Rendah | Perbaiki bug existing |
| 3 | **Tambahkan One-Hot Encoding** | Sedang | Meningkatkan akurasi Ridge Regression |

### 🟡 Prioritas Sedang (Nice to Have)

| # | Item | Effort | Dampak |
|---|---|---|---|
| 4 | Cek distribusi & transformasi (log/Box-Cox) | Sedang | Tambah rigor akademis |
| 5 | Bandingkan StandardScaler vs MinMaxScaler | Rendah | Eksperimen untuk bab analisis |
| 6 | UI untuk update/tambah data di frontend | Sedang | UX improvement |

### 🔴 Tidak Perlu Dikerjakan

| Item | Alasan |
|---|---|
| SMOTE | Bukan klasifikasi |
| Data Seimbang | Bukan klasifikasi |
| Tambah negara | Butuh dataset valid dari negara lain, effort besar |

---

## 📝 Kesimpulan

**Kabar baik**: Proyek kita sudah **mencover sekitar 70-80%** dari catatan revisi teman. Yang paling penting:

1. ✅ GridSearch/HPO → **sudah ada**
2. ✅ Standarisasi → **sudah ada**
3. ✅ Encoding → **sudah ada** (OrdinalEncoder)
4. ✅ Retrain/model update → **sudah ada**
5. ✅ Prototype → **sudah jadi**
6. ⚠️ Parameter info di UI → **perlu ditampilkan**
7. ⚠️ One-Hot Encoding → **bisa ditambahkan** sebagai alternatif
8. ❌ SMOTE/Data Seimbang → **tidak relevan** (proyek regresi, bukan klasifikasi)

> [!NOTE]
> Proyek teman dan proyek kita **beda konteks** — teman fokus pada klasifikasi (mungkin), kita fokus pada **regresi harga**. Jadi tidak semua catatan revisi applicable. Yang penting kita ambil yang relevan dan bisa memperkuat proyek kita.
