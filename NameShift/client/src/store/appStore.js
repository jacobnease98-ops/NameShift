import { create } from 'zustand'

export const useAppStore = create((set) => ({
  // Extracted from marriage certificate
  certificateData: null,
  setCertificateData: (data) => set({ certificateData: data }),

  // Whether user has paid
  hasPaid: false,
  setHasPaid: (value) => set({ hasPaid: value }),

  // Checklist state
  checklist: [],
  setChecklist: (items) => set({ checklist: items }),
  toggleChecklistItem: (id) =>
    set((state) => ({
      checklist: state.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    })),
}))
