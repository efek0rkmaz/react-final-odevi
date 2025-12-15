import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

function Login({ girisYap }) {
  const [kadi, setKadi] = useState('');
  const [sifre, setSifre] = useState('');
  
  // GÜVENLİK STATE'LERİ
  const [denemeSayisi, setDenemeSayisi] = useState(0);
  const [kilitli, setKilitli] = useState(false);
  const [geriSayim, setGeriSayim] = useState(0);

  // KİLİT SÜRESİ (Zamanlayıcı)
  useEffect(() => {
    let timer;
    if (kilitli && geriSayim > 0) {
      timer = setInterval(() => {
        setGeriSayim((prev) => prev - 1);
      }, 1000);
    } else if (geriSayim === 0) {
      setKilitli(false); // Süre bitince kilidi aç
      setDenemeSayisi(0); // Hakkını sıfırla
    }
    return () => clearInterval(timer);
  }, [kilitli, geriSayim]);

  // XSS TEMİZLEME FONKSİYONU (Zararlı kodları siler)
  const sanitizeInput = (text) => {
    const element = document.createElement('div');
    element.innerText = text;
    return element.innerHTML;
  };

  const formuGonder = (e) => {
    e.preventDefault();
    
    // Eğer kilitliyse işlem yapma
    if (kilitli) return;

    // Girdileri temizle (Güvenlik Önlemi 1)
    const temizKadi = sanitizeInput(kadi);
    const temizSifre = sanitizeInput(sifre);

    if (temizKadi === 'admin' && temizSifre === '2525') {
      // BAŞARILI GİRİŞ
      Swal.fire({
        icon: 'success',
        title: 'Giriş Başarılı',
        text: 'Güvenli bölgeye yönlendiriliyorsunuz...',
        timer: 1500,
        showConfirmButton: false
      });
      setTimeout(() => girisYap(), 1500);
    } else {
      // HATALI GİRİŞ (Güvenlik Önlemi 2: Brute Force Koruması)
      const yeniDeneme = denemeSayisi + 1;
      setDenemeSayisi(yeniDeneme);

      if (yeniDeneme >= 3) {
        setKilitli(true);
        setGeriSayim(30); // 30 Saniye ceza
        Swal.fire({
          icon: 'error',
          title: 'SİSTEM KİLİTLENDİ 🔒',
          text: 'Çok fazla hatalı deneme yaptınız. Sistem güvenliği için 30 saniye beklemelisiniz.',
          background: '#d63031',
          color: '#fff'
        });
      } else {
        Swal.fire({
            icon: 'warning',
            title: 'Hatalı Giriş',
            text: `Kullanıcı adı veya şifre yanlış! Kalan Hakkınız: ${3 - yeniDeneme}`,
            timer: 2000,
            showConfirmButton: false
          });
      }
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-dark">
      <div className="card shadow-lg p-4 border-0" style={{ width: '400px', borderRadius: '15px' }}>
        <div className="text-center mb-4">
            <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                <i className="fas fa-shield-alt fa-2x"></i>
            </div>
            <h3 className="fw-bold text-dark">Güvenli Giriş</h3>
            <p className="text-muted small">ERP Yönetim Paneli v2.0</p>
        </div>
        
        {kilitli && (
            <div className="alert alert-danger text-center animate-pulse">
                <i className="fas fa-lock me-2"></i>
                Sistem Kilitlendi: <strong>{geriSayim} sn</strong>
            </div>
        )}
        
        <form onSubmit={formuGonder}>
          <div className="mb-3">
            <label className="form-label fw-bold small text-secondary">KULLANICI ADI</label>
            <div className="input-group">
                <span className="input-group-text bg-light"><i className="fas fa-user"></i></span>
                <input 
                type="text" 
                className="form-control" 
                value={kadi}
                onChange={(e) => setKadi(e.target.value)}
                placeholder="Kullanıcı Adı"
                disabled={kilitli} // Kilitliyken yazılamaz
                />
            </div>
          </div>
          <div className="mb-4">
            <label className="form-label fw-bold small text-secondary">ŞİFRE</label>
            <div className="input-group">
                <span className="input-group-text bg-light"><i className="fas fa-key"></i></span>
                <input 
                type="password" 
                className="form-control" 
                value={sifre}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="••••"
                disabled={kilitli}
                />
            </div>
          </div>
          
          <button 
            type="submit" 
            className={`btn w-100 py-2 fw-bold ${kilitli ? 'btn-secondary' : 'btn-primary'}`}
            disabled={kilitli}
            style={{ borderRadius: '10px' }}
          >
            {kilitli ? 'ERİŞİM ENGELLENDİ' : 'GİRİŞ YAP'}
          </button>
        </form>
        
        <div className="text-center mt-4 pt-3 border-top">
            <small className="d-block fw-bold text-danger" style={{ letterSpacing: '0.5px' }}>
                <i className="fas fa-user-secret me-2"></i>
                Sızmaya Çalışmayın, Sızana Sızarım!
                {/* bg-danger yerine bg-dark yazdık (Siyah oldu) */}
                <span className="badge bg-dark ms-2" style={{border: '1px solid #444'}}>DADAŞ</span>
            </small>
        </div>
      </div>
    </div>
  );
}

export default Login;