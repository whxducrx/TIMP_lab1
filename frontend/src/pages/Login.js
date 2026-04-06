import React, {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {login} from '../services/api';

function Login(){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try{
            await login(username, password);
            navigate('/');
        }catch(e){
            console.error(e);
            setError('неверный логин или пароль');
        }
    };

    return(
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
            <div className="card shadow" style={{maxWidth: '400px', width: '100%'}}>
                <div className="card-body p-5">
                    <div className="text-center mb-4">
                        <i className="bi bi-shield-lock-fill text-primary" style={{fontSize: '3rem'}}></i>
                        <h3 className="mt-3">Вход в систему</h3>
                    </div>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label htmlFor="username" className="form-label">
                                Логин
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                maxLength={50}
                                required
                                autoFocus
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="password" className="form-label">
                                Пароль
                            </label>
                            <input
                                type="password"
                                className="form-control"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                maxLength={50}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary w-100"
                        >
                           Войти
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Login;