import React from 'react';

function ErrorAlert({error}){
    if(!error){
        return null;
    }

    return(
        <div className="alert alert-danger" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            <strong>Ошибка:</strong> {error}
        </div>
    );
}

export default ErrorAlert;
