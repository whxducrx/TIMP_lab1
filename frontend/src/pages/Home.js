import React, {useState, useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {getAllIncidents} from '../services/api';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';

function Home(){
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        getIncidents();
    }, []);

    const getIncidents = async () => {
        try{
            setLoading(true);
            setError('');
            const data = await getAllIncidents();
            const sorted = [...data].sort((a, b) => {
                const statusOrder = {'Открыт': 0, 'В работе': 1, 'Закрыт': 2};
                return statusOrder[a.status] - statusOrder[b.status];
            });
            setIncidents(sorted);
        }catch(err){
            const status = err.response?.status;
            let errorMsg = `Ошибка загрузки инцидентов (${status})`;
            if(status === 404){
                errorMsg = `Инциденты не найдены (404)`;
            }
            setError(errorMsg);
            setIncidents([]);
        }finally{
            setLoading(false);
        }
    };

    const getStatusClass = (status) => {
        switch(status){
            case 'Открыт':
                return 'bg-success';
            case 'В работе':
                return 'bg-warning';
            case 'Закрыт':
                return 'bg-danger';
            default:
                return 'bg-secondary';
        }
    };

    const getSeverityColor = (criticality) => {
        switch(criticality){
            case 'Высокая':
                return '#dc3545';
            case 'Средняя':
                return '#ffc107';
            case 'Низкая':
                return '#28a745';
            default:
                return '#6c757d';
        }
    };

    return(
        <div className="min-vh-100 bg-light">
            <div className="container py-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="mb-0">Инциденты</h2>
                    <button 
                        className="btn btn-sm"
                        onClick={() => navigate('/add')}
                        style={{backgroundColor: '#7c3aed', color: 'white', borderColor: '#7c3aed'}}
                    >
                        <i className="bi bi-plus-circle me-1"></i>Добавить инцидент
                    </button>
                </div>

                <ErrorAlert error={error} />

                {loading ? (
                    <Spinner />
                ) : incidents.length === 0 ? (
                    <div className="alert alert-info text-center mt-4">
                        <i className="bi bi-info-circle me-2"></i>
                        Нет инцидентов
                    </div>
                ) : (
                    <div className="row g-3">
                        {incidents.map(incident => (
                            <div key={incident.id} className="col-md-6 col-lg-4">
                                <div 
                                    className="card h-100 shadow-sm cursor-pointer transition"
                                    onClick={() => navigate(`/detail/${incident.id}`)}
                                    style={{cursor: 'pointer', transition: 'transform 0.2s'}}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h5 className="card-title mb-0">{incident.title}</h5>
                                            <span className={`badge ${getStatusClass(incident.status)}`}>
                                                {incident.status}
                                            </span>
                                        </div>
                                        
                                        <div className="mb-3">
                                            <small className="text-muted">
                                                <i className="bi bi-ship me-1"></i>
                                                {incident.ship}
                                            </small>
                                        </div>

                                        <p className="card-text text-muted small mb-3">
                                            <i className="bi bi-exclamation-circle me-1"></i>
                                            {incident.type}
                                        </p>

                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <span className="badge" style={{backgroundColor: getSeverityColor(incident.criticality)}}>
                                                    Критичность: {incident.criticality}
                                                </span>
                                            </div>
                                            <small className="text-muted">
                                                {incident.created_at}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;