import React, { useEffect, useState } from 'react';
import { Navigate, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { regiones, comunas } from '../data/zonas.js';
import { api } from '../services/api.js';
export function Aviso({ message }) { return message ? <p role="alert" className="alert alert-warning">{message}</p> : null; }
export function Campo({ label, name, value, onChange, type = 'text', required = false, maxLength, min, max, step, autoComplete, readOnly = false }) {
    return <label className="form-label d-block mb-3">{label}<input className="form-control" {...{ name, value, onChange, type, required, maxLength, min, max, step, autoComplete, readOnly }}/></label>;
}
export function Zonas({ form, onChange }) { return <div className="row"><label className="col-sm-6 mb-3">Región<select required className="form-select" name="regionId" value={form.regionId} onChange={onChange}><option value="">Seleccione región</option>{regiones.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}</select></label><label className="col-sm-6 mb-3">Comuna<select required className="form-select" name="communeId" value={form.communeId} onChange={onChange}><option value="">Seleccione comuna</option>{comunas.filter(c => c.id_region === Number(form.regionId)).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label></div>; }
export function Protegida({ roles }) { const { user, loading } = useAuth(); if (loading)
    return <p>Verificando sesión...</p>; return user && roles.includes(user.role) ? <Outlet /> : <Navigate to={user ? '/' : '/login'} replace/>; }
export function useDatos(path) {
    const [data, setData] = useState([]), [error, setError] = useState(''), [loading, setLoading] = useState(true);
    async function cargar() { setLoading(true); setError(''); try {
        setData(await api(path));
    }
    catch (e) {
        setError(e.message);
    }
    finally {
        setLoading(false);
    } }
    useEffect(() => { cargar(); }, [path]);
    return { data, error, loading, cargar };
}
export function Boton({ label, onClick, disabled = false }) {
    return <button type="button" className="btn btn-primary" onClick={onClick} disabled={disabled}>{label}</button>;
}
