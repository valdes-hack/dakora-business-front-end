import React, { useState } from 'react';
import { X, Save, ShieldCheck, KeyRound, Mail, Phone, UserRound } from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

/**
 * Formulaire administrateur d'un compte utilisateur.
 * - Modification des informations et du rôle (CLIENT / ADMIN / SAV_AGENT).
 * - Réinitialisation du mot de passe (endpoint réel /admin/users/{id}/reset-password).
 * Aucune permission factice : les droits sont portés par le rôle.
 */
const UserForm = ({ user, onClose, onSave, theme }) => {
    const isDark = theme === 'dark';

    const [formData, setFormData] = useState({
        id: user?.id,
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phone: user?.phone || '',
        role: (user?.role || 'CLIENT').replace('ROLE_', ''),
        newPassword: '',
    });

    const set = (key, value) => setFormData(p => ({ ...p, [key]: value }));

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            newPassword: formData.newPassword ? formData.newPassword.trim() : '',
        });
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[250] flex items-center justify-center p-4">
            <form onSubmit={handleSubmit} className={`w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${isDark ? 'bg-[#111421] text-white border border-white/10' : 'bg-white text-slate-800'}`}>

                <div className={`p-6 sm:p-8 border-b flex justify-between items-center ${isDark ? 'border-white/5 bg-white/5' : 'border-gray-100 bg-gray-50'}`}>
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 bg-indigo-600 rounded-lg text-white shrink-0"><ShieldCheck size={20} /></div>
                        <div className="min-w-0">
                            <h2 className="text-xl sm:text-2xl font-black italic truncate">Gestion du compte.</h2>
                            <p className="text-[10px] font-bold text-gray-400 truncate">
                                #{user?.id} — {user?.email}
                            </p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose} className="opacity-50 hover:opacity-100 shrink-0"><X size={24} /></button>
                </div>

                <div className="p-6 sm:p-8 overflow-y-auto space-y-8 custom-scrollbar">

                    {/* Identité du compte (lecture seule) */}
                    <div className={`p-4 rounded-2xl border space-y-2 ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Identifiant</p>
                        <p className="flex items-center gap-2 text-xs font-bold"><Mail size={13} className="text-indigo-500" /> {user?.email}</p>
                        {user?.createdAt && (
                            <p className="text-[11px] text-gray-500 font-bold">
                                Compte créé le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                                {user.lastActivityAt
                                    ? ` · dernière activité ${new Date(user.lastActivityAt).toLocaleString('fr-FR')}`
                                    : ' · aucune activité enregistrée'}
                            </p>
                        )}
                    </div>

                    {/* Informations modifiables */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Input label="PRÉNOM" value={formData.firstName} onChange={(e) => set('firstName', e.target.value)} theme={theme} />
                        <Input label="NOM" value={formData.lastName} onChange={(e) => set('lastName', e.target.value)} theme={theme} />
                        <div className="sm:col-span-2">
                            <Input label="TÉLÉPHONE" value={formData.phone} onChange={(e) => set('phone', e.target.value)} theme={theme} />
                        </div>
                    </div>

                    {/* Rôle global */}
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-3 flex items-center gap-2">
                            <UserRound size={13} /> RÔLE GLOBAL
                        </label>
                        <select
                            value={formData.role}
                            onChange={(e) => set('role', e.target.value)}
                            className={`w-full p-4 rounded-2xl font-bold outline-none border ${isDark ? 'bg-black/20 border-white/5' : 'bg-gray-100 border-gray-200'}`}
                        >
                            <option value="CLIENT">CLIENT — accès boutique et espace client</option>
                            <option value="SAV_AGENT">AGENT SAV — commandes, utilisateurs et visiteurs (lecture)</option>
                            <option value="ADMIN">ADMINISTRATEUR — accès complet à l'administration</option>
                        </select>
                        <p className="text-[10px] text-gray-500 font-bold mt-2">
                            Le rôle détermine ce que la personne voit dans l'administration et les accès API autorisés.
                        </p>
                    </div>

                    {/* Réinitialisation du mot de passe */}
                    <div>
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-3 flex items-center gap-2">
                            <KeyRound size={13} /> RÉINITIALISER LE MOT DE PASSE
                        </label>
                        <Input
                            label="Nouveau mot de passe (laisser vide pour ne rien changer)"
                            type="password"
                            value={formData.newPassword}
                            onChange={(e) => set('newPassword', e.target.value)}
                            theme={theme}
                        />
                    </div>
                </div>

                <div className={`p-6 sm:p-8 border-t flex flex-col sm:flex-row justify-center gap-3 ${isDark ? 'border-white/5 bg-white/5' : 'border-gray-100 bg-gray-50'}`}>
                    <button type="button" onClick={onClose}
                        className="px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider opacity-60 hover:opacity-100">
                        Annuler
                    </button>
                    <Button type="submit" className="w-full sm:w-auto px-8 py-3.5 shadow-xl shadow-indigo-500/20">
                        <Save size={18} className="mr-2" /> Enregistrer
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default UserForm;
