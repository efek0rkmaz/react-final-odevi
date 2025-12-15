import React, { useState } from 'react';
import Swal from 'sweetalert2';

function EnvanterListesi({ envanterListesi, ekle, sil, guncelle }) {
  const [tur, setTur] = useState("");
  const [model, setModel] = useState("");
  const [zimmet, setZimmet] = useState("");
  const [duzenlenenId, setDuzenlenenId] = useState(null);

  const handleIslem = () => {
    if (!tur || !model) {
        Swal.fire('Hata', 'Tür ve Model giriniz!', 'error');
        return;
    }
    
    const veri = { 
      tur, 
      model, 
      zimmet: zimmet || "Depoda" 
    };

    if (duzenlenenId) {
        guncelle(duzenlenenId, { ...veri, id: duzenlenenId });
        setDuzenlenenId(null);
    } else {
        ekle(veri);
    }
    setTur(""); setModel(""); setZimmet("");
  };

  const duzenlemeyiBaslat = (esya) => {
      setTur(esya.tur);
      setModel(esya.model);
      setZimmet(esya.zimmet === "Depoda" ? "" : esya.zimmet);
      setDuzenlenenId(esya.id);
  };

  return (
    <div className="card shadow-sm">
      <div className={`card-header py-3 ${duzenlenenId ? 'bg-primary text-white' : 'bg-white'}`}>
        <h5 className={`mb-3 ${duzenlenenId ? 'text-white' : 'text-success'}`}>
            {duzenlenenId ? <><i className="fas fa-edit me-2"></i>Envanter Düzenle</> : 'Demirbaş / Envanter Ekle'}
        </h5>
        <div className="row g-2">
          <div className="col-md-3">
            <input type="text" className="form-control" placeholder="Tür (Laptop vb.)" value={tur} onChange={(e) => setTur(e.target.value)} />
          </div>
          <div className="col-md-3">
            <input type="text" className="form-control" placeholder="Marka/Model" value={model} onChange={(e) => setModel(e.target.value)} />
          </div>
          <div className="col-md-3">
            <input type="text" className="form-control" placeholder="Zimmet Kişisi" value={zimmet} onChange={(e) => setZimmet(e.target.value)} />
          </div>
          <div className="col-md-3">
            {duzenlenenId ? (
                <div className="d-flex gap-2">
                    <button className="btn btn-light w-75 text-primary fw-bold" onClick={handleIslem}>Güncelle</button>
                    <button className="btn btn-outline-light w-25" onClick={()=>{setDuzenlenenId(null); setTur(""); setModel(""); setZimmet("");}}>X</button>
                </div>
            ) : (
                <button className="btn btn-success w-100" onClick={handleIslem}><i className="fas fa-save me-2"></i>Kaydet</button>
            )}
          </div>
        </div>
      </div>

      <div className="table-responsive">
        {/* DÜZELTME BURADA: 'table-striped' silindi, artık satırlar karışmayacak */}
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Tür</th>
              <th>Model</th>
              <th>Zimmet Sahibi</th>
              <th className="text-end">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {envanterListesi.map((esya) => (
              // Hangi satıra tıklarsan o 'table-primary' (Mavi) olur, diğerleri beyaz kalır
              <tr key={esya.id} className={duzenlenenId === esya.id ? "table-primary" : ""}>
                <td><span className="fw-bold">{esya.tur}</span></td>
                <td>{esya.model}</td>
                <td>
                    <span className={`badge bg-${esya.zimmet === 'Depoda' ? 'warning text-dark' : 'primary'}`}>
                        {esya.zimmet}
                    </span>
                </td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>duzenlemeyiBaslat(esya)}>
                      <i className="fas fa-edit"></i>
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => sil(esya.id)}>
                    <i className="fas fa-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EnvanterListesi;