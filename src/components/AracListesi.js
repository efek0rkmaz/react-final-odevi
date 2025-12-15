import React, { useState } from 'react';

function AracListesi({ aracListesi, ekle, sil, guncelle }) {
  const [plaka, setPlaka] = useState("");
  const [model, setModel] = useState("");
  const [km, setKm] = useState("");
  const [surucu, setSurucu] = useState("");
  const [aracTipi, setAracTipi] = useState("Binek"); 
  const [duzenlenenId, setDuzenlenenId] = useState(null);

  const handleIslem = () => {
    if (!plaka) return alert("Plaka giriniz!");

    const veri = { 
        plaka, 
        model, 
        km, 
        surucu: surucu || "Atanmadı", 
        tur: aracTipi,
        durum: "Aktif" 
    };

    if (duzenlenenId) {
        guncelle(duzenlenenId, { ...veri, id: duzenlenenId });
        setDuzenlenenId(null); 
    } else {
        ekle(veri);
    }
    
    // Formu Temizle
    setPlaka(""); setModel(""); setKm(""); setSurucu(""); setAracTipi("Binek");
  };

  const duzenlemeyiBaslat = (arac) => {
    setDuzenlenenId(arac.id);
    setPlaka(arac.plaka);
    setModel(arac.model);
    setKm(arac.km);
    setSurucu(arac.surucu === "Atanmadı" ? "" : arac.surucu);
    setAracTipi(arac.tur || "Binek");
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const iptalEt = () => {
    setDuzenlenenId(null);
    setPlaka(""); setModel(""); setKm(""); setSurucu(""); setAracTipi("Binek");
  };

  return (
    <div>
      {/* --- FORM ALANI --- */}
      <div className="card mb-5 shadow-sm" style={{ borderTop: duzenlenenId ? '4px solid #0dcaf0' : '4px solid #ffc107' }}>
        <div className="card-body">
            <h5 className="card-title mb-3">
                {duzenlenenId ? (
                    <span className="text-info"><i className="fas fa-edit me-2"></i>Araç Düzenleniyor</span>
                ) : (
                    <span className="text-warning"><i className="fas fa-plus-circle me-2"></i>Yeni Araç Ekle</span>
                )}
            </h5>
            
            <div className="row g-2 align-items-center">
                {/* 1. Sütun: Plaka */}
                <div className="col-md-2">
                    <input type="text" className="form-control" placeholder="Plaka" value={plaka} onChange={e=>setPlaka(e.target.value)} />
                </div>
                
                {/* 2. Sütun: Model */}
                <div className="col-md-2">
                    <input type="text" className="form-control" placeholder="Model" value={model} onChange={e=>setModel(e.target.value)} />
                </div>

                {/* 3. Sütun: TİCARİ / BİNEK SEÇİMİ (Düzenlendi) */}
                <div className="col-md-2">
                    <div className="btn-group w-100 border border-primary rounded" role="group">
                        <button 
                            type="button" 
                            className={`btn ${aracTipi === 'Ticari' ? 'btn-primary' : 'btn-outline-primary border-0'}`}
                            onClick={() => setAracTipi('Ticari')}
                        >
                            TİCARİ
                        </button>
                        <button 
                            type="button" 
                            className={`btn ${aracTipi === 'Binek' ? 'btn-primary' : 'btn-outline-primary border-0'}`}
                            onClick={() => setAracTipi('Binek')}
                        >
                             BİNEK
                        </button>
                    </div>
                </div>

                {/* 4. Sütun: KM */}
                <div className="col-md-2">
                    <input type="text" className="form-control" placeholder="KM" value={km} onChange={e=>setKm(e.target.value)} />
                </div>
                
                {/* 5. Sütun: Sürücü (Artık butonların içinde değil, her zaman görünür) */}
                <div className="col-md-2">
                     <input type="text" className="form-control" placeholder="Sürücü" value={surucu} onChange={e=>setSurucu(e.target.value)} />
                </div>

                {/* 6. Sütun: Butonlar */}
                <div className="col-md-2">
                    {duzenlenenId ? (
                        <div className="d-flex gap-1">
                            <button onClick={handleIslem} className="btn btn-info w-75 text-white">Kaydet</button>
                            <button onClick={iptalEt} className="btn btn-secondary w-25"><i className="fas fa-times"></i></button>
                        </div>
                    ) : (
                        <button onClick={handleIslem} className="btn btn-success w-100">Ekle</button>
                    )}
                </div>
            </div>
            
            <div className="text-center mt-2">
                <small className="text-muted fst-italic">Araca göre otomatik seçim: <strong>{aracTipi}</strong></small>
            </div>
        </div>
      </div>

      {/* --- ARAÇ KARTLARI --- */}
      <div className="row g-4">
        {aracListesi.map((arac) => {
            const isEditing = duzenlenenId === arac.id;
            const isAnyEditing = duzenlenenId !== null;

            const cardStyle = {
                transition: 'all 0.3s ease-in-out',
                transform: isEditing ? 'scale(1.05)' : 'scale(1)',
                boxShadow: isEditing ? '0 10px 30px rgba(0,0,0,0.3)' : '0 2px 5px rgba(0,0,0,0.1)',
                border: isEditing ? '2px solid #0dcaf0' : '1px solid #dee2e6',
                zIndex: isEditing ? 10 : 1,
                opacity: (isAnyEditing && !isEditing) ? 0.5 : 1,
            };

            return (
                <div className="col-md-6 col-xl-4" key={arac.id}>
                    <div className="card h-100 bg-white" style={cardStyle}>
                        {/* Rozet */}
                        <div className="position-absolute top-0 end-0 m-2">
                            <span className={`badge ${arac.tur === 'Ticari' ? 'bg-dark' : 'bg-primary'}`}>
                                {arac.tur || 'Binek'}
                            </span>
                        </div>

                        <div className="card-body text-center d-flex flex-column justify-content-center pt-4">
                            <div className="mb-3">
                                {/* İkon */}
                                <i className={`fas ${arac.tur === 'Ticari' ? 'fa-shuttle-van' : 'fa-car'} fa-2x ${isEditing ? 'text-info' : 'text-warning'}`}></i>
                            </div>

                            <h5 className="fw-bold mb-1">{arac.model}</h5>
                            
                            <div className="d-inline-block bg-light border rounded px-3 py-1 mb-3 mx-auto">
                                <span className="fw-bold text-dark font-monospace">{arac.plaka}</span>
                            </div>

                            <div className="d-flex justify-content-around text-muted small mb-4 w-100">
                                <span><i className="fas fa-tachometer-alt me-1"></i>{arac.km} KM</span>
                                <span><i className="fas fa-user me-1"></i>{arac.surucu}</span>
                            </div>

                            <div className="d-flex gap-2 mt-auto">
                                <button onClick={() => duzenlemeyiBaslat(arac)} className={`btn w-100 ${isEditing ? 'btn-info text-white' : 'btn-outline-primary'}`}>
                                    <i className="fas fa-pen me-1"></i> {isEditing ? 'Düzenleniyor' : 'Düzenle'}
                                </button>
                                <button onClick={() => sil(arac.id)} className="btn btn-outline-danger w-100" disabled={isEditing}>
                                    <i className="fas fa-trash me-1"></i> Sil
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
}

export default AracListesi;