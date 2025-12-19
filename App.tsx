
import React, { useState, useEffect, useCallback } from 'react';
import { Consultation, CommissionMember, AppState } from './types';
import { ConsultationTable, ContextMenu } from './components/ConsultationTable';
import { ConsultationModal } from './components/modals/ConsultationModal';
import { AvisModal } from './components/modals/AvisModal';
import { InvitationsModal } from './components/modals/InvitationsModal';
import { PvOuvertureModal } from './components/modals/PvOuvertureModal';
import { LettresModal } from './components/modals/LettresModal';
import { TemplatesModal } from './components/modals/TemplatesModal';
import { Button } from './components/ui/Button';
import { exportToExcel } from './services/utils';
import { Plus, Download, FileCog, CheckCircle, Info, Trash2, X, AlertCircle, Briefcase, Zap } from 'lucide-react';

const STORAGE_KEY = 'marches_publics_final_v3';

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error' | 'warning';
}

const App: React.FC = () => {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [members, setMembers] = useState<CommissionMember[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const [isConsultModalOpen, setConsultModalOpen] = useState(false);
  const [isTemplatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState<Consultation | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; consultation: Consultation } | null>(null);

  const notify = useCallback((message: string, type: 'success' | 'info' | 'error' | 'warning' = 'success') => {
    const id = crypto.randomUUID();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data: AppState = JSON.parse(saved);
      setConsultations(data.consultations || []);
      setMembers(data.commissionMembers || []);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ consultations, commissionMembers: members }));
  }, [consultations, members]);

  const handleContextMenu = (e: React.MouseEvent, consultation: Consultation) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, consultation });
  };

  const handleSaveConsultation = (c: Consultation) => {
    if (consultations.some(item => item.id === c.id)) {
      setConsultations(prev => prev.map(item => item.id === c.id ? c : item));
      notify(`Dossier ${c.number} mis à jour`);
    } else {
      setConsultations(prev => [c, ...prev]);
      notify(`Dossier ${c.number} enregistré avec succès`);
    }
  };

  const handleMenuAction = (actionId: string) => {
    if (!contextMenu) return;
    const c = contextMenu.consultation;
    setSelectedConsultation(c);

    switch (actionId) {
      case 'avis': setActiveModal('AVIS'); break;
      case 'invitations': setActiveModal('INVITE'); break;
      case 'pv_ouverture': setActiveModal('PV_OUV'); break;
      case 'lettres': setActiveModal('LETTRES'); break;
      case 'delete': 
        if(confirm("Supprimer définitivement ce dossier ?")) {
          setConsultations(prev => prev.filter(x => x.id !== c.id));
          notify("Dossier supprimé", 'warning');
        }
        break;
      default: notify(`Module "${actionId}" : Modèle Word requis`, 'info');
    }
    setContextMenu(null);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans selection:bg-indigo-100">
      <header className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
             <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
               <Zap size={20} className="text-indigo-600 fill-indigo-600" />
               GESTION DES MARCHÉS
             </h1>
             <p className="font-chic text-[9px] text-indigo-500 font-bold mt-1.5 ml-1">By Arezki TAIB</p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setTemplatesModalOpen(true)} className="p-3 text-slate-400 hover:text-indigo-600 transition-all hover:bg-slate-50 rounded-2xl" title="Configuration Modèles">
              <FileCog size={20} />
            </button>
            <Button variant="secondary" className="rounded-full px-6 text-[10px] font-chic font-bold border-slate-200 hover:bg-slate-50" onClick={() => exportToExcel(consultations, "Registre_Marches_Pro")}>
              <Download size={14} className="mr-2" /> Excel
            </Button>
            <Button className="rounded-full px-10 text-[10px] font-chic font-bold bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95" onClick={() => { setEditingConsultation(null); setConsultModalOpen(true); }}>
              <Plus size={14} className="mr-2" /> Nouveau Dossier
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-16">
        <div className="bg-white rounded-[2.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
           <div className="px-12 py-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
              <div>
                <h2 className="text-[10px] font-chic font-bold text-slate-400 mb-1">Système de Suivi</h2>
                <p className="text-3xl font-bold text-slate-900 tracking-tight">Registre des Procédures</p>
              </div>
              <div className="flex gap-2">
                 <span className="text-[10px] font-chic font-bold bg-white text-indigo-600 px-5 py-2.5 rounded-2xl shadow-sm border border-slate-100">
                   {consultations.length} Dossiers
                 </span>
              </div>
           </div>
           
           <div className="p-2">
             <ConsultationTable 
               consultations={consultations} 
               onEdit={(c) => { setEditingConsultation(c); setConsultModalOpen(true); }} 
               onDelete={(id) => setConsultations(prev => prev.filter(c => c.id !== id))}
               onContextMenu={handleContextMenu} 
             />
           </div>
        </div>
      </main>

      {/* Toast Notifications */}
      <div className="fixed bottom-10 right-10 z-[2000] flex flex-col gap-4 pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className="pointer-events-auto flex items-center gap-4 px-6 py-4 rounded-[2rem] shadow-2xl border border-slate-50 bg-white/95 backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-500">
             <div className={`w-2 h-2 rounded-full ${n.type === 'success' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
             <p className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">{n.message}</p>
             <button onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))} className="text-slate-300 ml-4 hover:text-slate-600 transition-colors"><X size={14} /></button>
          </div>
        ))}
      </div>

      <ConsultationModal isOpen={isConsultModalOpen} onClose={() => setConsultModalOpen(false)} onSave={handleSaveConsultation} initialData={editingConsultation} />
      <TemplatesModal isOpen={isTemplatesModalOpen} onClose={() => setTemplatesModalOpen(false)} />

      {activeModal === 'AVIS' && selectedConsultation && (
        <AvisModal isOpen={true} onClose={() => setActiveModal(null)} consultation={selectedConsultation} notify={notify} />
      )}
      {activeModal === 'INVITE' && selectedConsultation && (
        <InvitationsModal isOpen={true} onClose={() => setActiveModal(null)} consultation={selectedConsultation} members={members} onUpdateMembers={setMembers} notify={notify} />
      )}
      {activeModal === 'PV_OUV' && selectedConsultation && (
        <PvOuvertureModal isOpen={true} onClose={() => setActiveModal(null)} consultation={selectedConsultation} commissionMembers={members} onUpdateConsultation={(u) => setConsultations(prev => prev.map(c => c.id === u.id ? u : c))} notify={notify} />
      )}
      {activeModal === 'LETTRES' && selectedConsultation && (
        <LettresModal isOpen={true} onClose={() => setActiveModal(null)} consultation={selectedConsultation} notify={notify} />
      )}

      {contextMenu && (
        <ContextMenu 
          x={contextMenu.x} 
          y={contextMenu.y} 
          onClose={() => setContextMenu(null)} 
          onAction={handleMenuAction} 
        />
      )}

      <footer className="py-24 text-center">
         <div className="w-12 h-1 bg-indigo-600 rounded-full mx-auto mb-8 opacity-20"></div>
         <p className="font-chic text-[10px] text-slate-400 font-bold">Solutions de Gestion Marchés Publics</p>
         <p className="text-lg font-bold text-slate-900 mt-2 uppercase tracking-[0.2em]">Arezki TAIB</p>
      </footer>
    </div>
  );
};

export default App;
