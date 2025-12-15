import React from 'react';

function Footer() {
  return (
    // 'bg-white' ve 'text-muted' sınıflarını kaldırdık.
    // Artık rengi index.css dosyasındaki ayarlar yönetecek.
    <footer className="text-center py-3 mt-auto border-top small">
        <div className="container">
            <p className="mb-0">
                © 2025 <strong>ERP Yönetim Sistemi</strong> DADAŞ | EFE | MUSTİ : 
                <span className="text-primary fw-bold ms-1">Grup Final Ödevi</span>
            </p>
        </div>
    </footer>
  );
}

export default Footer;