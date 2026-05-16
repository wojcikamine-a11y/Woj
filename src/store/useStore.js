import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const TODAY = new Date().toDateString()

const useStore = create(
  persist(
    (set, get) => ({
      // ── Customers / Map pins ──────────────────────────────────────────
      customers: [],

      addCustomer: (customer) => {
        const id = Date.now().toString()
        set((s) => ({
          customers: [
            ...s.customers,
            {
              id,
              name: '',
              address: '',
              phone: '',
              email: '',
              status: 'not_home',
              notes: '',
              services: [],
              documents: [],
              createdAt: new Date().toISOString(),
              ...customer,
            },
          ],
          doorsKnockedToday: s.lastResetDate === TODAY
            ? s.doorsKnockedToday + 1
            : 1,
          lastResetDate: TODAY,
        }))
        return id
      },

      updateCustomer: (id, updates) =>
        set((s) => ({
          customers: s.customers.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
          ),
        })),

      deleteCustomer: (id) =>
        set((s) => ({ customers: s.customers.filter((c) => c.id !== id) })),

      // ── Services catalog ──────────────────────────────────────────────
      services: [
        { id: 's1', name: 'Solar Panel Installation', price: 15000, unit: 'system', description: 'Full residential grid-tied solar installation with inverter and monitoring.' },
        { id: 's2', name: 'Roof Replacement', price: 8500, unit: 'job', description: 'Complete tear-off and reroof with 30-year architectural shingles.' },
        { id: 's3', name: 'HVAC System', price: 6200, unit: 'system', description: 'New 3-ton heat pump system with installation and 1-year labor warranty.' },
        { id: 's4', name: 'Window Replacement', price: 400, unit: 'window', description: 'Double-pane energy-efficient windows with Low-E coating.' },
        { id: 's5', name: 'Insulation Upgrade', price: 2800, unit: 'job', description: 'Attic and wall insulation blown-in upgrade to R-38.' },
      ],

      addService: (svc) =>
        set((s) => ({
          services: [...s.services, { id: Date.now().toString(), ...svc }],
        })),

      updateService: (id, updates) =>
        set((s) => ({
          services: s.services.map((sv) => (sv.id === id ? { ...sv, ...updates } : sv)),
        })),

      deleteService: (id) =>
        set((s) => ({ services: s.services.filter((sv) => sv.id !== id) })),

      // ── Documents ─────────────────────────────────────────────────────
      documents: [],

      addDocument: (doc) =>
        set((s) => ({
          documents: [
            ...s.documents,
            { id: Date.now().toString(), createdAt: new Date().toISOString(), ...doc },
          ],
        })),

      deleteDocument: (id) =>
        set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })),

      // ── Door counter ──────────────────────────────────────────────────
      doorsKnockedToday: 0,
      lastResetDate: TODAY,

      incrementDoors: () =>
        set((s) => {
          const isToday = s.lastResetDate === TODAY
          return {
            doorsKnockedToday: isToday ? s.doorsKnockedToday + 1 : 1,
            lastResetDate: TODAY,
          }
        }),

      decrementDoors: () =>
        set((s) => ({ doorsKnockedToday: Math.max(0, s.doorsKnockedToday - 1) })),

      resetDoors: () => set({ doorsKnockedToday: 0, lastResetDate: TODAY }),

      // ── Company info ──────────────────────────────────────────────────
      companyInfo: {
        name: 'My Sales Company',
        address: '',
        phone: '',
        email: '',
        website: '',
        licenseNumber: '',
        tagline: 'Quality service you can trust.',
      },

      updateCompanyInfo: (info) =>
        set((s) => ({ companyInfo: { ...s.companyInfo, ...info } })),

      // ── UI state (not persisted) ──────────────────────────────────────
      activeView: 'map',
      setActiveView: (v) => set({ activeView: v }),

      selectedCustomerId: null,
      setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),

      // ── Computed helpers ──────────────────────────────────────────────
      getStats: () => {
        const { customers, doorsKnockedToday } = get()
        const quoted = customers.filter((c) =>
          ['quoted', 'closed'].includes(c.status)
        ).length
        const closed = customers.filter((c) => c.status === 'closed').length
        const closeRate = quoted > 0 ? ((closed / quoted) * 100).toFixed(1) : '0.0'
        return {
          doorsKnocked: doorsKnockedToday,
          totalContacts: customers.length,
          notHome: customers.filter((c) => c.status === 'not_home').length,
          notInterested: customers.filter((c) => c.status === 'not_interested').length,
          followUp: customers.filter((c) => c.status === 'follow_up').length,
          quoted,
          closed,
          closeRate,
        }
      },
    }),
    {
      name: 'knockcrm-v1',
      partialize: (s) => ({
        customers: s.customers,
        services: s.services,
        documents: s.documents,
        doorsKnockedToday: s.doorsKnockedToday,
        lastResetDate: s.lastResetDate,
        companyInfo: s.companyInfo,
      }),
    }
  )
)

export default useStore
