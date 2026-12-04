import React, { createContext, useContext, useState, useEffect } from 'react';
import baseApi from '../api/axiosConfig';
import { getFastCache, setFastCache } from '../utils/fastCache';

const AppContext = createContext();

const sanitizeSettings = (data) => {
    if (!data || typeof data !== 'object') return data;
    const rawName = (data.siteName || '').toUpperCase();
    const cleanName =
        !data.siteName ||
        rawName.includes('PEOC') ||
        rawName.includes('DOKORA') ||
        rawName.includes('ELECTRONIQUE') ||
        rawName.includes('TECHSTORE')
            ? 'DAKORA BUSINESS'
            : data.siteName;

    return {
        ...data,
        siteName: cleanName,
        siteSubtitle: 'Outils & Machines Agricoles',
    };
};

export const AppProvider = ({ children }) => {
    const defaultSettings = {
        siteName: 'DAKORA BUSINESS',
        siteSubtitle: 'Outils & Machines Agricoles',
        contactEmail: 'contact@dakorabusiness.com',
        contactPhone: '+237 686 669 222',
        contactAddress: 'Cameroun',
        logoUrl: '/logo.png',
        heroImageUrl: '',
        heroImagesUrls: [],
        heroVideoUrl: '',
        heroBadgeText: 'Équipements Agricoles Pro',
        heroTitle: 'Outils & Machines Agricoles',
        heroSubtitle: 'Moteurs, débroussailleuses, motopompes, motoculteurs et machines agricoles de haute performance.',
        heroCtaText: 'Découvrir',
        heroCtaUrl: '/catalog',
        heroAnimationType: 'typewriter',
        heroShowLogo: true,
        heroShowAnimatedBrand: true,
        promoBannerUrl: '',
        promoBannerVideoUrl: '',
        defaultCollectionBannerUrl: '',
        collectionBannerVideoUrl: '',
        collectionsBannerImage: '',
        collectionsBannerTitle: 'Découvrez nos collections exceptionnelles',
        collectionsBannerDesc: 'Moteurs, débroussailleuses, motopompes, motoculteurs et machines agricoles livrés partout au Cameroun.',
        collectionsBannerEnabled: true,
    };

    const [settings, setSettings] = useState(() =>
        sanitizeSettings(getFastCache('app_settings', defaultSettings))
    );

    const loadSettings = async () => {
        try {
            const res = await baseApi.get('settings');
            if (res.data && res.data.data) {
                const clean = sanitizeSettings({ ...defaultSettings, ...res.data.data });
                setSettings(clean);
                setFastCache('app_settings', clean, 86400 * 7);
            }
        } catch (e) {
            console.warn('Failed to load fresh app settings, keeping cache', e);
        }
    };

    useEffect(() => {
        loadSettings();
    }, []);

    return (
        <AppContext.Provider value={{ settings, reloadSettings: loadSettings }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    return useContext(AppContext);
};
