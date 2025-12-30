import type { ExcelAsset, ExcelHistoryEntry } from './ExcelService';

// Reusing types from ExcelService for now as they match the DB structure closely enough
// Ideally we would move types to a shared 'types.ts' file

const API_URL = 'http://localhost:3001/api';

export const ApiService = {
    // GET Initial Data
    fetchCategoryData: async (category: string) => {
        const res = await fetch(`${API_URL}/investments/${category}`);
        if (!res.ok) throw new Error('Failed to fetch data');
        return await res.json() as { assets: ExcelAsset[], history: ExcelHistoryEntry[] };
    },

    // POST New Investment (Execution)
    executeInvestment: async (category: string, totalUSD: number, allocation: Record<string, number>, purchasePrices?: Record<string, number>, purchaseQuantities?: Record<string, number>) => {
        const res = await fetch(`${API_URL}/investments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                category,
                totalUSD,
                allocation,
                purchasePrices: purchasePrices || {},
                purchaseQuantities: purchaseQuantities || {},
                date: new Date().toISOString()
            })
        });
        if (!res.ok) throw new Error('Investment transaction failed');
        return await res.json();
    },

    // PUT Update Asset (Manual Edit)
    updateAsset: async (id: string, updates: { quantity?: number, current_price?: number, total_investment?: number }) => {
        const res = await fetch(`${API_URL}/assets/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
        if (!res.ok) throw new Error('Asset update failed');
        return await res.json();
    },

    // POST Create Asset
    createAsset: async (category: string, symbol: string) => {
        const res = await fetch(`${API_URL}/assets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category, symbol })
        });
        if (!res.ok) throw new Error('Asset creation failed');
        return await res.json();
    }
};
