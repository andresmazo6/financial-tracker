import type { ConfigGeneral, Ingreso, Porcentaje, DistribucionMensual, EntityID } from '../types/models';

/**
 * Local Storage Adapter
 * keys: 't_ConfigGeneral', 't_Ingresos', etc.
 */

const STORAGE_KEYS = {
    CONFIG: 't_ConfigGeneral',
    INGRESOS: 't_Ingresos',
    DISTRIBUCION: 't_DistribucionMensual',
};

export const LocalStorageService = {
    // Config
    getConfig: (): ConfigGeneral | null => {
        const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
        return data ? JSON.parse(data) : null;
    },
    saveConfig: (config: ConfigGeneral) => {
        localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    },

    // Ingresos
    getIngresos: (): Ingreso[] => {
        const data = localStorage.getItem(STORAGE_KEYS.INGRESOS);
        return data ? JSON.parse(data) : [];
    },
    addIngreso: (ingreso: Ingreso) => {
        const current = LocalStorageService.getIngresos();
        const updated = [...current, ingreso];
        localStorage.setItem(STORAGE_KEYS.INGRESOS, JSON.stringify(updated));
    },

    // Distribuciones
    getDistribuciones: (mes?: string): DistribucionMensual[] => {
        const data = localStorage.getItem(STORAGE_KEYS.DISTRIBUCION);
        const all: DistribucionMensual[] = data ? JSON.parse(data) : [];
        if (mes) {
            return all.filter(d => d.Mes === mes);
        }
        return all;
    },
    saveDistribuciones: (distribuciones: DistribucionMensual[]) => {
        const current = LocalStorageService.getDistribuciones();
        const updated = [...current, ...distribuciones];
        localStorage.setItem(STORAGE_KEYS.DISTRIBUCION, JSON.stringify(updated));
    },

    // Debug/Clear
    clearAll: () => {
        localStorage.removeItem(STORAGE_KEYS.CONFIG);
        localStorage.removeItem(STORAGE_KEYS.INGRESOS);
        localStorage.removeItem(STORAGE_KEYS.DISTRIBUCION);
    }
};
