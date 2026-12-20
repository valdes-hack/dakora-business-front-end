import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';

/**
 * Bouton WhatsApp flottant global — accessible sur toutes les pages client.
 * Props (toutes optionnelles) :
 *   contextMessage : string — message prérempli contextualisé à la page
 */
const WhatsAppButton = ({ contextMessage }) => {
    const { settings } = useAppContext();
    const [hovered, setHovered] = useState(false);

    // Numéro depuis les paramètres du site, fallback sur le numéro configuré
    const rawPhone = settings?.whatsappNumber || settings?.contactPhone || '+237 686 669 222';
    const cleanPhone = rawPhone.replace(/[^0-9]/g, '');

    const defaultMessage = "Bonjour, je souhaite obtenir de l'aide concernant DAKORA BUSINESS.";
    const message = contextMessage || defaultMessage;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Besoin d'aide ? Contactez-nous sur WhatsApp"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="fixed bottom-24 right-6 z-[90] flex items-center gap-3 transition-all duration-300 select-none md:bottom-6"
            style={{ transform: hovered ? 'scale(1.08)' : 'scale(1)' }}
        >
            {/* Tooltip label — visible desktop au hover */}
            <span
                className={`hidden sm:flex items-center px-3 py-1.5 rounded-xl text-xs font-black text-white shadow-lg transition-all duration-200 whitespace-nowrap ${
                    hovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'
                }`}
                style={{ background: '#25D366' }}
            >
                Besoin d'aide ?
            </span>

            {/* Bouton rond */}
            <div
                className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl"
                style={{ background: '#25D366', boxShadow: '0 4px 24px rgba(37,211,102,0.45)' }}
            >
                {/* Icône WhatsApp SVG officielle */}
                <svg
                    width="30"
                    height="30"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M16 2C8.268 2 2 8.268 2 16c0 2.42.645 4.69 1.77 6.657L2 30l7.52-1.734A13.933 13.933 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2zm0 25.6a11.544 11.544 0 01-5.878-1.6l-.422-.25-4.46 1.028 1.055-4.345-.275-.445A11.561 11.561 0 014.4 16C4.4 9.59 9.59 4.4 16 4.4S27.6 9.59 27.6 16 22.41 27.6 16 27.6z"
                        fill="white"
                    />
                    <path
                        d="M22.003 19.17c-.334-.168-1.973-.972-2.279-1.083-.306-.11-.529-.168-.751.168-.223.334-.862 1.083-1.057 1.305-.195.223-.39.252-.724.084-.334-.168-1.411-.52-2.688-1.66-.993-.886-1.663-1.98-1.858-2.314-.194-.334-.021-.515.147-.681.151-.15.334-.39.5-.585.168-.195.224-.334.335-.558.112-.223.056-.418-.028-.585-.084-.168-.751-1.81-1.03-2.479-.27-.651-.546-.563-.751-.573-.195-.01-.418-.012-.64-.012-.223 0-.585.084-.891.418-.306.335-1.168 1.141-1.168 2.784 0 1.643 1.196 3.23 1.362 3.453.167.223 2.352 3.59 5.701 5.034.797.344 1.419.549 1.903.702.8.254 1.528.218 2.104.132.642-.095 1.973-.807 2.252-1.587.278-.78.278-1.448.195-1.587-.084-.14-.306-.223-.64-.39z"
                        fill="white"
                    />
                </svg>
            </div>
        </a>
    );
};

export default WhatsAppButton;
