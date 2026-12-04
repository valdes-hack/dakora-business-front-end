import { useEffect, useRef } from 'react';
import baseApi from '../api/axiosConfig';

/**
 * Hook pour tracker les visiteurs anonymes
 * - Génère un sessionId unique stocké dans localStorage
 * - Envoie un heartbeat toutes les 2 minutes pour maintenir la session active
 * - Suit la durée de session du visiteur
 */
const useVisitorTracking = () => {
    const intervalRef = useRef(null);
    const sessionIdRef = useRef(null);

    // Générer ou récupérer sessionId
    const getOrCreateSessionId = () => {
        let sessionId = localStorage.getItem('visitor_session_id');
        
        if (!sessionId) {
            // Générer UUID simple
            sessionId = 'vs_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('visitor_session_id', sessionId);
        }
        
        return sessionId;
    };

    // Envoyer heartbeat au backend
    const sendHeartbeat = async (sessionId) => {
        try {
            await baseApi.post('/visitor/track', {
                sessionId,
                currentUrl: window.location.pathname,
                referrer: document.referrer || 'direct'
            });
        } catch (error) {
            console.warn('Visitor tracking heartbeat failed:', error);
        }
    };

    useEffect(() => {
        // Initialiser le sessionId
        sessionIdRef.current = getOrCreateSessionId();
        
        // Premier heartbeat immédiat
        sendHeartbeat(sessionIdRef.current);
        
        // Heartbeat toutes les 2 minutes (120000ms)
        intervalRef.current = setInterval(() => {
            sendHeartbeat(sessionIdRef.current);
        }, 120000); // 2 minutes
        
        // Cleanup à la fin
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);
};

export default useVisitorTracking;
