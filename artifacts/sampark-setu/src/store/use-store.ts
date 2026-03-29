import { create } from 'zustand';
import { AuditEntry } from '@workspace/api-client-react';

interface AppState {
  selectedComplaintId: string | null;
  setSelectedComplaintId: (id: string | null) => void;
  
  // Local Audit Log for prototype demonstration
  localAuditLog: AuditEntry[];
  addAuditLog: (action: string, complaintId: string, details: string) => void;
  
  // Navigation
  activeTab: 'ingestion' | 'workspace' | 'analytics';
  setActiveTab: (tab: 'ingestion' | 'workspace' | 'analytics') => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedComplaintId: null,
  setSelectedComplaintId: (id) => set({ selectedComplaintId: id }),
  
  localAuditLog: [],
  addAuditLog: (action, complaintId, details) => set((state) => {
    const newEntry: AuditEntry = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      action,
      complaintId,
      actor: 'System Admin',
      hash: '0x' + Math.random().toString(16).substring(2, 10).toUpperCase(),
      details
    };
    return { localAuditLog: [newEntry, ...state.localAuditLog].slice(0, 50) };
  }),
  
  activeTab: 'ingestion',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
