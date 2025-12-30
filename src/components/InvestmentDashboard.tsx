import React, { useState } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, ShieldCheck, Zap, Activity, Info } from 'lucide-react';

interface InvestmentDashboardProps {
    assets: any[]; // We'll eventually pass real rolled-up data here
}

export const InvestmentDashboard: React.FC<InvestmentDashboardProps> = () => {
    const [filter, setFilter] = useState<'ALL' | 'CRIPTO' | 'COMPOUND' | 'SAFE' | 'RESERVE'>('ALL');

    // MOCK DATA - In real app, this aggregates from your stores
    const CHART_DATA = [
        { year: '2024', ALL: 50000, CRIPTO: 15000, COMPOUND: 15000, SAFE: 12500, RESERVE: 7500 },
        { year: '2025', ALL: 65000, CRIPTO: 22000, COMPOUND: 18000, SAFE: 15000, RESERVE: 10000 },
        { year: '2026', ALL: 82000, CRIPTO: 35000, COMPOUND: 22000, SAFE: 16000, RESERVE: 9000 },
        { year: '2027', ALL: 105000, CRIPTO: 48000, COMPOUND: 29000, SAFE: 18000, RESERVE: 10000 },
        { year: '2028', ALL: 140000, CRIPTO: 70000, COMPOUND: 40000, SAFE: 20000, RESERVE: 10000 },
    ];

    const DISTRIBUTION_DATA = [
        { name: 'Cripto', value: 30, color: '#20B2E3' },
        { name: 'Compuesto', value: 30, color: '#9920E3' },
        { name: 'Segura', value: 25, color: '#2EE69E' },
        { name: 'Reserva', value: 15, color: '#E3A020' },
    ];

    // Dynamic Coaching Logic
    const GET_INSIGHT = (f: string) => {
        switch (f) {
            case 'CRIPTO': return "Tu exposición a Cripto es alta pero estratégica. Mantén la visión a 2029 pase lo que pase.";
            case 'COMPOUND': return "El interés compuesto es la octava maravilla. Estás plantando semillas fuertes.";
            case 'SAFE': return "Tu base segura te permite tomar riesgos en otros lados. Excelente fundamento.";
            default: return "Vas por buen camino. Tu diversificación actual te protege de cisnes negros.";
        }
    };

    const currentDataKey = filter === 'ALL' ? 'ALL' : filter;
    const currentColor = filter === 'ALL' ? '#8884d8' :
        filter === 'CRIPTO' ? '#20B2E3' :
            filter === 'COMPOUND' ? '#9920E3' :
                filter === 'SAFE' ? '#2EE69E' : '#E3A020';

    return (
        <div className="animation-fade-in">
            {/* 1. Header Filter & Impact Metrics */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
                        Resumen Patrimonial
                    </h2>
                    {/* Slicer */}
                    <div style={{ display: 'flex', backgroundColor: 'var(--bg-card)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                        {[
                            { key: 'ALL', label: 'Global' },
                            { key: 'CRIPTO', label: 'Cripto' },
                            { key: 'COMPOUND', label: 'Compuesto' },
                            { key: 'SAFE', label: 'Segura' },
                            { key: 'RESERVE', label: 'Reserva' }
                        ].map(f => (
                            <button
                                key={f.key}
                                onClick={() => setFilter(f.key as any)}
                                style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: filter === f.key ? 'var(--color-brand-blue)' : 'transparent',
                                    color: filter === f.key ? '#fff' : 'var(--text-secondary)',
                                    fontWeight: filter === f.key ? 600 : 500,
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid #20B2E3' }}>
                        <div style={{ padding: '0.75rem', borderRadius: '50%', background: 'rgba(32, 178, 227, 0.1)', color: '#20B2E3' }}><TrendingUp size={24} /></div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Proyección 2029</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>$140k<span style={{ fontSize: '0.9rem', color: '#20B2E3' }}> (x2.8)</span></div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid #2EE69E' }}>
                        <div style={{ padding: '0.75rem', borderRadius: '50%', background: 'rgba(46, 230, 158, 0.1)', color: '#2EE69E' }}><ShieldCheck size={24} /></div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Salud Financiera</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>98/100</div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid #F59E0B' }}>
                        <div style={{ padding: '0.75rem', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B' }}><Zap size={24} /></div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Días de Libertad</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>450 días</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Main Chart Section */}
            <section style={{ marginBottom: '2rem' }}>
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Evolución de Patrimonio</h3>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)' }}>Escenario Base (Conservador)</span>
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={CHART_DATA}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={currentColor} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={currentColor} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                                <XAxis dataKey="year" stroke="var(--text-tertiary)" axisLine={false} tickLine={false} />
                                <YAxis stroke="var(--text-tertiary)" axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}
                                    itemStyle={{ color: 'var(--text-primary)' }}
                                />
                                <Area type="monotone" dataKey={currentDataKey} stroke={currentColor} strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </section>

            {/* 3. Zen Coach & Allocation */}
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>

                {/* Coach Card */}
                <div className="card" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(32, 178, 227, 0.05) 100%)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <Activity size={20} color="var(--color-brand-cyan)" />
                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Zen Coach</h3>
                    </div>
                    <p style={{ fontSize: '1rem', lineHeight: '1.6', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        "{GET_INSIGHT(filter)}"
                    </p>
                    <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span className="badge" style={{ background: 'rgba(46, 230, 158, 0.15)', color: '#2EE69E', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem' }}>Bien Diversificado</span>
                        <span className="badge" style={{ background: 'rgba(227, 160, 32, 0.15)', color: '#E3A020', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem' }}>Reserva Saludable</span>
                    </div>
                </div>

                {/* Allocation Donut */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Distribución Objetivo</h3>
                    <div style={{ height: '200px', display: 'flex', alignItems: 'center' }}>
                        <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                                <Pie
                                    data={DISTRIBUTION_DATA}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {DISTRIBUTION_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {DISTRIBUTION_DATA.map(d => (
                                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: d.color }}></div>
                                    <span style={{ flex: 1 }}>{d.name}</span>
                                    <span style={{ fontWeight: 600 }}>{d.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
};
