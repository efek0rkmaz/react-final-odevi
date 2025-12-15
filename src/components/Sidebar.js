import React from 'react';

function Sidebar({ aktifSayfa, sayfaDegistir }) {
  return (
    <div className="border-end bg-dark" id="sidebar-wrapper">
      <div className="sidebar-heading border-bottom bg-dark text-white p-3">
        <i className="fas fa-building me-2"></i><strong>ERP SİSTEMİ</strong>
      </div>
      <div className="list-group list-group-flush p-2">
        <button 
            className={`list-group-item list-group-item-action p-3 cursor-pointer ${aktifSayfa === 'dashboard' ? 'active' : ''}`}
            onClick={() => sayfaDegistir('dashboard')}>
            <i className="fas fa-home me-2"></i>Ana Ekran
        </button>
        
        <button 
            className={`list-group-item list-group-item-action p-3 cursor-pointer ${aktifSayfa === 'personel' ? 'active' : ''}`}
            onClick={() => sayfaDegistir('personel')}>
            <i className="fas fa-users me-2"></i>Personel
        </button>

        <button 
            className={`list-group-item list-group-item-action p-3 cursor-pointer ${aktifSayfa === 'araclar' ? 'active' : ''}`}
            onClick={() => sayfaDegistir('araclar')}>
            <i className="fas fa-car me-2"></i>Araçlar
        </button>

        <button 
            className={`list-group-item list-group-item-action p-3 cursor-pointer ${aktifSayfa === 'envanter' ? 'active' : ''}`}
            onClick={() => sayfaDegistir('envanter')}>
            <i className="fas fa-laptop me-2"></i>Envanter
        </button>
      </div>
    </div>
  );
}

export default Sidebar;