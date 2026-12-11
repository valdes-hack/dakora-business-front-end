import React from 'react';
import { getFullImageUrl } from '../../utils/imageUtils';

/**
 * Affiche proprement une icône qu'elle soit une classe Boxicon ('bx ...'),
 * une URL/chemin d'image ('http...', '/uploads/...'), ou un emoji.
 */
const SmartIcon = ({
    icon,
    fallback = '🌾',
    alt = '',
    imgClassName = 'w-7 h-7 object-contain',
    bxClassName = 'text-2xl text-indigo-500',
    emojiClassName = 'text-2xl select-none',
}) => {
    if (!icon || typeof icon !== 'string') {
        return <span className={emojiClassName}>{fallback}</span>;
    }

    const trimmed = icon.trim();

    if (trimmed.startsWith('bx')) {
        return <i className={`${trimmed} ${bxClassName}`} aria-hidden="true" />;
    }

    if (trimmed.startsWith('http') || trimmed.startsWith('/') || trimmed.startsWith('data:')) {
        return (
            <img
                src={getFullImageUrl(trimmed)}
                alt={alt}
                className={imgClassName}
                onError={(e) => {
                    e.currentTarget.style.display = 'none';
                }}
            />
        );
    }

    return <span className={emojiClassName}>{trimmed}</span>;
};

export default SmartIcon;
