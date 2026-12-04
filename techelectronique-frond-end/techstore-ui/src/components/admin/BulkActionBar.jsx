import React from 'react';
import { X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Composant universel de barre d'actions groupées pour l'admin.
 * 
 * Apparaît automatiquement dès qu'au moins un élément est sélectionné.
 * S'adapte au contexte (produits, commandes, utilisateurs, etc.) via les props actions.
 * 
 * @param {number} selectedCount - Nombre d'éléments sélectionnés
 * @param {function} onClearSelection - Callback pour annuler la sélection
 * @param {array} actions - Liste des actions disponibles [{label, icon, onClick, variant}]
 * @param {string} entityName - Nom de l'entité pour l'affichage (ex: "produit(s)", "commande(s)")
 */
const BulkActionBar = ({ 
    selectedCount, 
    onClearSelection, 
    actions = [], 
    entityName = "élément(s)" 
}) => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    if (selectedCount === 0) return null;

    return (
        <div 
            className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/30 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-300 shadow-2xl"
            role="toolbar"
            aria-label="Actions groupées"
        >
            {/* Section gauche : Compteur */}
            <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-lg shadow-indigo-600/40">
                    {selectedCount}
                </span>
                <div>
                    <span className={`text-xs font-black uppercase tracking-wider block ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        {selectedCount} {entityName} sélectionné{selectedCount > 1 ? 's' : ''}
                    </span>
                    <span className="text-[10px] text-gray-500">Actions groupées applicables à toute la sélection</span>
                </div>
            </div>

            {/* Section droite : Actions */}
            <div className="flex flex-wrap items-center gap-2">
                {actions.map((action, index) => {
                    const variantStyles = {
                        success: 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30',
                        warning: 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border-amber-500/30',
                        danger: 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border-rose-500/30',
                        neutral: 'bg-slate-500/20 text-slate-300 hover:bg-slate-500/30 border-slate-500/30',
                        primary: 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border-indigo-500/30'
                    };

                    const variant = action.variant || 'neutral';

                    return (
                        <button
                            key={index}
                            type="button"
                            onClick={action.onClick}
                            disabled={action.disabled}
                            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border active:scale-95 flex items-center gap-1.5 ${variantStyles[variant]} ${action.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                            title={action.title || action.label}
                        >
                            {action.icon && <span className="shrink-0">{action.icon}</span>}
                            <span>{action.label}</span>
                            {action.badge && (
                                <span className="ml-1 px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-black">
                                    {action.badge}
                                </span>
                            )}
                        </button>
                    );
                })}

                {/* Bouton Annuler */}
                <button
                    type="button"
                    onClick={onClearSelection}
                    className="px-3 py-2 rounded-xl text-xs font-black text-gray-400 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
                    title="Tout désélectionner"
                >
                    <X size={14} />
                    <span>Annuler</span>
                </button>
            </div>
        </div>
    );
};

export default BulkActionBar;
