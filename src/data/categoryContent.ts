export interface CategoryInfo {
    id: string;
    title: string;
    percentage: number;
    color: string;
    definition: string;
    includes: string[];
    excludes: string[];
    mentalGoal: string;
}

export const CATEGORY_DETAILS: Record<string, CategoryInfo> = {
    GASTOS_FIJOS: {
        id: 'GASTOS_FIJOS',
        title: 'Gastos Fijos Esenciales',
        percentage: 0.42,
        color: '#ef4444',
        definition: 'Este rubro no se negocia, es la base de tu estabilidad.',
        includes: [
            'Arriendo / administración',
            'Servicios (agua, luz, gas)',
            'Internet y celular',
            'Mercado base (no salidas)',
            'Transporte cotidiano',
            'Salud (EPS, medicamentos básicos)'
        ],
        excludes: [
            'Rappi por antojo',
            'Cafés sociales',
            'Salidas',
            'Compras impulsivas'
        ],
        mentalGoal: 'Mi vida funciona sin estrés porque mis básicos están cubiertos.'
    },
    VIDA_SOCIAL: {
        id: 'VIDA_SOCIAL',
        title: 'Vida Social y Disfrute',
        percentage: 0.12,
        color: '#20B2E3',
        definition: 'Prioridad emocional. Disfrutar la vida con orden, no con descontrol.',
        includes: [
            'Salidas sociales',
            'Citas',
            'Cafés',
            'Restaurantes',
            'Cine, eventos',
            'Planes espontáneos'
        ],
        excludes: [],
        mentalGoal: 'Disfruto la vida con orden, no con descontrol.'
    },
    COLCHON: {
        id: 'COLCHON',
        title: 'Colchón Financiero',
        percentage: 0.16,
        color: '#2EA0E6',
        definition: 'Seguridad real. Respaldo mental ante lo inesperado.',
        includes: [
            'Ahorro de emergencia',
            'Cuenta remunerada',
            'Liquidez inmediata',
            'Dinero para imprevistos'
        ],
        excludes: [
            'Inversiones de riesgo',
            'Préstamos a terceros',
            'Dinero para ocio'
        ],
        mentalGoal: 'Tengo respaldo. Nada me desestabiliza.'
    },
    INVERSION: {
        id: 'INVERSION',
        title: 'Inversión Largo Plazo',
        percentage: 0.20,
        color: '#9920E3',
        definition: 'Tu Yo del futuro. Este dinero trabaja incluso cuando tú descansas.',
        includes: [
            'Inversiones estructuradas',
            'Cripto (con estrategia)',
            'Fondos',
            'Activos con visión 3–10 años'
        ],
        excludes: [
            'Trading emocional',
            'Apuestas',
            'Movimientos impulsivos'
        ],
        mentalGoal: 'Mi dinero trabaja incluso cuando yo descanso.'
    },
    EDUCACION: {
        id: 'EDUCACION',
        title: 'Educación & Proyectos',
        percentage: 0.08,
        color: '#f59e0b',
        definition: 'Todo lo que te haga crecer, aunque no genere dinero inmediato.',
        includes: [
            'Cursos, Libros, Certificaciones',
            'Idiomas',
            'Software, Dominios, Hosting',
            'Validación de ideas (IA, apps)'
        ],
        excludes: [],
        mentalGoal: 'Cada peso aquí aumenta mi capacidad futura.'
    },
    CONTRIBUCION: {
        id: 'CONTRIBUCION',
        title: 'Contribución & Propósito',
        percentage: 0.02,
        color: '#2EE69E',
        definition: 'Pequeño, constante y con intención.',
        includes: [
            'Fundación de animales',
            'Apoyo familiar consciente',
            'Donación recurrente'
        ],
        excludes: [],
        mentalGoal: 'Dar es recibir.'
    }
};
