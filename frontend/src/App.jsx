import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import About from './pages/About'
import Predict from './pages/Predict'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/predict" element={<Predict />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <div className="footer-brand">
                <span className="footer-logo">📱</span>
                <span>Prediksi Harga iPhone</span>
              </div>
              <p className="footer-text">
                Tugas Akhir — Perbandingan Algoritma Machine Learning
              </p>
              <p className="footer-copy">© 2026 — Hak cipta dilindungi</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App
