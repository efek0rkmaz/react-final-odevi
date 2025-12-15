import React, { useState, useEffect, useCallback } from 'react'; // useCallback eklendi
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Swal from 'sweetalert2';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import PersonelListesi from './components/PersonelListesi';
import AracListesi from './components/AracListesi';
import EnvanterListesi from './components/EnvanterListesi';
import GelirGider from './components/GelirGider';
import StokListesi from './components/StokListesi';
import Footer from './components/Footer';

// FIREBASE
import { db } from './firebase'; 
import { collection, addDoc, deleteDoc, updateDoc, doc, onSnapshot } from 'firebase/firestore';

function App() {
  // --- 1. STATE AYARLARI (LOCAL STORAGE BAĞLANTILI) ---
  
  const [girisYapildi, setGirisYapildi] = useState(
    localStorage.getItem('girisDurumu') === 'true'
  );

  const [aktifSayfa, setAktifSayfa] = useState(
    localStorage.getItem('sonSayfa') || 'dashboard'
  );

  // KOYU MOD: Sayfa yenilense de hafızadan okur
  const [koyuMod, setKoyuMod] = useState(
    localStorage.getItem('koyuMod') === 'true'
  );

  const [yukleniyor, setYukleniyor] = useState(false);
  const [loglar, setLoglar] = useState([]);
  
  // Veri State'leri
  const [veri, setVeri] = useState({ personel: [], araclar: [], envanter: [], finans: [], stoklar: [] });

  // --- 2. LOCAL STORAGE KAYIT ---
  useEffect(() => {
    localStorage.setItem('girisDurumu', girisYapildi);
    localStorage.setItem('sonSayfa', aktifSayfa);
    localStorage.setItem('koyuMod', koyuMod); // Modu hafızaya yazıyoruz
  }, [girisYapildi, aktifSayfa, koyuMod]);

  // --- 3. OTO ÇIKIŞ (10 DK HAREKETSİZLİK) ---
  const cikisYap = useCallback(() => {
    setGirisYapildi(false);
    setAktifSayfa('dashboard');
    localStorage.removeItem('girisDurumu');
    // localStorage.removeItem('sonSayfa'); // İstersen bunu silme, tekrar girince kaldığı yerden devam eder
    // Koyu modu silmiyoruz ki tercihleri kaybolmasın
  }, []);

  useEffect(() => {
    let zamanlayici;

    // Herhangi bir hareket algılanınca süreyi sıfırlar
    const sureyiSifirla = () => {
      if (!girisYapildi) return; // Giriş yapmadıysa çalışmasın
      
      if (zamanlayici) clearTimeout(zamanlayici);
      
      // 10 dakika (600.000 ms) sonra çıkış yap
      zamanlayici = setTimeout(() => {
        cikisYap();
        Swal.fire({
            icon: 'warning',
            title: 'Oturum Zaman Aşımı',
            text: '10 dakika hareketsiz kaldığınız için güvenlik gereği çıkış yapıldı.',
            confirmButtonText: 'Tamam'
        });
      }, 10 * 60 * 1000); 
    };

    if (girisYapildi) {
      // Kullanıcı hareketlerini dinle
      window.addEventListener('mousemove', sureyiSifirla);
      window.addEventListener('keypress', sureyiSifirla);
      window.addEventListener('click', sureyiSifirla);
      window.addEventListener('scroll', sureyiSifirla);
      
      sureyiSifirla(); // İlk başlatma
    }

    return () => {
      // Temizlik (Component kapanırsa dinlemeyi bırak)
      if (zamanlayici) clearTimeout(zamanlayici);
      window.removeEventListener('mousemove', sureyiSifirla);
      window.removeEventListener('keypress', sureyiSifirla);
      window.removeEventListener('click', sureyiSifirla);
      window.removeEventListener('scroll', sureyiSifirla);
    };
  }, [girisYapildi, cikisYap]);


  // LOG SİSTEMİ
  const logEkle = (mesaj, tur = 'info') => {
    const zaman = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    setLoglar(prev => [{ id: Date.now(), mesaj, zaman, tur }, ...prev].slice(0, 10));
  };

  // --- FIREBASE BAĞLANTISI ---
  useEffect(() => {
    if (girisYapildi) {
      setYukleniyor(true);
      const unsubs = []; 

      // 1. Personel
      unsubs.push(onSnapshot(collection(db, "personel"), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        list.sort((a, b) => a.ad?.localeCompare(b.ad)); 
        setVeri(prev => ({ ...prev, personel: list }));
      }));

      // 2. Araçlar
      unsubs.push(onSnapshot(collection(db, "araclar"), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        setVeri(prev => ({ ...prev, araclar: list }));
      }));

      // 3. Envanter
      unsubs.push(onSnapshot(collection(db, "envanter"), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        setVeri(prev => ({ ...prev, envanter: list }));
      }));

      // 4. Finans
      unsubs.push(onSnapshot(collection(db, "finans"), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id, tarihKod: d.data().id }));
        list.sort((a, b) => (b.tarihKod || 0) - (a.tarihKod || 0));
        setVeri(prev => ({ ...prev, finans: list }));
      }));

      // 5. Stoklar
      unsubs.push(onSnapshot(collection(db, "stoklar"), (snap) => {
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        setVeri(prev => ({ ...prev, stoklar: list }));
        setYukleniyor(false);
      }));

      return () => { unsubs.forEach(u => u()); }; 
    }
  }, [girisYapildi]);

  const basariliMesaj = (mesaj) => {
    Swal.fire({ position: 'top-end', icon: 'success', title: mesaj, showConfirmButton: false, timer: 1500, toast: true });
  };

  // --- CRUD İŞLEMLERİ ---
  const ekle = async (tablo, yeni, mesaj) => {
    await addDoc(collection(db, tablo), yeni);
    basariliMesaj("Kaydedildi!");
    logEkle(mesaj, "primary");
  };

  const sil = async (tablo, id, mesaj) => {
    Swal.fire({ title: 'Silinsin mi?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Evet' }).then(async (r) => {
      if(r.isConfirmed) {
        await deleteDoc(doc(db, tablo, id));
        Swal.fire('Silindi!', '', 'success');
        logEkle(mesaj, "danger");
      }
    });
  };

  const guncelle = async (tablo, id, guncelVeri, mesaj) => {
    const { id: _, ...data } = guncelVeri;
    await updateDoc(doc(db, tablo, id), data);
    if(mesaj) basariliMesaj("Güncellendi!");
  };

  // YARDIMCI FONKSİYONLAR
  const sayfaDegis = (sayfa) => {
    setAktifSayfa(sayfa);
    const navbar = document.getElementById('navbarContent');
    if (navbar && navbar.classList.contains('show')) {
        document.querySelector('.navbar-toggler').click();
    }
  };

  if (!girisYapildi) return <Login girisYap={() => setGirisYapildi(true)} />;

  if (yukleniyor) {
      return (
          <div className={`d-flex flex-column justify-content-center align-items-center vh-100 ${koyuMod ? 'bg-dark text-white' : 'bg-light'}`}>
              <div className="spinner-border text-primary" role="status" style={{width: '3rem', height: '3rem'}}></div>
              <p className="mt-3 fw-bold animate-pulse">Veriler Yükleniyor...</p>
          </div>
      );
  }

  const linkStili = (sayfa) => `nav-link-custom mx-3 ${aktifSayfa === sayfa ? 'active' : ''}`;

  return (
    <div className={`d-flex flex-column min-vh-100 app-container ${koyuMod ? 'dark-mode' : ''}`}>
      
      <nav className="navbar navbar-expand-lg navbar-dark shadow px-4 sticky-top">
        <div className="container-fluid">
            <span className="navbar-brand fw-bold cursor-pointer me-5 d-flex align-items-center" onClick={()=>sayfaDegis('dashboard')}>
                <i className="fas fa-cube me-2 text-primary"></i>ERP PRO 
                <span className="badge bg-success ms-2 text-white" style={{ fontSize: '10px' }}>v2.0</span>
            </span>

            <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
                <span className="navbar-toggler-icon"></span>
            </button>
            
            <div className="collapse navbar-collapse" id="navbarContent">
                <div className="mx-auto d-flex align-items-center flex-column flex-lg-row gap-3 py-3 py-lg-0">
                    <span className={linkStili('dashboard')} onClick={()=>sayfaDegis('dashboard')}>Ana Ekran</span>
                    <span className={linkStili('personel')} onClick={()=>sayfaDegis('personel')}>Personel</span>
                    <span className={linkStili('araclar')} onClick={()=>sayfaDegis('araclar')}>Araçlar</span>
                    <span className={linkStili('stoklar')} onClick={()=>sayfaDegis('stoklar')}>Stoklar</span>
                    <span className={linkStili('envanter')} onClick={()=>sayfaDegis('envanter')}>Envanter</span>
                    <span className={linkStili('finans')} onClick={()=>sayfaDegis('finans')}>Finans</span>
                </div>

                <div className="d-flex align-items-center mt-3 mt-lg-0">
                    {/* KOYU MOD BUTONU */}
                    <button className={`btn btn-sm rounded-circle me-3 ${koyuMod ? 'btn-warning text-dark' : 'btn-secondary text-white'}`} onClick={() => setKoyuMod(!koyuMod)} style={{width: '35px', height: '35px'}}>
                        <i className={`fas ${koyuMod ? 'fa-sun' : 'fa-moon'}`}></i>
                    </button>
                    
                    <button className="btn btn-sm btn-danger px-3 rounded-pill shadow-sm" onClick={cikisYap}>
                        <i className="fas fa-power-off me-2"></i>Çıkış
                    </button>
                </div>
            </div>
        </div>
      </nav>

      <div className="container mt-4 flex-grow-1 pb-4">
            {aktifSayfa === 'dashboard' && <Dashboard veri={veri} sayfaDegistir={setAktifSayfa} loglar={loglar} finans={veri.finans} />}
            
            {aktifSayfa === 'personel' && <PersonelListesi personelListesi={veri.personel} ekle={(y)=>ekle("personel", y, `Personel eklendi: ${y.ad}`)} sil={(id)=>sil("personel", id, "Personel silindi")} guncelle={(id, y)=>guncelle("personel", id, y, `Personel güncellendi: ${y.ad}`)} />}
            
            {aktifSayfa === 'araclar' && <AracListesi 
                aracListesi={veri.araclar} 
                ekle={(y)=>ekle("araclar", y, `Araç eklendi: ${y.plaka}`)} 
                sil={(id)=>sil("araclar", id, "Araç silindi")} 
                guncelle={(id, y)=>guncelle("araclar", id, y, `Araç güncellendi: ${y.plaka}`)} 
            />}
            
            {/* Stoklar Zaten Vardı, Ama Mesajlı Hale Getirdik */}
{aktifSayfa === 'stoklar' && <StokListesi 
    stokListesi={veri.stoklar} 
    ekle={(y)=>ekle("stoklar", y, `Stok eklendi: ${y.urunAdi}`)} 
    sil={(id)=>sil("stoklar", id, "Stok silindi")} 
    guncelle={(id, y)=>guncelle("stoklar", id, y, `Stok güncellendi`)} 
/>}

{/* Envanter İçin Guncelle Eklendi */}
{aktifSayfa === 'envanter' && <EnvanterListesi 
    envanterListesi={veri.envanter} 
    ekle={(y)=>ekle("envanter", y, `Envanter eklendi: ${y.tur}`)} 
    sil={(id)=>sil("envanter", id, "Envanter silindi")} 
    guncelle={(id, y)=>guncelle("envanter", id, y, `Envanter güncellendi: ${y.tur}`)} 
/>}

{/* Finans İçin Guncelle Eklendi */}
{aktifSayfa === 'finans' && <GelirGider 
    islemler={veri.finans} 
    ekle={(y)=>ekle("finans", y, `${y.tur} eklendi: ${y.tutar} TL`)} 
    sil={(id)=>sil("finans", id, "İşlem silindi")} 
    guncelle={(id, y)=>guncelle("finans", id, y, `Finans işlemi güncellendi`)} 
/>}
      </div>
      
      <Footer /> 
    </div>
  );
}

export default App;