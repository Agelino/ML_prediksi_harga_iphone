import { useState, useEffect } from 'react'
import './Predict.css'

const API_BASE = 'http://localhost:5000/api'

function Predict() {
  const [columnsInfo, setColumnsInfo] = useState(null)
  const [modelsInfo, setModelsInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [predicting, setPredicting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [selectedModel, setSelectedModel] = useState('Random Forest')
  const [formData, setFormData] = useState({})

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/columns`).then(r => r.json()),
      fetch(`${API_BASE}/models`).then(r => r.json()),
    ])
      .then(([cols, models]) => {
        setColumnsInfo(cols)
        setModelsInfo(models)

        // Initialize form with default values
        const defaults = {}
        cols.feature_columns.forEach(col => {
          if (cols.cat_cols.includes(col)) {
            defaults[col] = cols.col_info[col][0]
          } else if (cols.bool_cols.includes(col)) {
            defaults[col] = false
          } else if (cols.num_cols.includes(col)) {
            const info = cols.col_info[col]
            if (info.unique) {
              // Kurs tukar: default ke 16.300 IDR
              if (col === 'Exchange_rate_1_USD_to_LKR') {
                defaults[col] = 16300
              } else {
                defaults[col] = info.unique[Math.floor(info.unique.length / 2)]
              }
            } else {
              defaults[col] = Math.round(info.mean)
            }
          }
        })
        setFormData(defaults)
      })
      .catch(err => {
        console.error('Failed:', err)
        setError('Gagal memuat data. Pastikan backend sudah berjalan di port 5000.')
      })
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setPredicting(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_name: selectedModel,
          features: {
            ...formData,
            // Konversi IDR ke LKR sebelum kirim ke model
            Exchange_rate_1_USD_to_LKR: formData.Exchange_rate_1_USD_to_LKR / LKR_TO_IDR,
          },
        }),
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        setResult(data)
      }
    } catch (err) {
      setError('Gagal terhubung ke server. Pastikan backend berjalan.')
    } finally {
      setPredicting(false)
    }
  }

  const modelOptions = [
    { name: 'Decision Tree', icon: '🌳', color: 'green' },
    { name: 'Random Forest', icon: '🌲', color: 'blue' },
    { name: 'Ridge Regression', icon: '📈', color: 'purple' },
  ]

  // Kurs konversi: 1 LKR ≈ 50 IDR (Rupiah)
  const LKR_TO_IDR = 50

  const fieldLabels = {
    'Model': '📱 Model iPhone',
    'battery_health': '🔋 Kesehatan Baterai (%)',
    'battery_renew': '🔄 Baterai Diperbarui',
    'screen_replacement': '📱 Layar Diganti',
    'display_replacement': '🖥️ Display Diganti',
    'storage': '💾 Penyimpanan (GB)',
    'colour': '🎨 Warna',
    'backglass_damages': '🔙 Kerusakan Kaca Belakang',
    'screen_damages': '📺 Kerusakan Layar',
    'availability': '📦 Kelengkapan',
    'ios_updates': '⬆️ Dukungan Update iOS',
    'Months_since_release': '📅 Bulan Sejak Rilis',
    'Exchange_rate_1_USD_to_LKR': '💱 Kurs Tukar (USD ke IDR)',
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Memuat formulir prediksi...</p>
      </div>
    )
  }

  return (
    <div className="predict-page">
      {/* Header */}
      <section className="predict-hero">
        <div className="container">
          <span className="badge badge-blue animate-fade-in-up">🔮 Prediksi Harga</span>
          <h1 className="predict-title animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Prediksi Harga <span className="gradient-text">iPhone</span>
          </h1>
          <p className="predict-subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Pilih model ML, isi spesifikasi iPhone, dan dapatkan estimasi harga
          </p>
        </div>
      </section>

      <div className="container predict-container">
        {/* Step 1: Choose Model */}
        <div className="step-section animate-fade-in-up">
          <div className="step-header">
            <span className="step-number">1</span>
            <h2>Pilih Model Machine Learning</h2>
          </div>
          <div className="model-selector" id="model-selector">
            {modelOptions.map(m => (
              <button
                key={m.name}
                className={`model-option glass-card ${selectedModel === m.name ? `model-option-active model-option-${m.color}` : ''}`}
                onClick={() => setSelectedModel(m.name)}
                id={`model-btn-${m.name.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <span className="model-option-icon">{m.icon}</span>
                <span className="model-option-name">{m.name}</span>
                {modelsInfo && modelsInfo[m.name] && (
                  <span className={`model-option-r2 ${modelsInfo[m.name].r2 > 0.9 ? 'good' : 'ok'}`}>
                    R² {(modelsInfo[m.name].r2 * 100).toFixed(1)}%
                  </span>
                )}
                {selectedModel === m.name && <span className="model-check">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Input Features */}
        <div className="step-section animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="step-header">
            <span className="step-number">2</span>
            <h2>Masukkan Spesifikasi iPhone</h2>
          </div>
          <form onSubmit={handleSubmit} className="predict-form glass-card" id="predict-form">
            <div className="form-grid">
              {columnsInfo && columnsInfo.feature_columns.map(col => {
                const isCat = columnsInfo.cat_cols.includes(col)
                const isBool = columnsInfo.bool_cols.includes(col)
                const isNum = columnsInfo.num_cols.includes(col)
                const info = columnsInfo.col_info[col]

                return (
                  <div key={col} className={`form-group ${isBool ? 'form-group-toggle' : ''}`}>
                    <label className="form-label" htmlFor={`input-${col}`}>
                      {fieldLabels[col] || col}
                    </label>

                    {isCat && (
                      <select
                        id={`input-${col}`}
                        className="form-select"
                        value={formData[col] || ''}
                        onChange={e => handleChange(col, e.target.value)}
                      >
                        {info.map(v => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    )}

                    {isBool && (
                      <div className="toggle-wrapper">
                        <button
                          type="button"
                          className={`toggle-btn ${formData[col] ? 'toggle-active' : ''}`}
                          onClick={() => handleChange(col, !formData[col])}
                          id={`toggle-${col}`}
                        >
                          <span className="toggle-thumb"></span>
                        </button>
                        <span className="toggle-label">
                          {formData[col] ? 'Ya' : 'Tidak'}
                        </span>
                      </div>
                    )}

                    {isNum && info.unique && col !== 'Exchange_rate_1_USD_to_LKR' && (
                      <select
                        id={`input-${col}`}
                        className="form-select"
                        value={formData[col] || ''}
                        onChange={e => handleChange(col, parseFloat(e.target.value))}
                      >
                        {info.unique.map(v => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    )}

                    {col === 'Exchange_rate_1_USD_to_LKR' && (
                      <input
                        type="number"
                        id={`input-${col}`}
                        className="form-input"
                        value={formData[col] || ''}
                        onChange={e => handleChange(col, parseFloat(e.target.value) || 0)}
                        placeholder="Contoh: 16300"
                        min={10000}
                        max={25000}
                        step="1"
                      />
                    )}

                    {isNum && !info.unique && (
                      <input
                        type="number"
                        id={`input-${col}`}
                        className="form-input"
                        value={formData[col] || ''}
                        onChange={e => handleChange(col, parseFloat(e.target.value) || 0)}
                        min={info.min}
                        max={info.max}
                        step="any"
                      />
                    )}
                  </div>
                )
              })}
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary predict-btn"
                disabled={predicting}
                id="submit-predict"
              >
                {predicting ? (
                  <>
                    <span className="btn-loader"></span>
                    Memproses...
                  </>
                ) : (
                  <>🔮 Prediksi Harga</>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner animate-fade-in" id="error-message">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="result-section animate-fade-in-up" id="prediction-result">
            <div className="step-header">
              <span className="step-number step-number-result">✓</span>
              <h2>Hasil Prediksi</h2>
            </div>
            <div className="result-card glass-card">
              <div className="result-main">
                <span className="result-label">Estimasi Harga</span>
                <span className="result-price">
                  Rp {(result.prediction * LKR_TO_IDR).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                </span>
                <span className="result-idr">
                  ≈ LKR {result.prediction.toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div className="result-details">
                <div className="result-detail-item">
                  <span className="result-detail-label">Model Digunakan</span>
                  <span className="result-detail-value">{result.model_used}</span>
                </div>
                {result.metrics && (
                  <>
                    <div className="result-detail-item">
                      <span className="result-detail-label">R² Score Model</span>
                      <span className="result-detail-value good">
                        {(result.metrics.r2 * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="result-detail-item">
                      <span className="result-detail-label">MAE Model</span>
                      <span className="result-detail-value">
                        {result.metrics.mae.toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Predict
