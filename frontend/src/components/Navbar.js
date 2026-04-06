import React from 'react';
import {useNavigate} from 'react-router-dom';
import {logout} from '../services/api';

function Navbar(){
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return(
        <nav className="navbar" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
            <div className="container-fluid">
                <span className="navbar-brand mb-0 h1 text-white">
                    <i className="bi bi-ship me-2"></i>Система мониторинга инцидентов
                </span>
                <button 
                    className="btn btn-outline-light btn-sm"
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-right me-1"></i>Выход
                </button>
            </div>
        </nav>
    );
}

export default Navbar;
