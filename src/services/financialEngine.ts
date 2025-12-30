/**
 * Financial Distribution Engine
 * Implements the rigid percentage rules for income allocation.
 */

export interface DistributionResult {
    gastosFijos: number;    // 42%
    vidaSocial: number;     // 12%
    colchon: number;        // 16%
    inversion: number;      // 20%
    educacion: number;      // 8%
    contribucion: number;   // 2%
}

export const DISTRIBUTION_RULES = {
    GASTOS_FIJOS: 0.42,
    VIDA_SOCIAL: 0.12,
    COLCHON: 0.16,
    INVERSION: 0.20,
    EDUCACION: 0.08,
    CONTRIBUCION: 0.02,
};

export const calculateDistribution = (totalIncome: number): DistributionResult => {
    return {
        gastosFijos: totalIncome * DISTRIBUTION_RULES.GASTOS_FIJOS,
        vidaSocial: totalIncome * DISTRIBUTION_RULES.VIDA_SOCIAL,
        colchon: totalIncome * DISTRIBUTION_RULES.COLCHON,
        inversion: totalIncome * DISTRIBUTION_RULES.INVERSION,
        educacion: totalIncome * DISTRIBUTION_RULES.EDUCACION,
        contribucion: totalIncome * DISTRIBUTION_RULES.CONTRIBUCION,
    };
};

export interface InvestmentDistributionResult {
    crypto: number;         // 30%
    ahorroComposite: number;// 30%
    stable: number;         // 25%
    reserva: number;        // 15%
}

export const INVESTMENT_RULES = {
    CRYPTO: 0.30,
    AHORRO: 0.30,
    STABLE: 0.25,
    RESERVA: 0.15,
};

export const calculateInvestmentDistribution = (totalInvestment: number): InvestmentDistributionResult => {
    return {
        crypto: totalInvestment * INVESTMENT_RULES.CRYPTO,
        ahorroComposite: totalInvestment * INVESTMENT_RULES.AHORRO,
        stable: totalInvestment * INVESTMENT_RULES.STABLE,
        reserva: totalInvestment * INVESTMENT_RULES.RESERVA,
    };
};
