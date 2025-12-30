import React, { useState, useEffect, useMemo } from 'react';
import { ArrowUpRight, ArrowDownRight, Save, Trash2, Plus, FileSpreadsheet } from 'lucide-react';

interface InvestmentModuleProps {
    title: string;
    targetPercentage: number;
    color: string;
    // Controlled Props
    assets: any[];
    setAssets: React.Dispatch<React.SetStateAction<any[]>>;
    history: any[];
    setHistory: React.Dispatch<React.SetStateAction<any[]>>;
    // New Callback for DB Persistence
    onExecute?: (amount: number, allocation: Record<string, number>, purchasePrices?: Record<string, number>, purchaseQuantities?: Record<string, number>) => Promise<void>;
    onSaveAssets?: (assets: any[]) => Promise<void>;
    showBaseBalances?: boolean;
}
const parseNumber = (val: string | number): number => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    // Replace comma with dot and parse as float
    const normalized = val.toString().replace(',', '.');
    return parseFloat(normalized) || 0;
};

export const InvestmentModule: React.FC<InvestmentModuleProps> = ({
    title, targetPercentage, color,
    assets, setAssets,
    history, setHistory: _setHistory,
    onExecute,
    onSaveAssets,
    showBaseBalances = true
}) => {
    // Strategy State (Symbol -> Percent) - Remains Local for now as it's UI/Planner specific
    const [allocationMap, setAllocationMap] = useState<Record<string, number>>({});
    const [purchasePrices, setPurchasePrices] = useState<Record<string, number>>({});

    // UI String states for manual input (allows decimals like "0." or "0,")
    const [priceInputs, setPriceInputs] = useState<Record<string, string>>({});
    const initialSyncDone = React.useRef(false);

    // Initial sync of allocation keys (only on first mount)
    // After initial sync, new base assets won't auto-add to planner
    useEffect(() => {
        if (!initialSyncDone.current && assets.length > 0) {
            setAllocationMap(prev => {
                const next = { ...prev };
                assets.forEach(i => {
                    if (next[i.symbol] === undefined) {
                        next[i.symbol] = 0;
                    }
                });
                return next;
            });
            initialSyncDone.current = true;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [assets.length > 0]);

    // Aggregate History for Avg. Price and Total Bought (Excluding Base Balances)
    const aggregatedStats = useMemo(() => {
        const stats: Record<string, { totalUSD: number, totalQty: number }> = {};

        history.forEach((h: any) => {
            const totalAmountTx = parseFloat(h.totalUSD || h.total_usd || 0);
            const prices = h.purchasePrices || {};
            const quantities = h.purchaseQuantities || {};

            const detailsRegex = /(\w+)\s+(\d+)%/g;
            let match;
            while ((match = detailsRegex.exec(h.details)) !== null) {
                const symbol = match[1];
                const percentage = parseInt(match[2]);
                const assetSpent = (totalAmountTx * percentage) / 100;

                // Get quantity: prefer recorded qty, else derive from price, else 0
                let qty = typeof quantities[symbol] === 'number' ? quantities[symbol] : parseFloat(quantities[symbol]) || 0;
                const price = typeof prices[symbol] === 'number' ? prices[symbol] : parseFloat(prices[symbol]) || 0;

                if (qty <= 0 && price > 0) {
                    qty = assetSpent / price;
                }

                if (qty > 0) {
                    if (!stats[symbol]) stats[symbol] = { totalUSD: 0, totalQty: 0 };
                    stats[symbol].totalUSD += assetSpent;
                    stats[symbol].totalQty += qty;
                }
            }
        });
        return stats;
    }, [history]);

    // Calculations
    const totalValue = assets.reduce((sum, item) => sum + (item.quantity * item.currentPrice), 0);
    const totalInvested = assets.reduce((sum, item) => sum + (item.quantity * item.avgPrice), 0);
    const totalPnL = totalValue - totalInvested;
    const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

    // Planner Inputs
    const [investmentAmount, setInvestmentAmount] = useState<string>('');
    const [feedback, setFeedback] = useState<string | null>(null);
    const [newAssetSymbol, setNewAssetSymbol] = useState('');

    const numericInvestment = parseFloat(investmentAmount) || 0;

    // Validation
    const currentTotalPercent = Object.values(allocationMap).reduce((a, b) => a + b, 0) * 100;
    const isOver100 = currentTotalPercent > 100.1; // tolerance

    // Check if all allocated assets have a price
    const missingData = Object.entries(allocationMap)
        .filter(([_, pct]) => pct > 0)
        .some(([symbol, _]) => !purchasePrices[symbol] || purchasePrices[symbol] <= 0);

    const isValid = Math.abs(currentTotalPercent - 100) < 0.1 && !missingData;

    const handlePercentChange = (symbol: string, newPercent: number) => {
        setAllocationMap(prev => ({
            ...prev,
            [symbol]: newPercent
        }));
    };

    const handleRemoveAsset = (symbol: string) => {
        // Removes from both Planner and Portfolio (Simulation)
        setAssets(prev => prev.filter(item => item.symbol !== symbol));
        setAllocationMap(prev => {
            const next = { ...prev };
            delete next[symbol];
            return next;
        });
    };

    const handleAddAsset = () => {
        if (!newAssetSymbol) return;
        const symbolUpper = newAssetSymbol.trim().toUpperCase();

        if (!symbolUpper) return;

        // Avoid duplicates
        // Guard against null assets just in case
        const currentList = assets || [];
        if (currentList.some(a => a.symbol === symbolUpper)) {
            setFeedback(`⚠️ ${symbolUpper} ya existe en tu portafolio`);
            setTimeout(() => setFeedback(null), 3000);
            setNewAssetSymbol('');
            return;
        }

        // Add to Assets list (Portfolio) with 0 holdings
        const newItem = {
            id: `new-${Date.now()}`,
            name: symbolUpper,
            symbol: symbolUpper,
            quantity: 0,
            avgPrice: 0,
            currentPrice: 0
        };

        // Update Local State immediately
        setAssets(prev => [...(prev || []), newItem]);

        // Add to Allocation Map (Planner)
        setAllocationMap(prev => ({ ...prev, [symbolUpper]: 0 }));

        setNewAssetSymbol('');
    };

    // Base Asset Addition (Directly in Table)
    const [newBaseAsset, setNewBaseAsset] = useState('');
    const [newBaseQty, setNewBaseQty] = useState('');
    const [newBasePrice, setNewBasePrice] = useState('');

    const handleAddBaseAsset = () => {
        if (!newBaseAsset) return;
        const symbolUpper = newBaseAsset.trim().toUpperCase();
        if (!symbolUpper) return;

        // Dedup
        const currentList = assets || [];
        if (currentList.some(a => a.symbol === symbolUpper)) {
            setFeedback(`⚠️ ${symbolUpper} ya existe`);
            setTimeout(() => setFeedback(null), 3000);
            return;
        }

        const newItem = {
            id: `new-${Date.now()}`,
            name: symbolUpper,
            symbol: symbolUpper,
            quantity: parseNumber(newBaseQty),
            currentPrice: parseNumber(newBasePrice),
            avgPrice: parseNumber(newBasePrice)
        };

        setAssets(prev => [...(prev || []), newItem]);
        // Allocation synced automatically via useEffect

        setNewBaseAsset('');
        setNewBaseQty('');
        setNewBasePrice('');
    };

    const handleSaveAllocation = () => {
        if (numericInvestment <= 0) return;
        if (Math.abs(currentTotalPercent - 100) > 0.1) {
            setFeedback("⚠️ La distribución debe sumar exactamente 100%.");
            setTimeout(() => setFeedback(null), 3000);
            return;
        }
        if (missingData) {
            setFeedback("⚠️ Todos los activos deben tener Precio registrado.");
            setTimeout(() => setFeedback(null), 3000);
            return;
        }

        const runExecution = async () => {
            // Calculate quantities automatically based on user-provided Price
            const calculatedQties: Record<string, number> = {};
            Object.entries(allocationMap).forEach(([symbol, pct]) => {
                if (pct > 0) {
                    const allocatedUSD = numericInvestment * pct;
                    const price = purchasePrices[symbol];
                    if (price && price > 0) {
                        calculatedQties[symbol] = allocatedUSD / price;
                    }
                }
            });

            // 1. Call Backend if connected
            if (onExecute) {
                try {
                    await onExecute(numericInvestment, allocationMap, purchasePrices, calculatedQties);
                    setFeedback("✅ Inversión registrada en Base de Datos");
                } catch (e) {
                    console.error(e);
                    setFeedback("❌ Error al guardar en BD");
                    return; // Don't update UI if DB failed
                }
            }

            // 2. Parent will handle refresh from DB - no optimistic update needed
            setInvestmentAmount('');
            setPurchasePrices({});
            setPriceInputs({});
            setTimeout(() => setFeedback(null), 3000);
        };

        runExecution();
        // NOTE: The old local simulation logic below is now redundant if we trust the DB loop, 
        // but for safety/smoothness we might keep it or just comment it out. 
        // I will comment it out to avoid desync state.

        /* 
        // EXECUTE INVESTMENT (Simulation - DEPRECATED for DB)
        // 1. Create History Entry
        const newHistoryEntry = {
            id: `hist-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            totalUSD: numericInvestment,
            details: Object.entries(allocationMap)
                .filter(([_, pct]) => pct > 0)
                .map(([sym, pct]) => `${sym} ${(pct * 100).toFixed(0)}%`)
                .join(', ')
        };

        setHistory(prev => [newHistoryEntry, ...prev]);

        // 2. Update Assets (Weighted Average Price)
        setAssets(prevAssets => {
            return prevAssets.map(asset => {
                const allocationPct = allocationMap[asset.symbol] || 0;
                if (allocationPct > 0) {
                    const amountUSD = numericInvestment * allocationPct;
                    // Prevent division by zero if currentPrice is missing (fallback to amountUSD check)
                    if (asset.currentPrice <= 0) return asset;

                    const quantityToBuy = amountUSD / asset.currentPrice;

                    // Simple Weighted Average Calculation
                    const totalCostOld = asset.quantity * asset.avgPrice;
                    const totalCostNew = totalCostOld + amountUSD;
                    const totalQuantityNew = asset.quantity + quantityToBuy;
                    const newAvgPrice = totalQuantityNew > 0 ? totalCostNew / totalQuantityNew : asset.currentPrice;

                    return {
                        ...asset,
                        quantity: totalQuantityNew,
                        avgPrice: newAvgPrice
                    };
                }
                return asset;
            });
        });

        setFeedback("✅ Inversión registrada correctamente.");
        setTimeout(() => {
            setFeedback(null);
            setInvestmentAmount('');
        }, 2500);
        */
    };

    const handleQuantityChange = (symbol: string, newQty: number) => {
        setAssets(prev => prev.map(a => a.symbol === symbol ? { ...a, quantity: newQty } : a));
    };

    const handlePriceChange = (symbol: string, newPrice: number) => {
        setAssets(prev => prev.map(a => a.symbol === symbol ? { ...a, currentPrice: newPrice } : a));
    };

    const handleInvestmentChange = (symbol: string, newTotal: number) => {
        setAssets(prev => prev.map(a => a.symbol === symbol ? { ...a, totalInvestment: newTotal } : a));
    };

    return (
        <div className="animation-fade-in">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
                {title} <span style={{ fontSize: '0.9rem', color: color, fontWeight: 500 }}>({targetPercentage}%)</span>
            </h2>

            {/* 1. Metrics Header */}
            <section style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.75rem',
                marginBottom: '1.5rem'
            }}>
                <div className="card" style={{ padding: '1rem' }}>
                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0 }}>Valor Total</h4>
                    <span className="text-amount" style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>
                        ${totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </span>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0 }}>Rentabilidad</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="text-amount" style={{
                            fontSize: '1.5rem',
                            color: totalPnL >= 0 ? 'var(--color-brand-green)' : 'var(--color-error)'
                        }}>
                            {totalPnLPercent >= 0 ? '+' : ''}{totalPnLPercent.toFixed(2)}%
                        </span>
                        {totalPnL >= 0 ? <ArrowUpRight size={20} color="var(--color-brand-green)" /> : <ArrowDownRight size={20} color="var(--color-error)" />}
                    </div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                    <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0 }}>Objetivo Cartera</h4>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                        <span className="text-amount" style={{ fontSize: '1.5rem', color: color }}>
                            28%
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>de {targetPercentage}%</span>
                    </div>
                </div>
            </section>

            {/* 2. Planner (Linked to Assets) */}
            <section style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', borderLeft: `4px solid ${color}`, paddingLeft: '0.5rem' }}>
                    Distribución de Nuevo Capital
                </h3>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                            Monto a Invertir (USD)
                        </label>
                        <input
                            type="number"
                            value={investmentAmount}
                            onChange={(e) => setInvestmentAmount(e.target.value)}
                            placeholder="0.00"
                            style={{
                                fontSize: '1.25rem',
                                width: '100%',
                                maxWidth: '250px',
                                padding: '0.2rem',
                                border: 'none',
                                borderBottom: '2px solid var(--border-subtle)',
                                backgroundColor: 'transparent',
                                color: 'var(--text-primary)',
                                fontFamily: 'var(--font-base)',
                                fontWeight: 700,
                                outline: 'none'
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {/* Iterate only PLANNER ASSETS (those in allocationMap) */}
                        {Object.keys(allocationMap).map((symbol) => {
                            const item = assets.find(a => a.symbol === symbol);
                            if (!item) return null; // Safety check
                            const pct = allocationMap[symbol] || 0;
                            const allocatedAmount = numericInvestment * pct;
                            return (
                                <div key={symbol} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '0.5rem 0.75rem',
                                    backgroundColor: 'var(--bg-app)',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-subtle)'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <button
                                            onClick={() => handleRemoveAsset(symbol)}
                                            style={{ background: 'transparent', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}
                                            title="Eliminar activo del portafolio"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                        <strong style={{ minWidth: '60px', fontSize: '0.9rem' }}>{symbol}</strong>
                                        <input
                                            type="number"
                                            value={(pct * 100).toFixed(0)}
                                            onChange={(e) => handlePercentChange(symbol, parseFloat(e.target.value) / 100)}
                                            style={{ width: '45px', padding: '0.2rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', textAlign: 'center', fontSize: '0.9rem' }}
                                        />
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>%</span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: '0 0.25rem' }}>@</span>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Precio"
                                            value={priceInputs[symbol] || ''}
                                            onChange={(e) => {
                                                const raw = e.target.value.replace(',', '.');
                                                if (raw === '' || /^-?\d*\.?\d*$/.test(raw)) {
                                                    setPriceInputs(prev => ({ ...prev, [symbol]: raw }));
                                                    setPurchasePrices(prev => ({ ...prev, [symbol]: parseFloat(raw) || 0 }));
                                                }
                                            }}
                                            style={{
                                                width: '80px',
                                                padding: '0.2rem 0.4rem',
                                                borderRadius: '4px',
                                                border: (pct > 0 && (!purchasePrices[symbol] || purchasePrices[symbol] <= 0)) ? '1px solid var(--color-error)' : '1px solid var(--border-subtle)',
                                                textAlign: 'right',
                                                fontSize: '0.85rem',
                                                backgroundColor: (pct > 0 && (!purchasePrices[symbol] || purchasePrices[symbol] <= 0)) ? 'rgba(239, 68, 68, 0.05)' : 'transparent'
                                            }}
                                        />
                                    </div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: color }}>${allocatedAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                                </div>
                            );
                        })}

                        {/* Add New Asset */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', border: '1px dashed var(--border-subtle)', borderRadius: '6px', marginTop: '0.25rem' }}>
                            <input
                                type="text"
                                placeholder="Nuevo Activo (Ej. ORO)"
                                value={newAssetSymbol}
                                onChange={(e) => setNewAssetSymbol(e.target.value)}
                                style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', color: 'var(--text-primary)', textTransform: 'uppercase', fontSize: '0.85rem' }}
                            />
                            <button onClick={handleAddAsset} disabled={!newAssetSymbol} className="btn-primary" style={{ width: 'auto', padding: '0.25rem 0.6rem', fontSize: '0.75rem', display: 'flex', gap: '4px' }}>
                                <Plus size={12} /> Add
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                        <span style={{ fontSize: '0.85rem', color: isOver100 ? 'var(--color-error)' : 'var(--text-secondary)' }}>Total: {currentTotalPercent.toFixed(0)}%</span>
                        <button className="btn-primary" onClick={handleSaveAllocation} disabled={numericInvestment <= 0 || !isValid} style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '6px', opacity: (numericInvestment <= 0 || !isValid) ? 0.5 : 1, padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                            <Save size={16} /> Registrar
                        </button>
                    </div>
                    {feedback && <p style={{ color: feedback.includes('✅') ? 'var(--color-brand-green)' : 'var(--color-error)', marginTop: '0.5rem', textAlign: 'right', fontSize: '0.85rem' }}>{feedback}</p>}
                </div>
            </section>

            {/* 3. Base Holdings Management */}
            {showBaseBalances && (
                <section style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', borderLeft: `4px solid ${color}`, paddingLeft: '0.5rem' }}>
                        Captura de Saldos Base (Existente)
                    </h3>
                    <div className="card" style={{ padding: '0' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead style={{ backgroundColor: 'var(--bg-app)', borderBottom: '1px solid var(--border-subtle)' }}>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Activo</th>
                                    <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>P. Unitario (Ref)</th>
                                    <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Cant. Posesión</th>
                                    <th style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Monto Invertido ($)</th>
                                    <th style={{ textAlign: 'center', padding: '0.75rem', color: 'var(--text-secondary)', width: '50px' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {(assets || []).map((item) => (
                                    <tr key={item.symbol} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                        <td style={{ padding: '0.75rem', fontWeight: 600 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {item.symbol}
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.25rem' }}>
                                                <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>$</span>
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={item.currentPrice}
                                                    onChange={(e) => handlePriceChange(item.symbol, parseNumber(e.target.value))}
                                                    style={{
                                                        width: '80px',
                                                        padding: '0.4rem',
                                                        textAlign: 'right',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-subtle)',
                                                        backgroundColor: 'var(--bg-app)',
                                                        color: 'var(--text-primary)',
                                                        fontWeight: 600
                                                    }}
                                                />
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={item.quantity}
                                                    onChange={(e) => handleQuantityChange(item.symbol, parseNumber(e.target.value))}
                                                    style={{
                                                        width: '100px',
                                                        padding: '0.4rem',
                                                        textAlign: 'right',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-subtle)',
                                                        backgroundColor: 'var(--bg-app)',
                                                        color: 'var(--text-primary)',
                                                        fontWeight: 600
                                                    }}
                                                />
                                                <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>{item.symbol}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.25rem' }}>
                                                <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>$</span>
                                                <input
                                                    type="text"
                                                    inputMode="decimal"
                                                    value={item.totalInvestment || (item.quantity * item.currentPrice)}
                                                    onChange={(e) => handleInvestmentChange(item.symbol, parseNumber(e.target.value))}
                                                    style={{
                                                        width: '100px',
                                                        padding: '0.4rem',
                                                        textAlign: 'right',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border-subtle)',
                                                        backgroundColor: 'var(--bg-app)',
                                                        color: 'var(--text-primary)',
                                                        fontWeight: 600,
                                                        borderLeft: '3px solid var(--color-brand-blue)'
                                                    }}
                                                />
                                            </div>
                                        </td>
                                        <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleRemoveAsset(item.symbol)}
                                                style={{ background: 'transparent', border: 'none', color: 'var(--color-error)', cursor: 'pointer', padding: '0.25rem' }}
                                                title="Eliminar activo"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {/* New Asset Row for Base Balances */}
                                <tr style={{ borderBottom: '1px solid var(--border-subtle)', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                                    <td style={{ padding: '0.75rem' }}>
                                        <input
                                            type="text"
                                            placeholder="Nuevo (ej. LEGACY)"
                                            value={newBaseAsset}
                                            onChange={(e) => setNewBaseAsset(e.target.value)}
                                            style={{ width: '100%', padding: '0.4rem', borderRadius: '6px', border: '1px dashed var(--border-subtle)', background: 'transparent', fontSize: '0.85rem' }}
                                        />
                                    </td>
                                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                                        <input
                                            type="number"
                                            placeholder="Precio"
                                            value={newBasePrice}
                                            onChange={(e) => setNewBasePrice(e.target.value)}
                                            style={{ width: '80px', padding: '0.4rem', textAlign: 'right', borderRadius: '6px', border: '1px dashed var(--border-subtle)', background: 'transparent', fontSize: '0.85rem' }}
                                        />
                                    </td>
                                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <input
                                                type="number"
                                                placeholder="Cant."
                                                value={newBaseQty}
                                                onChange={(e) => setNewBaseQty(e.target.value)}
                                                style={{ width: '100px', padding: '0.4rem', textAlign: 'right', borderRadius: '6px', border: '1px dashed var(--border-subtle)', background: 'transparent', fontSize: '0.85rem' }}
                                            />
                                            <button
                                                className="btn-secondary"
                                                onClick={handleAddBaseAsset}
                                                disabled={!newBaseAsset}
                                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </td>
                                    <td colSpan={2}></td>
                                </tr>
                            </tbody>
                        </table>
                        <div style={{ padding: '1rem', background: 'var(--bg-app)', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: 0 }}>
                                * Ingrese el precio manual si difiere del mercado. El valor total se calcula automáticamente.
                            </p>
                            <button
                                className="btn-primary"
                                onClick={() => onSaveAssets && onSaveAssets(assets)}
                                disabled={!onSaveAssets}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', width: 'auto' }}
                            >
                                <Save size={18} /> Guardar Saldos
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* 4. Tables Section (History + Holdings) */}
            <section style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <h3 style={{ fontSize: '1rem', margin: 0 }}>Historial Reciente</h3>
                            <button style={{ background: 'transparent', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}><FileSpreadsheet size={16} /></button>
                        </div>
                        <div className="card" style={{ padding: 0, maxHeight: '350px', overflowY: 'auto', border: '1px solid var(--border-subtle)' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                                <thead style={{ backgroundColor: 'var(--bg-app)', borderBottom: '1px solid var(--border-subtle)', position: 'sticky', top: 0, zIndex: 1 }}>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '0.4rem 0.5rem', color: 'var(--text-secondary)' }}>Fecha</th>
                                        <th style={{ textAlign: 'left', padding: '0.4rem 0.5rem', color: 'var(--text-secondary)' }}>Activo</th>
                                        <th style={{ textAlign: 'center', padding: '0.4rem 0.5rem', color: 'var(--text-secondary)' }}>%</th>
                                        <th style={{ textAlign: 'right', padding: '0.4rem 0.5rem', color: 'var(--text-secondary)' }}>Precio</th>
                                        <th style={{ textAlign: 'right', padding: '0.4rem 0.5rem', color: 'var(--text-secondary)' }}>Cant.</th>
                                        <th style={{ textAlign: 'right', padding: '0.4rem 0.5rem', color: 'var(--text-secondary)' }}>Monto USD</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.flatMap((h: any) => {
                                        const totalAmount = h.totalUSD || h.total_usd || 0;
                                        const prices = h.purchasePrices || {};
                                        const quantities = h.purchaseQuantities || {};

                                        // Format datetime
                                        const dateObj = new Date(h.createdAt || h.created_at || h.date);
                                        const day = String(dateObj.getDate()).padStart(2, '0');
                                        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
                                        const year = dateObj.getFullYear();
                                        const hours = String(dateObj.getHours()).padStart(2, '0');
                                        const minutes = String(dateObj.getMinutes()).padStart(2, '0');
                                        const formattedDate = `${day}/${month}/${year} ${hours}:${minutes}`;

                                        // Parse details to extract assets and percentages
                                        const detailsRegex = /(\w+)\s+(\d+)%/g;
                                        const assetRows: any[] = [];
                                        let match;

                                        while ((match = detailsRegex.exec(h.details)) !== null) {
                                            const symbol = match[1];
                                            const percentage = parseInt(match[2]);
                                            const assetAmount = (parseFloat(totalAmount) * percentage) / 100;
                                            const purchasePrice = prices[symbol] || 0;
                                            let purchaseQty = quantities[symbol] || 0;

                                            if (purchaseQty <= 0 && purchasePrice > 0) {
                                                purchaseQty = assetAmount / purchasePrice;
                                            }

                                            assetRows.push({
                                                id: `${h.id}-${symbol}`,
                                                date: formattedDate,
                                                symbol,
                                                percentage,
                                                purchasePrice,
                                                purchaseQty,
                                                amount: assetAmount
                                            });
                                        }
                                        return assetRows;
                                    }).slice(0, 20).map((row) => (
                                        <tr key={row.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                            <td style={{ padding: '0.5rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>{row.date}</td>
                                            <td style={{ padding: '0.5rem', fontWeight: 600, color: color }}>{row.symbol}</td>
                                            <td style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{row.percentage}%</td>
                                            <td style={{ padding: '0.5rem', textAlign: 'right', color: 'var(--text-tertiary)' }}>
                                                {row.purchasePrice > 0 ? `$${row.purchasePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                            </td>
                                            <td style={{ padding: '0.5rem', textAlign: 'right', color: 'var(--text-tertiary)' }}>
                                                {row.purchaseQty > 0 ? row.purchaseQty.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 6 }) : '-'}
                                            </td>
                                            <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 600 }}>
                                                ${row.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div style={{ width: '100%', marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.1rem', margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <ArrowUpRight size={20} color="var(--color-success)" /> Portafolio Actual
                            </h3>
                        </div>

                        {/* Interactive Summary Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                            <div className="card" style={{ padding: '1rem', background: 'linear-gradient(135deg, rgba(32, 178, 227, 0.1) 0%, transparent 100%)' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '0.25rem' }}>Inversión Total Acum.</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>${assets.reduce((acc, a) => acc + (parseFloat(a.totalInvestment) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                            </div>
                            <div className="card" style={{ padding: '1rem', background: 'linear-gradient(135deg, rgba(46, 230, 158, 0.1) 0%, transparent 100%)' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '0.25rem' }}>Valor Actual Portafolio</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                    ${assets.reduce((acc, a) => {
                                        return acc + (parseFloat(a.quantity) * (parseFloat(a.currentPrice) || 0));
                                    }, 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                </div>
                            </div>
                            {(() => {
                                const totalInv = assets.reduce((acc, a) => acc + (parseFloat(a.totalInvestment) || 0), 0);
                                const totalVal = assets.reduce((acc, a) => {
                                    return acc + (parseFloat(a.quantity) * (parseFloat(a.currentPrice) || 0));
                                }, 0);
                                const totalPnL = totalVal - totalInv;
                                const totalPnLPct = totalInv > 0 ? (totalPnL / totalInv) * 100 : 0;
                                return (
                                    <div className="card" style={{ padding: '1rem', background: totalPnL >= 0 ? 'linear-gradient(135deg, rgba(46, 230, 158, 0.1) 0%, transparent 100%)' : 'linear-gradient(135deg, rgba(231, 76, 60, 0.1) 0%, transparent 100%)' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginBottom: '0.25rem' }}>Ganancia/Pérdida Total</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 700, color: totalPnL >= 0 ? 'var(--color-success)' : 'var(--color-error)' }}>
                                            {totalPnL >= 0 ? '+' : '-'}${Math.abs(totalPnL).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                            <span style={{ fontSize: '0.9rem', marginLeft: '0.5rem', opacity: 0.8 }}>({totalPnLPct.toFixed(1)}%)</span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                        <div className="card" style={{ padding: 0, border: '1px solid var(--border-subtle)' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead style={{ backgroundColor: 'var(--bg-app)', borderBottom: '1px solid var(--border-subtle)' }}>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>Activo</th>
                                        <th style={{ textAlign: 'right', padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>P. Promedio</th>
                                        <th style={{ textAlign: 'right', padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>Cant. Compra</th>
                                        <th style={{ textAlign: 'right', padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>Inversión Total</th>
                                        <th style={{ textAlign: 'right', padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>Valor Actual</th>
                                        <th style={{ textAlign: 'right', padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>Variación</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Iterate ASSETS (synced) */}
                                    {assets.map((i: any) => {
                                        const totalInvestment = parseFloat(i.totalInvestment) || 0;
                                        const totalQtyBought = parseFloat(i.quantity);
                                        const avgPurchasePrice = totalQtyBought > 0 ? totalInvestment / totalQtyBought : 0;

                                        // Unified reference: 'currentPrice' is the Manual Unit Price from Base context
                                        const currentMarketPrice = parseFloat(i.currentPrice) || 0;
                                        const currentValue = totalQtyBought * currentMarketPrice;
                                        const pnl = currentValue - totalInvestment;
                                        const pnlPercent = totalInvestment > 0 ? (pnl / totalInvestment) * 100 : 0;

                                        return (
                                            <tr key={i.symbol} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                                <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{i.symbol}</td>
                                                <td style={{ padding: '0.75rem 1rem', textAlign: 'right', color: 'var(--text-secondary)' }}>
                                                    {avgPurchasePrice > 0 ? `$${avgPurchasePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                                </td>
                                                <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', color: 'var(--color-brand-blue)' }}>
                                                    {totalQtyBought > 0 ? totalQtyBought.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 }) : '-'}
                                                </td>
                                                <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 500, color: 'var(--text-tertiary)' }}>
                                                    {totalInvestment > 0 ? `$${totalInvestment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                                                </td>
                                                <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 600 }}>
                                                    ${currentValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                                </td>
                                                <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                                                    <div style={{ color: pnl >= 0 ? 'var(--color-success)' : 'var(--color-error)', fontWeight: 700, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                                        <span style={{ fontSize: '0.9rem' }}>{pnl >= 0 ? '+' : ''}${Math.abs(pnl).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                                                        <span style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                                            {pnl >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                                                            {Math.abs(pnlPercent).toFixed(1)}%
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
