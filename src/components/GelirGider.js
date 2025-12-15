import React, { useState } from 'react';
import Swal from 'sweetalert2';

function GelirGider({ islemler, ekle, sil, guncelle }) {
  const [aciklama, setAciklama] = useState("");
  const [tutar, setTutar] = useState("");
  const [tur, setTur] = useState("Gelir");
  const [duzenlenenId, setDuzenlenenId] = useState(null);

  const handleIslem = () => {
    if (!aciklama || !tutar) {
        Swal.fire('Hata', 'Açıklama ve tutar giriniz!', 'error');
        return;
    }
    
    const veri = { 
      aciklama, 
      tutar: parseFloat(tutar), 
      tur, 
      tarih: new Date().toLocaleDateString('tr-TR') 
    };
    
    if (duzenlenenId) {
        guncelle(duzenlenenId, { ...veri, id: duzenlenenId });
        setDuzenlenenId(null);
    } else {
        ekle(veri);
    }
    setAciklama(""); setTutar("");
  };

  const duzenlemeyiBaslat = (islem) => {
      setAciklama(islem.aciklama);
      setTutar(islem.tutar);
      setTur(islem.tur);
      setDuzenlenenId(islem.id);
  };

  const toplamGelir = islemler.filter(i => i.tur === 'Gelir').reduce((acc, curr) => acc + curr.tutar, 0);
  const toplamGider = islemler.filter(i => i.tur === 'Gider').reduce((acc, curr) => acc + curr.tutar, 0);
  const bakiye = toplamGelir - toplamGider;

  return (
    <div className="row g-4">
        {/* ÖZET KARTLARI AYNI KALIYOR */}
        <div className="col-md-4">
            <div className="card p-3 text-white bg-success bg-gradient h-100 shadow-sm">
                <h5>Toplam Gelir</h5><h2>₺ {toplamGelir.toLocaleString()}</h2>
            </div>
        </div>
        <div className="col-md-4">
            <div className="card p-3 text-white bg-danger bg-gradient h-100 shadow-sm">
                <h5>Toplam Gider</h5><h2>₺ {toplamGider.toLocaleString()}</h2>
            </div>
        </div>
        <div className="col-md-4">
            <div className={`card p-3 text-white h-100 shadow-sm ${bakiye >= 0 ? 'bg-primary' : 'bg-dark'}`}>
                <h5>Net Kasa</h5><h2>₺ {bakiye.toLocaleString()}</h2>
            </div>
        </div>

        {/* İŞLEM ALANI */}
        <div className="col-md-12">
            <div className="card shadow-sm">
                <div className={`card-header py-3 ${duzenlenenId ? 'bg-info text-white' : 'bg-white'}`}>
                    <h5 className={`m-0 ${duzenlenenId ? 'text-white' : 'text-primary'}`}>
                        {duzenlenenId ? <><i className="fas fa-edit me-2"></i>İşlemi Düzenle</> : <><i className="fas fa-coins me-2"></i>Finansal İşlemler</>}
                    </h5>
                </div>
                <div className="card-body">
                    <div className="row g-2 mb-4 align-items-end">
                        <div className="col-md-4">
                            <label className="small text-muted">Açıklama</label>
                            <input type="text" className="form-control" value={aciklama} onChange={e=>setAciklama(e.target.value)} />
                        </div>
                        <div className="col-md-3">
                            <label className="small text-muted">Tutar (TL)</label>
                            <input type="number" className="form-control" value={tutar} onChange={e=>setTutar(e.target.value)} />
                        </div>
                        <div className="col-md-3">
                            <label className="small text-muted">Tür</label>
                            <select className="form-select" value={tur} onChange={e=>setTur(e.target.value)}>
                                <option value="Gelir">Gelir (+)</option>
                                <option value="Gider">Gider (-)</option>
                            </select>
                        </div>
                        <div className="col-md-2">
                            {duzenlenenId ? (
                                <div className="d-flex gap-1">
                                    <button className="btn btn-info w-75 text-white" onClick={handleIslem}>Güncelle</button>
                                    <button className="btn btn-secondary w-25" onClick={()=>{setDuzenlenenId(null); setAciklama(""); setTutar("");}}>X</button>
                                </div>
                            ) : (
                                <button className="btn btn-primary w-100" onClick={handleIslem}>Ekle</button>
                            )}
                        </div>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr><th>Tarih</th><th>Açıklama</th><th>Tür</th><th className="text-end">Tutar</th><th className="text-end">İşlem</th></tr>
                            </thead>
                            <tbody>
                                {islemler.map((islem) => (
                                    <tr key={islem.id} className={duzenlenenId === islem.id ? "table-info" : ""}>
                                        <td className="text-muted small">{islem.tarih}</td>
                                        <td className="fw-bold">{islem.aciklama}</td>
                                        <td><span className={`badge ${islem.tur === 'Gelir' ? 'bg-success' : 'bg-danger'}`}>{islem.tur}</span></td>
                                        <td className={`text-end fw-bold ${islem.tur === 'Gelir' ? 'text-success' : 'text-danger'}`}>
                                            {islem.tur === 'Gelir' ? '+' : '-'} ₺{islem.tutar.toLocaleString()}
                                        </td>
                                        <td className="text-end">
                                            <button className="btn btn-sm btn-outline-info me-2" onClick={()=>duzenlemeyiBaslat(islem)}><i className="fas fa-edit"></i></button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={()=>sil(islem.id)}><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}

export default GelirGider;