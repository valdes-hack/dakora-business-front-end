import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminLayout from './AdminLayout';

/**
 * AdminLayoutWrapper : Layout persistant pour toutes les pages admin.
 * 
 * Ce composant wrap toutes les routes admin et assure que le header et la sidebar
 * restent montés pendant la navigation entre les pages.
 * 
 * L'<Outlet /> injecte le contenu de la page courante (Dashboard, Products, Orders, etc.)
 * sans démonter le layout parent.
 */
const AdminLayoutWrapper = () => {
    return (
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    );
};

export default AdminLayoutWrapper;
