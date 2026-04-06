import React, {useState, useEffect} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {addIncident, putIncident, getIncidentById} from '../services/api';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';

function Form(){
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        ship: '',
        type: '',
        placement: '',
        description: '',
        criticality: 'Средняя',
        status: 'Открыт'
    });
    const [loading, setLoading] = useState(!!editId);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [validation, setValidation] = useState({});

    useEffect(() => {
        if(editId){
            fetchIncident();
        }
    }, [editId]);

    const fetchIncident = async () => {
        try{
            setLoading(true);
            setError('');
            const data = await getIncidentById(parseInt(editId));
            setFormData({
                title: data.title,
                ship: data.ship,
                type: data.type,
                placement: data.placement,
                description: data.description,
                criticality: data.criticality,
                status: data.status
            });
        }catch(err){
            setError('Ошибка при загрузке данных инцидента');
        }finally{
            setLoading(false);
        }
    };

    const validateForm = () => {
        const errors = {};

        if(!formData.title.trim()){
            errors.title = 'Название обязательно';
        }
        if(!formData.ship.trim()){
            errors.ship = 'Судно обязательно';
        }
        if(!formData.type.trim()){
            errors.type = 'Тип инцидента обязателен';
        }
        if(!formData.placement.trim()){
            errors.placement = 'Место обязательно';
        }

        setValidation(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if(validation[name]){
            setValidation(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if(!validateForm()){
            return;
        }

        try{
            setSubmitting(true);
            setError('');

            if(editId){
                await putIncident(parseInt(editId), formData);
            }else{
                await addIncident(formData);
            }
            
            navigate('/');
        }catch(err){
            const status = err.response?.status;
            let errorMsg = `Ошибка при сохранении данных (${status})`;
            if(status === 400){
                errorMsg = `Некорректные данные (400)`;
            }else if(status === 404){
                errorMsg = `Инцидент не найден (404)`;
            }else if(status === 500){
                errorMsg = `Ошибка сервера (500)`;
            }
            setError(errorMsg);
            setSubmitting(false);
        }
    };

    if(loading){
        return <Spinner />;
    }

    return(
        <div className="min-vh-100 bg-light">
            <div className="container py-4">
                <ErrorAlert error={error} />
                <div className="row">
                    <div className="col-md-8 mx-auto">
                        <div className="card shadow-sm">
                            <div className="card-header" style={{backgroundColor: '#7c3aed', color: 'white'}}>
                                <h5 className="mb-0">
                                    {editId ? 'Редактирование инцидента' : 'Новый инцидент'}
                                </h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="title" className="form-label">
                                            Название инцидента <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-control ${validation.title ? 'is-invalid' : ''}`}
                                            id="title"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            maxLength={100}
                                            placeholder="Введите название"
                                        />
                                        {validationErrors.title && (
                                            <div className="invalid-feedback d-block">
                                                {validationErrors.title}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="ship" className="form-label">
                                            Судно <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-control ${validation.ship ? 'is-invalid' : ''}`}
                                            id="ship"
                                            name="ship"
                                            value={formData.ship}
                                            onChange={handleChange}
                                            maxLength={50}
                                            placeholder="Название судна"
                                        />
                                        {validation.ship && (
                                            <div className="invalid-feedback d-block">
                                                {validation.ship}
                                            </div>
                                        )}
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="type" className="form-label">
                                                Тип инцидента <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${validation.type ? 'is-invalid' : ''}`}
                                                id="type"
                                                name="type"
                                                value={formData.type}
                                                onChange={handleChange}
                                                maxLength={50}
                                                placeholder="Тип инцидента"
                                            />
                                            {validation.type && (
                                                <div className="invalid-feedback d-block">
                                                    {validation.type}
                                                </div>
                                            )}
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label htmlFor="placement" className="form-label">
                                                Место <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control ${validation.placement ? 'is-invalid' : ''}`}
                                                id="placement"
                                                name="placement"
                                                value={formData.placement}
                                                onChange={handleChange}
                                                maxLength={100}
                                                placeholder="Место инцидента"
                                            />
                                            {validation.placement && (
                                                <div className="invalid-feedback d-block">
                                                    {validation.placement}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="criticality" className="form-label">
                                            Критичность
                                        </label>
                                        <select
                                            className="form-select"
                                            id="criticality"
                                            name="criticality"
                                            value={formData.criticality}
                                            onChange={handleChange}
                                        >
                                            <option value="Высокая">Высокая</option>
                                            <option value="Средняя">Средняя</option>
                                            <option value="Низкая">Низкая</option>
                                        </select>
                                    </div>

                                    {editId && (
                                        <div className="mb-3">
                                            <label htmlFor="status" className="form-label">
                                                Статус
                                            </label>
                                            <select
                                                className="form-select"
                                                id="status"
                                                name="status"
                                                value={formData.status}
                                                onChange={handleChange}
                                            >
                                                <option value="Открыт">Открыт</option>
                                                <option value="В работе">В работе</option>
                                                <option value="Закрыт">Закрыт</option>
                                            </select>
                                        </div>
                                    )}

                                    <div className="mb-4">
                                        <label htmlFor="description" className="form-label">
                                            Описание
                                        </label>
                                        <textarea
                                            className="form-control"
                                            id="description"
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            rows={6}
                                            maxLength={500}
                                            placeholder="Подробное описание инцидента"
                                        ></textarea>
                                        <small className="text-muted">
                                            {formData.description.length}/500
                                        </small>
                                    </div>

                                    <div className="d-flex gap-2">
                                        <button
                                            type="submit"
                                            className="btn btn-sm"
                                            disabled={submitting}
                                            style={{backgroundColor: '#7c3aed', color: 'white', borderColor: '#7c3aed'}}
                                        >
                                            {submitting ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Сохранение...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-check-circle me-1"></i>
                                                    {editId ? 'Обновить' : 'Добавить'}
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-secondary"
                                            onClick={() => navigate('/')}
                                            disabled={submitting}
                                        >
                                            <i className="bi bi-x-circle me-1"></i>Отмена
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Form;