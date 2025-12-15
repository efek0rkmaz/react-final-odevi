import React, { useState } from 'react';
import Swal from 'sweetalert2'; // Uyarı için bunu ekledik

function PersonelListesi({ personelListesi, ekle, sil, guncelle }) {
  const [ad, setAd] = useState("");
  const [birim, setBirim] = useState("");
  const [tel, setTel] = useState("");
  const [durum, setDurum] = useState("Çalışıyor");
  const [arama, setArama] = useState("");
  const [duzenlenenId, setDuzenlenenId] = useState(null);
  
  // SIRALAMA AYARI (YENİ)
  const [siralamaYon, setSiralamaYon] = useState("asc"); // asc: artan, desc: azalan

  const telefonFormatla = (girdi) => {
    let temiz = girdi.replace(/\D/g, ''); 
    if (temiz.length > 11) temiz = temiz.slice(0, 11);
    let formatli = temiz;
    if (temiz.length > 4) formatli = `${temiz.slice(0, 4)} ${temiz.slice(4)}`;
    if (temiz.length > 7) formatli = `${temiz.slice(0, 4)} ${temiz.slice(4, 7)} ${temiz.slice(7)}`;
    if (temiz.length > 9) formatli = `${temiz.slice(0, 4)} ${temiz.slice(4, 7)} ${temiz.slice(7, 9)} ${temiz.slice(9)}`;
    setTel(formatli);
  };

  const handleIslem = () => {
    // BOŞ ALAN KONTROLÜ (YENİ)
    if (!ad || !birim) {
        Swal.fire({
            icon: 'error',
            title: 'Eksik Bilgi',
            text: 'Lütfen Ad Soyad ve Birim alanlarını doldurunuz!',
            confirmButtonColor: '#0984e3'
        });
        return;
    }
    
    const veri = { id: duzenlenenId || Date.now(), ad, birim, tel, durum: durum };
    
    if (duzenlenenId) {
        guncelle(duzenlenenId, veri);
        setDuzenlenenId(null);
    } else {
        ekle(veri);
    }
    setAd(""); setBirim(""); setTel(""); setDurum("Çalışıyor");
  };

  const duzenlemeyiBaslat = (kisi) => {
      setAd(kisi.ad); setBirim(kisi.birim); setTel(kisi.tel); setDurum(kisi.durum); 
      setDuzenlenenId(kisi.id);
  };

  // SIRALAMA VE FİLTRELEME MANTIĞI
  const islenmisListe = personelListesi
    .filter(p => p.ad.toLowerCase().includes(arama.toLowerCase()))
    .sort((a, b) => {
        if (siralamaYon === "asc") return a.ad.localeCompare(b.ad);
        else return b.ad.localeCompare(a.ad);
    });

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-white py-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-primary m-0">
                {duzenlenenId ? <><i className="fas fa-edit me-2"></i>Personel Düzenle</> : <><i className="fas fa-user-plus me-2"></i>Personel Yönetimi</>}
            </h5>
            <div className="input-group w-25">
                <span className="input-group-text bg-light"><i className="fas fa-search"></i></span>
                <input type="text" className="form-control" placeholder="Ara..." value={arama} onChange={(e)=>setArama(e.target.value)} />
            </div>
        </div>
        
        <div className="row g-2">
          <div className="col-md-3"><input className="form-control" placeholder="Ad Soyad" value={ad} onChange={e=>setAd(e.target.value)} /></div>
          <div className="col-md-3"><input className="form-control" placeholder="Birim" value={birim} onChange={e=>setBirim(e.target.value)} /></div>
          <div className="col-md-2"><input className="form-control" placeholder="0555..." value={tel} onChange={e => telefonFormatla(e.target.value)} maxLength="15" /></div>
          <div className="col-md-2">
            <select className="form-select" value={durum} onChange={(e) => setDurum(e.target.value)}>
                <option value="Çalışıyor">Çalışıyor</option>
                <option value="İzinde">İzinde</option>
                <option value="Ayrıldı">Ayrıldı</option>
            </select>
          </div>
          <div className="col-md-2">
            <button className={`btn w-100 ${duzenlenenId ? 'btn-warning text-dark' : 'btn-primary'}`} onClick={handleIslem}>
                {duzenlenenId ? 'Güncelle' : 'Ekle'}
            </button>
            {duzenlenenId && <button className="btn btn-sm btn-link text-muted mt-1 w-100" onClick={()=>{setDuzenlenenId(null); setAd(""); setBirim(""); setTel(""); setDurum("Çalışıyor");}}>İptal</button>}
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              {/* SIRALAMA ÖZELLİĞİ BURADA */}
              <th className="cursor-pointer" onClick={() => setSiralamaYon(siralamaYon === "asc" ? "desc" : "asc")} title="Sıralamak için tıkla">
                ADI <i className={`fas fa-sort-${siralamaYon === "asc" ? "alpha-down" : "alpha-up"} ms-1 text-muted`}></i>
              </th>
              <th>BİRİM</th>
              <th>TELEFON</th>
              <th>DURUM</th>
              <th className="text-end">İŞLEM</th>
            </tr>
          </thead>
          <tbody>
            {islenmisListe.length === 0 ? (
                <tr><td colSpan="5" className="empty-state"><i className="fas fa-users-slash"></i><p>Kayıt Bulunamadı</p></td></tr>
            ) : (
                islenmisListe.map((p) => (
                <tr key={p.id} className={duzenlenenId === p.id ? "table-warning" : ""}>
                    <td className="fw-bold">{p.ad}</td>
                    <td>{p.birim}</td>
                    <td>{p.tel}</td>
                    <td>
                        <span className={`badge ${
                            p.durum === 'Çalışıyor' ? 'bg-success' : 
                            p.durum === 'İzinde' ? 'bg-warning text-dark' : 
                            'bg-danger'
                        }`}>
                            {p.durum}
                        </span>
                    </td>
                    <td className="text-end">
                        <button className="btn btn-sm btn-outline-warning me-2" onClick={() => duzenlemeyiBaslat(p)}><i className="fas fa-edit"></i></button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => sil(p.id)}><i className="fas fa-trash"></i></button>
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PersonelListesi;