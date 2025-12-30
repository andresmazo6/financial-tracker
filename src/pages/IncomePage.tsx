import React, { useState } from 'react';
import { calculateDistribution } from '../services/financialEngine';
import { CATEGORY_DETAILS } from '../data/categoryContent';
import { DistributionCard } from '../components/DistributionCard';
import { LocalStorageService } from '../services/storage';
import { v4 as uuidv4 } from 'uuid';

export const IncomePage: React.FC = () => {
    const [amount, setAmount] = useState<string>('');
    const [feedback, setFeedback] = useState<string | null>(null);

    const numericAmount = parseFloat(amount.replace(/[^0-9.]/g, '')) || 0;
    const distribution = calculateDistribution(numericAmount);

    const handleSave = () => {
        if (numericAmount <= 0) return;

        LocalStorageService.addIngreso({
            IngresoID: uuidv4(),
            Fecha: new Date().toISOString(),
            TipoIngreso: 'Principal',
            Valor: numericAmount
        });

        setFeedback("✅ Ingreso distribuido y guardado exitosamente.");
        setTimeout(() => {
            setFeedback(null);
            setAmount('');
        }, 2500);
    };

    return (
        <div className="container">
            {/* Input Section */}
            <section style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Centralizador de Ingresos</h2>
                <div className="card" style={{ padding: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                        Monto a Distribuir
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="$0"
                            style={{
                                fontSize: '2rem',
                                flex: 1,
                                border: 'none',
                                borderBottom: '2px solid var(--border-subtle)',
                                backgroundColor: 'transparent',
                                color: 'var(--text-primary)',
                                fontFamily: 'var(--font-base)',
                                fontWeight: 700,
                                outline: 'none',
                            }}
                        />
                        {numericAmount > 0 && (
                            <button
                                className="btn-primary"
                                onClick={handleSave}
                                style={{ width: 'auto', padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}
                            >
                                Guardar
                            </button>
                        )}
                    </div>
                    {feedback && <p style={{ color: 'var(--color-brand-green)', marginTop: '0.5rem', fontWeight: 500 }}>{feedback}</p>}
                </div>
            </section>

            {/* Distribution List */}
            <section>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Tu Estructura Ideal
                </h3>

                <div style={{ paddingBottom: '2rem' }}>
                    <DistributionCard info={CATEGORY_DETAILS.GASTOS_FIJOS} amount={distribution.gastosFijos} />
                    <DistributionCard info={CATEGORY_DETAILS.VIDA_SOCIAL} amount={distribution.vidaSocial} />
                    <DistributionCard info={CATEGORY_DETAILS.COLCHON} amount={distribution.colchon} />
                    <DistributionCard info={CATEGORY_DETAILS.INVERSION} amount={distribution.inversion} />
                    <DistributionCard info={CATEGORY_DETAILS.EDUCACION} amount={distribution.educacion} />
                    <DistributionCard info={CATEGORY_DETAILS.CONTRIBUCION} amount={distribution.contribucion} />
                </div>
            </section>
        </div>
    );
};
