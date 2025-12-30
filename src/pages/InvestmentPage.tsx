import React, { useState, useEffect } from 'react';
import { InvestmentModule } from '../components/InvestmentModule';
import { InvestmentDashboard } from '../components/InvestmentDashboard';
import { ExcelService } from '../services/ExcelService';
import { ApiService } from '../services/ApiService';
import type { ExcelData, ExcelAsset, ExcelHistoryEntry } from '../services/ExcelService';
import { Download, Upload } from 'lucide-react';
import {
    MOCK_CRYPTO_ITEMS,
    MOCK_CRYPTO_HISTORY,
    MOCK_COMPOUND_ITEMS,
    MOCK_SAFE_ITEMS,
    MOCK_RESERVE_ITEMS
} from '../data/mockInvestmentData';

export const InvestmentPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'RESUMEN' | 'CRIPTO' | 'COMPUESTO' | 'SEGURA' | 'RESERVA'>('RESUMEN');
    const [loading, setLoading] = useState(false);

    // --- GLOBAL STATE (Source of Truth) ---
    const [cryptoAssets, setCryptoAssets] = useState<ExcelAsset[]>([]);
    const [cryptoHistory, setCryptoHistory] = useState<ExcelHistoryEntry[]>([]);

    const [compoundAssets, setCompoundAssets] = useState<ExcelAsset[]>([]);
    const [compoundHistory, setCompoundHistory] = useState<ExcelHistoryEntry[]>([]);

    const [safeAssets, setSafeAssets] = useState<ExcelAsset[]>([]);
    const [safeHistory, setSafeHistory] = useState<ExcelHistoryEntry[]>([]);

    const [reserveAssets, setReserveAssets] = useState<ExcelAsset[]>([]);
    const [reserveHistory, setReserveHistory] = useState<ExcelHistoryEntry[]>([]);

    // --- DATA FETCHING (PostgreSQL) ---
    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true);
            try {
                // Fetch all categories in parallel
                const [crypto, compound, safe, reserve] = await Promise.all([
                    ApiService.fetchCategoryData('CRYPTO'),
                    ApiService.fetchCategoryData('COMPOUND'),
                    ApiService.fetchCategoryData('SAFE'),
                    ApiService.fetchCategoryData('RESERVE')
                ]);

                setCryptoAssets(crypto.assets);
                setCryptoHistory(crypto.history);

                setCompoundAssets(compound.assets);
                setCompoundHistory(compound.history);

                setSafeAssets(safe.assets);
                setSafeHistory(safe.history);

                setReserveAssets(reserve.assets);
                setReserveHistory(reserve.history);
            } catch (err) {
                console.error("CRITICAL: Failed to fetch data from API.", err);
                // Optionally, fall back to mock data if API fails
                setCryptoAssets(MOCK_CRYPTO_ITEMS);
                setCryptoHistory(MOCK_CRYPTO_HISTORY);
                setCompoundAssets(MOCK_COMPOUND_ITEMS);
                setCompoundHistory([]); // No mock history for compound
                setSafeAssets(MOCK_SAFE_ITEMS);
                setSafeHistory([]); // No mock history for safe
                setReserveAssets(MOCK_RESERVE_ITEMS);
                setReserveHistory([]); // No mock history for reserve
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, []);

    // --- EXCEL HANDLERS ---
    const handleExportExcel = () => {
        const data: Record<string, ExcelData> = {
            'CRYPTO': { assets: cryptoAssets, history: cryptoHistory },
            'COMPOUND': { assets: compoundAssets, history: compoundHistory },
            'SAFE': { assets: safeAssets, history: safeHistory },
            'RESERVE': { assets: reserveAssets, history: reserveHistory }
        };
        ExcelService.exportToExcel(data);
    };

    const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            try {
                const importedData = await ExcelService.importFromExcel(e.target.files[0]);

                if (importedData['CRYPTO']) {
                    setCryptoAssets(importedData['CRYPTO'].assets);
                    setCryptoHistory(importedData['CRYPTO'].history);
                }
                if (importedData['COMPOUND']) {
                    setCompoundAssets(importedData['COMPOUND'].assets);
                    setCompoundHistory(importedData['COMPOUND'].history);
                }
                if (importedData['SAFE']) {
                    setSafeAssets(importedData['SAFE'].assets);
                    setSafeHistory(importedData['SAFE'].history);
                }
                if (importedData['RESERVE']) {
                    setReserveAssets(importedData['RESERVE'].assets);
                    setReserveHistory(importedData['RESERVE'].history);
                }
                alert('✅ Datos importados correctamente');
            } catch (error) {
                console.error("Import error:", error);
                alert('❌ Error al importar archivo');
            }
        }
    };

    // --- ACTIONS ---
    const handleExecuteInvestment = async (category: string, amount: number, allocation: Record<string, number>, purchasePrices?: Record<string, number>, purchaseQuantities?: Record<string, number>) => {
        await ApiService.executeInvestment(category, amount, allocation, purchasePrices, purchaseQuantities);
        // Re-fetch data to update UI with latest from DB
        const data = await ApiService.fetchCategoryData(category);
        if (category === 'CRYPTO') { setCryptoAssets(data.assets); setCryptoHistory(data.history); }
        if (category === 'COMPOUND') { setCompoundAssets(data.assets); setCompoundHistory(data.history); }
        if (category === 'SAFE') { setSafeAssets(data.assets); setSafeHistory(data.history); }
        if (category === 'RESERVE') { setReserveAssets(data.assets); setReserveHistory(data.history); }
    };

    const handleSaveAssets = async (category: string, assets: ExcelAsset[]) => {
        setLoading(true);
        try {
            for (const asset of assets) {
                const idStr = String(asset.id || '');
                if (idStr.startsWith('new-')) {
                    // Create new asset
                    const created = await ApiService.createAsset(category, asset.symbol);
                    // Immediately update with initial values
                    if (created && created.id) {
                        await ApiService.updateAsset(created.id, {
                            quantity: asset.quantity,
                            current_price: asset.currentPrice,
                            total_investment: asset.totalInvestment
                        });
                    }
                } else if (asset.id) {
                    // Update existing
                    await ApiService.updateAsset(asset.id, {
                        quantity: asset.quantity,
                        current_price: asset.currentPrice,
                        total_investment: asset.totalInvestment
                    });
                }
            }
            alert('✅ Saldos actualizados correctamente');

            // Refresh data
            const data = await ApiService.fetchCategoryData(category);
            if (category === 'CRYPTO') { setCryptoAssets(data.assets); setCryptoHistory(data.history); }
            if (category === 'COMPOUND') { setCompoundAssets(data.assets); setCompoundHistory(data.history); }
            if (category === 'SAFE') { setSafeAssets(data.assets); setSafeHistory(data.history); }
            if (category === 'RESERVE') { setReserveAssets(data.assets); setReserveHistory(data.history); }

        } catch (e) {
            console.error(e);
            alert('❌ Error al guardar saldos');
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>🔄 Cargando datos...</div>;

        switch (activeTab) {
            case 'RESUMEN':
                // Dashboard receives aggregated data (optional, for now empty/mocked inside dashboard)
                return <InvestmentDashboard assets={[...cryptoAssets, ...compoundAssets, ...safeAssets, ...reserveAssets]} />;
            case 'CRIPTO':
                return <InvestmentModule
                    key="CRIPTO"
                    title="Criptomonedas"
                    targetPercentage={30}
                    color="#20B2E3"
                    assets={cryptoAssets}
                    setAssets={setCryptoAssets}
                    history={cryptoHistory}
                    setHistory={setCryptoHistory}
                    onExecute={(amt, alloc, prices, qties) => handleExecuteInvestment('CRYPTO', amt, alloc, prices, qties)}
                    onSaveAssets={(assets) => handleSaveAssets('CRYPTO', assets)}
                />;
            case 'COMPUESTO':
                return <InvestmentModule
                    key="COMPUESTO"
                    title="Interés Compuesto"
                    targetPercentage={30}
                    color="#9920E3"
                    assets={compoundAssets}
                    setAssets={setCompoundAssets}
                    history={compoundHistory}
                    setHistory={setCompoundHistory}
                    onExecute={(amt, alloc, prices, qties) => handleExecuteInvestment('COMPOUND', amt, alloc, prices, qties)}
                    onSaveAssets={(assets) => handleSaveAssets('COMPOUND', assets)}
                    showBaseBalances={false}
                />;
            case 'SEGURA':
                return <InvestmentModule
                    key="SEGURA"
                    title="Inversiones Seguras"
                    targetPercentage={25}
                    color="#2EE69E"
                    assets={safeAssets}
                    setAssets={setSafeAssets}
                    history={safeHistory}
                    setHistory={setSafeHistory}
                    onExecute={(amt, alloc, prices, qties) => handleExecuteInvestment('SAFE', amt, alloc, prices, qties)}
                    onSaveAssets={(assets) => handleSaveAssets('SAFE', assets)}
                />;
            case 'RESERVA':
                return <InvestmentModule
                    key="RESERVA"
                    title="Reserva Estratégica"
                    targetPercentage={15}
                    color="#E3A020"
                    assets={reserveAssets}
                    setAssets={setReserveAssets}
                    history={reserveHistory}
                    setHistory={setReserveHistory}
                    onExecute={(amt, alloc, prices, qties) => handleExecuteInvestment('RESERVE', amt, alloc, prices, qties)}
                    onSaveAssets={(assets) => handleSaveAssets('RESERVE', assets)}
                />;
            default:
                return null;
        }
    };

    return (
        <div className="container" style={{ maxWidth: '1000px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
                {/* Top Navigation for Pillars */}
                <div style={{
                    display: 'flex',
                    overflowX: 'auto',
                    gap: '0.5rem',
                }}>
                    <TabButton
                        label="Resumen"
                        isActive={activeTab === 'RESUMEN'}
                        onClick={() => setActiveTab('RESUMEN')}
                    />
                    <TabButton
                        label="Cripto (30%)"
                        isActive={activeTab === 'CRIPTO'}
                        onClick={() => setActiveTab('CRIPTO')}
                    />
                    <TabButton
                        label="Compuesto (30%)"
                        isActive={activeTab === 'COMPUESTO'}
                        onClick={() => setActiveTab('COMPUESTO')}
                    />
                    <TabButton
                        label="Seguras (25%)"
                        isActive={activeTab === 'SEGURA'}
                        onClick={() => setActiveTab('SEGURA')}
                    />
                    <TabButton
                        label="Reserva (15%)"
                        isActive={activeTab === 'RESERVA'}
                        onClick={() => setActiveTab('RESERVA')}
                    />
                </div>

                {/* Import/Export Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button
                        onClick={handleExportExcel}
                        className="btn-secondary"
                        style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
                        title="Descargar Portafolio a Excel"
                    >
                        <Download size={16} /> Exportar
                    </button>
                    <label
                        className="btn-primary"
                        style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', padding: '0.5rem 0.75rem', cursor: 'pointer' }}
                        title="Cargar Portafolio desde Excel"
                    >
                        <Upload size={16} /> Importar
                        <input
                            type="file"
                            accept=".xlsx, .xls"
                            onChange={handleImportExcel}
                            style={{ display: 'none' }}
                        />
                    </label>
                </div>
            </div>

            {renderContent()}
        </div>
    );
};

const TabButton = ({ label, isActive, onClick }: { label: string, isActive: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        style={{
            padding: '0.75rem 1.25rem',
            background: isActive ? 'var(--bg-card)' : 'transparent',
            border: 'none',
            borderBottom: isActive ? '3px solid var(--color-brand-blue)' : '3px solid transparent',
            color: isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
            fontWeight: isActive ? 600 : 500,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.2s',
            fontSize: '0.9rem'
        }}
    >
        {label}
    </button>
);
