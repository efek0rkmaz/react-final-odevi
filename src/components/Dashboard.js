import React from 'react';
import { Bar, Pie } from 'react-chartjs-2'; // Pie (Pasta) grafiğini ekledik
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

// ArcElement'i kaydetmemiz lazım (Pasta grafik için şart)
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

function Dashboard({ veri, sayfaDegistir, loglar, finans }) { // finans prop'u eklendi
  
  // 1. Sütun Grafik Verisi (Mevcut)
  const grafikVerisi = {
    labels: ['Personel', 'Araçlar', 'Envanter'],
    datasets: [{
        label: 'Kayıt Sayısı',
        data: [veri.personel.length, veri.araclar.length, veri.envanter.length],
        backgroundColor: ['#0d6efd', '#ffc107', '#198754'],
        borderRadius: 8,
    }],
  };

  // 2. Pasta Grafik Verisi (YENİ - Finans)
  const toplamGelir = finans.filter(f => f.tur === 'Gelir').reduce((acc, curr) => acc + curr.tutar, 0);
  const toplamGider = finans.filter(f => f.tur === 'Gider').reduce((acc, curr) => acc + curr.tutar, 0);

  const pastaVerisi = {
    labels: ['Gelir', 'Gider'],
    datasets: [{
        data: [toplamGelir, toplamGider],
        backgroundColor: ['#2ecc71', '#e74c3c'], // Yeşil ve Kırmızı
        hoverOffset: 4
    }]
  };

  const grafikAyarlari = { responsive: true, plugins: { legend: { position: 'top' } } };

  return (
    <div>
        {/* ÜST KARTLAR */}
        <div className="row g-4 mb-4">
            <div className="col-md-3">
                <div className="card p-3 bg-primary text-white hover-card cursor-pointer h-100" onClick={() => sayfaDegistir('personel')}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div><h3>{veri.personel.length}</h3><p className="mb-0 opacity-75">Personel</p></div>
                        <i className="fas fa-users fa-2x opacity-25"></i>
                    </div>
                </div>
            </div>
            <div className="col-md-3">
                <div className="card p-3 bg-warning text-dark hover-card cursor-pointer h-100" onClick={() => sayfaDegistir('araclar')}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div><h3>{veri.araclar.length}</h3><p className="mb-0 opacity-75">Araçlar</p></div>
                        <i className="fas fa-car fa-2x opacity-25"></i>
                    </div>
                </div>
            </div>
            <div className="col-md-3">
                <div className="card p-3 bg-success text-white hover-card cursor-pointer h-100" onClick={() => sayfaDegistir('envanter')}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div><h3>{veri.envanter.length}</h3><p className="mb-0 opacity-75">Envanter</p></div>
                        <i className="fas fa-boxes fa-2x opacity-25"></i>
                    </div>
                </div>
            </div>
            {/* FİNANS KARTI (YENİ) */}
            <div className="col-md-3">
                <div className="card p-3 bg-dark text-white hover-card cursor-pointer h-100" onClick={() => sayfaDegistir('finans')}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div><h3>₺ {(toplamGelir - toplamGider).toLocaleString()}</h3><p className="mb-0 opacity-75">Kasa</p></div>
                        <i className="fas fa-wallet fa-2x opacity-25"></i>
                    </div>
                </div>
            </div>
        </div>

        {/* GRAFİKLER BÖLÜMÜ */}
        <div className="row g-4">
            {/* DOLULUK ORANI */}
            <div className="col-md-5">
                <div className="card p-4 shadow-sm h-100">
                    <h6 className="fw-bold mb-3 text-secondary">Sistem Doluluk Oranı</h6>
                    <Bar options={grafikAyarlari} data={grafikVerisi} />
                </div>
            </div>

            {/* PASTA GRAFİK (YENİ) */}
            <div className="col-md-3">
                <div className="card p-4 shadow-sm h-100">
                    <h6 className="fw-bold mb-3 text-secondary">Gelir / Gider Durumu</h6>
                    <div className="d-flex justify-content-center">
                        <div style={{width: '200px'}}>
                            {toplamGelir === 0 && toplamGider === 0 ? (
                                <p className="text-center text-muted small mt-5">Veri yok</p>
                            ) : (
                                <Pie data={pastaVerisi} />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SON HAREKETLER */}
            <div className="col-md-4">
                <div className="card h-100 shadow-sm">
                    <div className="card-header bg-white py-3">
                        <h6 className="m-0 fw-bold"><i className="fas fa-history me-2 text-primary"></i>Son Hareketler</h6>
                    </div>
                    <ul className="list-group list-group-flush" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        {loglar.length === 0 ? (
                            <li className="list-group-item text-center text-muted py-4">Henüz işlem yapılmadı.</li>
                        ) : (
                            loglar.map((log) => (
                                <li className="list-group-item d-flex justify-content-between align-items-start" key={log.id}>
                                    <div className="ms-2 me-auto">
                                        <div className="small">
                                            {log.tur === 'primary' && <i className="fas fa-plus-circle text-primary me-2"></i>}
                                            {log.tur === 'danger' && <i className="fas fa-trash-alt text-danger me-2"></i>}
                                            {log.tur === 'warning' && <i className="fas fa-edit text-warning me-2"></i>}
                                            {log.tur === 'success' && <i className="fas fa-check text-success me-2"></i>}
                                            {log.mesaj}
                                        </div>
                                    </div>
                                    <span className="badge bg-light text-secondary rounded-pill">{log.zaman}</span>
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            </div>
        </div>
    </div>
  );
}

export default Dashboard;