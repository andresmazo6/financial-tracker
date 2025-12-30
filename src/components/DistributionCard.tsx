import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { ContentModal } from './ContentModal';
import type { CategoryInfo } from '../data/categoryContent';

interface DistributionCardProps {
    info: CategoryInfo;
    amount: number;
}

export const DistributionCard: React.FC<DistributionCardProps> = ({
    info,
    amount
}) => {
    const [showModal, setShowModal] = useState(false);

    return (
        <>
            <div className="card" style={{
                borderLeft: `4px solid ${info.color}`,
                marginBottom: '0.75rem',
                padding: '0.75rem 1rem', // More compact padding
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                    <button
                        onClick={() => setShowModal(true)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-tertiary)',
                            padding: '4px',
                            display: 'flex',
                            cursor: 'pointer'
                        }}
                    >
                        <Info size={18} />
                    </button>
                    <div>
                        <h3 style={{ fontSize: '0.9rem', margin: 0, color: 'var(--text-primary)', fontWeight: 600 }}>
                            {info.title}
                        </h3>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                            {Math.round(info.percentage * 100)}%
                        </span>
                    </div>
                </div>

                <div className="text-amount" style={{ fontSize: '1.1rem' }}>
                    ${amount.toLocaleString('es-CO', { minimumFractionDigits: 0 })}
                </div>
            </div>

            <ContentModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={info.title}
                color={info.color}
            >
                <p style={{ fontSize: '1rem', fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                    "{info.definition}"
                </p>

                <section style={{ marginBottom: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--color-brand-green)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        ✓ ¿Qué incluye?
                    </h4>
                    <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                        {info.includes.map((item, idx) => (
                            <li key={idx}>{item}</li>
                        ))}
                    </ul>
                </section>

                {info.excludes.length > 0 && (
                    <section style={{ marginBottom: '1.5rem' }}>
                        <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#ef4444', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            ✕ ¿Qué NO incluye?
                        </h4>
                        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                            {info.excludes.map((item, idx) => (
                                <li key={idx}>{item}</li>
                            ))}
                        </ul>
                    </section>
                )}

                <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    backgroundColor: 'var(--bg-app)',
                    borderRadius: '8px',
                    borderLeft: `3px solid ${info.color}`
                }}>
                    <h5 style={{ margin: '0 0 0.25rem 0', fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Objetivo Mental</h5>
                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>{info.mentalGoal}</p>
                </div>

            </ContentModal>
        </>
    );
};
