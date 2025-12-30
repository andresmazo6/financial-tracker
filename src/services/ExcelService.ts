import * as XLSX from 'xlsx';

// Data Models
export interface ExcelAsset {
    id?: string; // Optional (generated if missing)
    name: string;
    symbol: string;
    quantity: number;
    currentPrice: number; // Manual entry
    avgPrice: number;     // Calculated/tracked
    totalInvestment?: number; // Total spending record
}

export interface ExcelHistoryEntry {
    id: string;
    date: string;
    totalUSD: number;
    details: string;
}

export interface ExcelData {
    assets: ExcelAsset[];
    history: ExcelHistoryEntry[];
}

const FILE_NAME = 'Inversiones_Master.xlsx';

export const ExcelService = {
    // GENERATE DEFAULT TEMPLATE
    createTemplateWorkbook: (): XLSX.WorkBook => {
        const wb = XLSX.utils.book_new();

        // Define Sheet Names
        const sheets = [
            'CRYPTO_ASSETS', 'CRYPTO_HISTORY',
            'COMPOUND_ASSETS', 'COMPOUND_HISTORY',
            'SAFE_ASSETS', 'SAFE_HISTORY',
            'RESERVE_ASSETS', 'RESERVE_HISTORY'
        ];

        sheets.forEach(sheetName => {
            let headers: any[] = [];
            if (sheetName.includes('ASSETS')) {
                headers = [['name', 'symbol', 'quantity', 'currentPrice', 'avgPrice']];
                // Add sample data for clarity
                if (sheetName.includes('CRYPTO')) {
                    headers.push(['Bitcoin', 'BTC', 0, 0, 0]);
                }
            } else {
                headers = [['id', 'date', 'totalUSD', 'details']];
            }

            const ws = XLSX.utils.aoa_to_sheet(headers);
            XLSX.utils.book_append_sheet(wb, ws, sheetName);
        });

        return wb;
    },

    // EXPORT TO EXCEL
    exportToExcel: (data: Record<string, ExcelData>) => {
        const wb = XLSX.utils.book_new();

        Object.entries(data).forEach(([categoryPrefix, content]) => {
            // 1. Assets Sheet
            const assetSheetName = `${categoryPrefix}_ASSETS`;
            const assetsJson = content.assets.map(a => ({
                name: a.name || a.symbol,
                symbol: a.symbol,
                quantity: a.quantity,
                currentPrice: a.currentPrice,
                avgPrice: a.avgPrice
            }));
            const wsAssets = XLSX.utils.json_to_sheet(assetsJson);
            XLSX.utils.book_append_sheet(wb, wsAssets, assetSheetName);

            // 2. History Sheet
            const historySheetName = `${categoryPrefix}_HISTORY`;
            const historyJson = content.history.map(h => ({
                id: h.id,
                date: h.date,
                totalUSD: h.totalUSD,
                details: h.details
            }));
            const wsHistory = XLSX.utils.json_to_sheet(historyJson);
            XLSX.utils.book_append_sheet(wb, wsHistory, historySheetName);
        });

        // Write File
        XLSX.writeFile(wb, FILE_NAME);
    },

    // IMPORT FROM EXCEL
    importFromExcel: async (file: File): Promise<Record<string, ExcelData>> => {
        const data = await file.arrayBuffer();
        const wb = XLSX.read(data);

        const result: Record<string, ExcelData> = {};
        const categories = ['CRYPTO', 'COMPOUND', 'SAFE', 'RESERVE'];

        categories.forEach(prefix => {
            const assetSheetName = `${prefix}_ASSETS`;
            const historySheetName = `${prefix}_HISTORY`;

            // Read Assets
            let assets: ExcelAsset[] = [];
            if (wb.Sheets[assetSheetName]) {
                assets = XLSX.utils.sheet_to_json(wb.Sheets[assetSheetName]);
            }

            // Read History
            let history: ExcelHistoryEntry[] = [];
            if (wb.Sheets[historySheetName]) {
                history = XLSX.utils.sheet_to_json(wb.Sheets[historySheetName]);
            }

            result[prefix] = { assets, history };
        });

        return result;
    }
};
