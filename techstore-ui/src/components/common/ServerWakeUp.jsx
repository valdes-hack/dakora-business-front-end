import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

/**
 * Composant invisible qui :
 * 1. Ping le backend dès le démarrage de l'app pour le réveiller (cold start Render)
 * 2. Affiche un banner discret si le serveur met plus de 3s à répondre
 * 3. Disparaît automatiquement quand le serveur répond
 */
const ServerWakeUp = () => {
    const [status, setStatus] = useState('idle'); // idle | waking | ready

    useEffect(() => {
        let timer;
        let cancelled = false;

        const ping = async () => {
            try {
                // Après 3s sans réponse, afficher le banner
                timer = setTimeout(() => {
                    if (!cancelled) setStatus('waking');
                }, 3000);

                const base = API_URL.endsWith('/') ? API_URL : `${API_URL}/`;
                await axios.get(`${base}api/v1/products?page=0&size=1`, {
                    timeout: 90000,
                });

                clearTimeout(timer);
                if (!cancelled) {
                    setStatus('ready');
                    // Masquer le banner après 2s
                    setTimeout(() => { if (!cancelled) setStatus('idle'); }, 2000);
                }
            } catch {
                clearTimeout(timer);
                if (!cancelled) setStatus('idle');
            }
        };

        ping();

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, []);

    if (status === 'idle') return null;

    return (
        <div
            className="fixed top-0 left-0 right-0 z-[9999] flex items-center justify-center gap-3 py-2.5 px-4 text-xs font-bold transition-all"
            style={{
                background: status === 'ready'
                    ? 'linear-gradient(90deg, #10b981, #059669)'
                    : 'linear-gradient(90deg, #6366f1, #4f46e5)',
                color: '#fff',
            }}
        >
            {status === 'waking' ? (
                <>
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Démarrage du serveur en cours… (jusqu'à 60 secondes la première fois)
                </>
            ) : (
                <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Serveur prêt !
                </>
            )}
        </div>
    );
};

export default ServerWakeUp;
