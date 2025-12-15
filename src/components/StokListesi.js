import React, { useState } from 'react';
import Swal from 'sweetalert2';

function StokListesi({ stokListesi, ekle, sil, guncelle }) {
  const [urunAdi, setUrunAdi] = useState("");
  const [adet, setAdet] = useState("");
  const [birim, setBirim] = useState("Adet");
  const [duzenlenenId, setDuzenlenenId] = useState(null); // Düzenleme Modu

  // Renk Fonksiyonu
  const getBirimRozeti = (birimTuru) => {
    switch (birimTuru) {
        case 'Kg': return 'bg-success';
        case 'Paket': return 'bg-warning text-dark';
        case 'Litre': return 'bg-danger';
        case 'Adet': return 'bg-info text-dark';
        default: return 'bg-secondary';
    }
  };

  const handleIslem = () => {
    if (!urunAdi || !adet) {
        Swal.fire('Eksik Bilgi', 'Ürün adı ve miktar giriniz.', 'error');
        return;
    }

    const veri = { 
        urunAdi, 
        adet: parseInt(adet), 
        birim,
        tarih: new Date().toLocaleDateString('tr-TR')
    };

    if (duzenlenenId) {
        // Güncelleme
        guncelle(duzenlenenId, { ...veri, id: duzenlenenId });
        setDuzenlenenId(null);
    } else {
        // Ekleme
        ekle(veri);
    }
    setUrunAdi(""); setAdet(""); setBirim("Adet");
  };

  const duzenlemeyiBaslat = (stok) => {
      setUrunAdi(stok.urunAdi);
      setAdet(stok.adet);
      setBirim(stok.birim);
      setDuzenlenenId(stok.id);
  };

  const iptalEt = () => {
      setDuzenlenenId(null);
      setUrunAdi(""); setAdet(""); setBirim("Adet");
  };

  // Hızlı Arttır/Azalt
  const stokArttirAzalt = (urun, miktar) => {
    const yeniAdet = (urun.adet || 0) + miktar;
    if (yeniAdet < 0) return;
    guncelle(urun.id, { ...urun, adet: yeniAdet });
  };

  return (
    <div className="row g-4">
      {/* Form Alanı */}
      <div className="col-md-4">
        <div className="card shadow-sm h-100">
            <div className={`card-header fw-bold text-white ${duzenlenenId ? 'bg-info' : 'bg-primary'}`}>
                {duzenlenenId ? <><i className="fas fa-edit me-2"></i>Stok Düzenle</> : <><i className="fas fa-box-open me-2"></i>Stok Girişi</>}
            </div>
            <div className="card-body">
                <div className="mb-3">
                    <label className="small text-muted">Ürün Adı</label>
                    <input className="form-control" value={urunAdi} onChange={e=>setUrunAdi(e.target.value)} />
                </div>
                <div className="row g-2 mb-3">
                    <div className="col-6">
                        <label className="small text-muted">Miktar</label>
                        <input type="number" className="form-control" value={adet} onChange={e=>setAdet(e.target.value)} />
                    </div>
                    <div className="col-6">
                        <label className="small text-muted">Birim</label>
                        <select className="form-select" value={birim} onChange={e=>setBirim(e.target.value)}>
                            <option value="Adet">Adet</option>
                            <option value="Paket">Paket</option>
                            <option value="Kg">Kg</option>
                            <option value="Litre">Litre</option>
                        </select>
                    </div>
                </div>
                
                {duzenlenenId ? (
                    <div className="d-flex gap-2">
                        <button className="btn btn-info w-100 text-white" onClick={handleIslem}>Güncelle</button>
                        <button className="btn btn-secondary" onClick={iptalEt}>X</button>
                    </div>
                ) : (
                    <button className="btn btn-primary w-100" onClick={handleIslem}>Stok Ekle</button>
                )}
            </div>
        </div>
      </div>

      {/* Liste */}
      <div className="col-md-8">
        <div className="card shadow-sm">
            <div className="card-header bg-white text-primary fw-bold">Depo Durumu</div>
            <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                        <tr>
                            <th>Ürün Adı</th>
                            <th className="text-center">Miktar</th>
                            <th>Birim</th>
                            <th className="text-end">İşlem</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stokListesi.map(stok => (
                            <tr key={stok.id} className={duzenlenenId === stok.id ? "table-info" : ""}>
                                <td className="fw-bold">{stok.urunAdi}</td>
                                <td className="text-center">
                                    <div className="btn-group btn-group-sm">
                                        <button className="btn btn-outline-secondary" onClick={()=>stokArttirAzalt(stok, -1)}>-</button>
                                        <button className="btn btn-dark disabled text-white fw-bold opacity-100" style={{minWidth: '40px'}}>{stok.adet}</button>
                                        <button className="btn btn-outline-secondary" onClick={()=>stokArttirAzalt(stok, 1)}>+</button>
                                    </div>
                                </td>
                                <td><span className={`badge ${getBirimRozeti(stok.birim)} p-2`}>{stok.birim}</span></td>
                                <td className="text-end">
                                    <button className="btn btn-sm btn-outline-info me-2" onClick={()=>duzenlemeyiBaslat(stok)}>
                                        <i className="fas fa-edit"></i>
                                    </button>
                                    <button className="btn btn-sm btn-outline-danger" onClick={()=>sil(stok.id)}>
                                        <i className="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
}

export default StokListesi;