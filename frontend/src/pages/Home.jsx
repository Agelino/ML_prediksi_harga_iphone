import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  const models = [
    {
      name: 'Decision Tree',
      icon: '🌳',
      desc: 'Model berbasis pohon keputusan yang memecah data berdasarkan fitur terpenting secara bertahap.',
      color: 'green',
      pros: ['Mudah diinterpretasi', 'Cepat dalam prediksi', 'Non-linear'],
    },
    {
      name: 'Random Forest',
      icon: '🌲',
      desc: 'Ensemble dari banyak decision tree yang menghasilkan prediksi lebih akurat dan stabil.',
      color: 'blue',
      pros: ['Akurasi tinggi', 'Robust terhadap outlier', 'Pentingnya fitur'],
    },
    {
      name: 'Ridge Regression',
      icon: '📈',
      desc: 'Regresi linear dengan regularisasi L2 untuk mengurangi overfitting dan multikolinearitas.',
      color: 'purple',
      pros: ['Stabil', 'Mencegah overfitting', 'Interpretable'],
    },
  ]

  const features = [
    { icon: '⚡', title: 'Prediksi Cepat', desc: 'Hasil prediksi harga dalam hitungan detik' },
    { icon: '🎯', title: 'Akurat', desc: 'Dilatih dengan 619 data real iPhone second' },
    { icon: '🔄', title: '3 Model ML', desc: 'Bandingkan hasil dari Decision Tree, Random Forest, dan Regresi' },
    { icon: '📊', title: 'Data Driven', desc: 'Berbasis dataset Kaggle dengan fitur lengkap' },
  ]

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <div className="hero-bg-effects">
          <div className="hero-orb hero-orb-1"></div>
          <div className="hero-orb hero-orb-2"></div>
          <div className="hero-orb hero-orb-3"></div>
        </div>
        <div className="container hero-content">
          <div className="hero-badge animate-fade-in-up">
            <span className="badge badge-blue">🎓 Tugas Akhir — Data Science</span>
          </div>
          <h1 className="hero-title animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Prediksi Harga<br />
            <span className="gradient-text">iPhone Second</span>
          </h1>
          <p className="hero-subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Menggunakan perbandingan algoritma Machine Learning —
            Decision Tree, Random Forest, dan Regresi untuk memprediksi
            harga jual kembali iPhone bekas.
          </p>
          <div className="hero-actions animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/predict" className="btn-primary" id="hero-predict-btn">
              🔮 Mulai Prediksi
            </Link>
            <Link to="/about" className="btn-secondary" id="hero-about-btn">
              📖 Pelajari Lebih Lanjut
            </Link>
          </div>

          {/* Stats */}
          <div className="hero-stats animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="stat-item">
              <span className="stat-value">619</span>
              <span className="stat-label">Data Poin</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-value">3</span>
              <span className="stat-label">Model ML</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-value">13</span>
              <span className="stat-label">Fitur</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-value">98%+</span>
              <span className="stat-label">R² Score</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section section" id="features-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-purple">✨ Fitur Utama</span>
            <h2 className="section-title">Kenapa Menggunakan Aplikasi Ini?</h2>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div
                key={i}
                className="feature-card glass-card animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Models Section */}
      <section className="models-section section" id="models-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-green">🤖 Algoritma</span>
            <h2 className="section-title">3 Model Machine Learning</h2>
            <p className="section-subtitle">
              Bandingkan performa dari tiga algoritma populer untuk regresi
            </p>
          </div>
          <div className="models-grid">
            {models.map((m, i) => (
              <div
                key={i}
                className={`model-card glass-card model-card-${m.color} animate-fade-in-up`}
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <div className="model-card-header">
                  <span className="model-icon">{m.icon}</span>
                  <h3 className="model-name">{m.name}</h3>
                </div>
                <p className="model-desc">{m.desc}</p>
                <div className="model-pros">
                  {m.pros.map((p, j) => (
                    <span key={j} className="model-pro-tag">✓ {p}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section section" id="cta-section">
        <div className="container">
          <div className="cta-card glass-card">
            <div className="cta-content">
              <h2 className="cta-title">Siap Memprediksi Harga iPhone?</h2>
              <p className="cta-desc">
                Masukkan spesifikasi iPhone dan dapatkan estimasi harga dalam hitungan detik.
              </p>
              <Link to="/predict" className="btn-primary" id="cta-predict-btn">
                🔮 Coba Sekarang
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
