import React from 'react';
import {BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import Detail from './pages/Detail';
import Form from './pages/Form';
import Navbar from './components/Navbar';
import {isAuth} from './services/api';

function ProtectedRoute({children}){
  if(isAuth()){
    return children;
  }else{
    return <Navigate to="/login" />
  }
}

function App() {
  return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" 
            element={
              <ProtectedRoute>
                <Navbar />
                <Home />
              </ProtectedRoute>
            } 
          />
          <Route path="/detail/:id" 
            element={
              <ProtectedRoute>
                <Navbar />
                <Detail />
              </ProtectedRoute>
            } 
          />
          <Route path="/add" 
            element={
              <ProtectedRoute>
                <Navbar />
                <Form />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>
  );
}

export default App;
