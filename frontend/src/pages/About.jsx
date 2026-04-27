import { useState, useEffect } from 'react'
import './About.css'

const API_BASE = 'http://localhost:5000/api'

function About() {
  const [datasetInfo, setDatasetInfo] = useState(null)
  const [modelsInfo, setModelsInfo] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/dataset`).then(r => r.json()),
      fetch(`${API_BASE}/models`).then(r => r.json()),
      fetch(`${API_BASE}/dataset/preview`).then(r => r.json()),
    ])
      .then(([ds, ml, pv]) => {
        setDatasetInfo(ds)
        setModelsInfo(ml)
        setPreview(pv)
      })
      .catch(err => console.error('Failed to fetch:', err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Memuat data...</p>
      </div>
    )
  }

  const featureDescriptions = {
    'Model': 'Tipe/model iPhone (contoh: iPhone 13, iPhone SE)',
    'battery_health': 'Persentase kesehatan baterai (0-100%)',
    'battery_renew': 'Apakah baterai pernah diganti',
    'screen_replacement': 'Apakah layar pernah diganti',
    'display_replacement': 'Apakah display pernah diganti',
    'storage': 'Kapasitas penyimpanan (GB)',
    'colour': 'Warna perangkat',
    'backglass_damages': 'Kerusakan kaca bagian belakang',
    'screen_damages': 'Kondisi kerusakan layar',
    'availability': 'Kelengkapan (full-set / hanya-ponsel)',
    'ios_updates': 'Mendukung pembaruan iOS terbaru',
    'Months_since_release': 'Bulan sejak rilis',
    'current_price(LKR)': 'Harga jual (target prediksi, ditampilkan dalam Rupiah)',
  }

  return (
    <div className="about-page">
      {/* Header */}
      <section className="about-hero">
        <div className="container">
          <span className="badge badge-blue animate-fade-in-up">📊 Dataset & Model</span>
          <h1 className="about-title animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Tentang <span className="gradient-text">Dataset</span>
          </h1>
          <p className="about-subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Informasi lengkap tentang dataset yang digunakan dan performa model
          </p>
        </div>
      </section>

      {/* Dataset Info */}
      <section className="section" id="dataset-info">
        <div className="container">
          <div className="about-grid">
            {/* Source Card */}
            <div className="glass-card about-card about-card-wide animate-fade-in-up">
              <div className="about-card-header">
                <span className="about-card-icon">🔗</span>
                <h2>Sumber Dataset</h2>
              </div>
              <div className="source-info">
                <p className="source-name">iPhone Resale Price Prediction Dataset</p>
                <a
                  href="https://www.kaggle.com/datasets/malithlekamge/iphone-resale-price-prediction-dataset"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                  id="kaggle-link"
                >
                  🌐 Buka di Kaggle →
                </a>
                <p className="source-desc">
                  Dataset ini berisi data harga jual kembali iPhone bekas dari berbagai periode,
                  dengan fitur-fitur seperti kesehatan baterai, kapasitas penyimpanan, kondisi fisik,
                  dan informasi rilis.
                </p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="glass-card about-card animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <div className="stat-big">
                <span className="stat-big-icon">📦</span>
                <span className="stat-big-value">{datasetInfo?.total_rows || 619}</span>
                <span className="stat-big-label">Total Data</span>
              </div>
            </div>
            <div className="glass-card about-card animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
              <div className="stat-big">
                <span className="stat-big-icon">📋</span>
                <span className="stat-big-value">{datasetInfo?.total_columns || 14}</span>
                <span className="stat-big-label">Kolom/Fitur</span>
              </div>
            </div>
            <div className="glass-card about-card animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="stat-big">
                <span className="stat-big-icon">🎯</span>
                <span className="stat-big-value">1</span>
                <span className="stat-big-label">Variabel Target</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Descriptions */}
      <section className="section" id="features-info">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-purple">📝 Fitur</span>
            <h2 className="section-title">Deskripsi Fitur Dataset</h2>
          </div>
          <div className="features-table-wrapper glass-card">
            <table className="features-table" id="features-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Fitur</th>
                  <th>Deskripsi</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(featureDescriptions).map(([key, desc], i) => (
                  <tr key={key} className={key === 'current_price(LKR)' ? 'target-row' : ''}>
                    <td>{i + 1}</td>
                    <td><code>{key}</code></td>
                    <td>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Data Preview */}
      {preview && (
        <section className="section" id="data-preview">
          <div className="container">
            <div className="section-header">
              <span className="badge badge-orange">👀 Preview</span>
              <h2 className="section-title">Contoh Data</h2>
              <p className="section-subtitle">10 baris pertama dari dataset</p>
            </div>
            <div className="preview-table-wrapper glass-card">
              <div className="table-scroll">
                <table className="preview-table" id="preview-table">
                  <thead>
                    <tr>
                      {Object.keys(preview[0]).map(key => (
                        <th key={key}>{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i}>
                        {Object.values(row).map((val, j) => (
                          <td key={j}>{String(val)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Model Performance */}
      {modelsInfo && (
        <section className="section" id="model-performance">
          <div className="container">
            <div className="section-header">
              <span className="badge badge-green">📊 Evaluasi</span>
              <h2 className="section-title">Perbandingan Performa Model</h2>
              <p className="section-subtitle">Metrik evaluasi dari ketiga model yang dilatih</p>
            </div>
            <div className="perf-grid">
              {Object.entries(modelsInfo).map(([name, metrics], i) => {
                const icons = { 'Decision Tree': '🌳', 'Random Forest': '🌲', 'Ridge Regression': '📈' }
                const colors = { 'Decision Tree': 'green', 'Random Forest': 'blue', 'Ridge Regression': 'purple' }
                return (
                  <div
                    key={name}
                    className={`glass-card perf-card perf-card-${colors[name]} animate-fade-in-up`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    <div className="perf-card-header">
                      <span className="perf-icon">{icons[name]}</span>
                      <h3>{name}</h3>
                    </div>
                    <div className="perf-metrics">
                      <div className="perf-metric">
                        <span className="perf-label">R² Score</span>
                        <span className={`perf-value ${metrics.r2 > 0.9 ? 'good' : metrics.r2 > 0.7 ? 'ok' : 'bad'}`}>
                          {(metrics.r2 * 100).toFixed(2)}%
                        </span>
                      </div>
                      <div className="perf-metric">
                        <span className="perf-label">MAE</span>
                        <span className="perf-value">{metrics.mae.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                      </div>
                      <div className="perf-metric">
                        <span className="perf-label">RMSE</span>
                        <span className="perf-value">{metrics.rmse.toLocaleString('id-ID', { maximumFractionDigits: 0 })}</span>
                      </div>
                    </div>
                    {/* R2 Bar */}
                    <div className="perf-bar-wrapper">
                      <div className="perf-bar">
                        <div
                          className="perf-bar-fill"
                          style={{ width: `${Math.max(0, metrics.r2 * 100)}%` }}
                        ></div>
                      </div>
                      <span className="perf-bar-label">Akurasi R²</span>
                    </div>
                    {/* Best Parameters from GridSearch */}
                    {metrics.best_params && (
                      <div className="perf-params">
                        <span className="perf-params-title">⚙️ Parameter Terbaik (GridSearch)</span>
                        <div className="perf-params-list">
                          {Object.entries(metrics.best_params).map(([key, val]) => (
                            <div key={key} className="perf-param-item">
                              <code className="perf-param-key">{key}</code>
                              <span className="perf-param-value">{val}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default About
