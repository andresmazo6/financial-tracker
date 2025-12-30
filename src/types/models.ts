export type EntityID = string;

export interface ConfigGeneral {
    ConfigID: EntityID;
    FechaInicioSeguimiento: string; // ISO Date
    IngresoMensualBase: number;
    EstiloVisual: 'dia' | 'noche';
    FraseMotivadoraActiva: string;
}

export interface Porcentaje {
    PorcentajeID: EntityID;
    Categoria: 'GastosFijos' | 'VidaSocial' | 'Colchon' | 'Inversion' | 'Educacion' | 'Contribucion';
    Porcentaje: number; // 0.0 to 1.0
    FechaVigenciaInicio: string;
    FechaVigenciaFin?: string;
}

export interface Ingreso {
    IngresoID: EntityID;
    Fecha: string;
    TipoIngreso: 'Principal' | 'Extra' | 'Variable';
    Valor: number;
    Observaciones?: string;
}

export interface DistribucionMensual {
    DistribucionID: EntityID;
    Mes: string; // "YYYY-MM"
    Categoria: string;
    ValorAsignado: number;
    IngresoID: EntityID;
}

export interface SeguimientoMensual {
    SeguimientoID: EntityID;
    Mes: string; // "YYYY-MM"
    PatrimonioInicial: number;
    PatrimonioFinal: number;
    VariacionMensual: number;
    Observaciones?: string;
}

export interface InversionResumen {
    InversionID: EntityID;
    TipoInversion: 'Cripto' | 'Ahorro' | 'Estable' | 'Reserva';
    ValorTotal: number;
    FechaActualizacion: string;
}

// General Investment Models
export interface InversionItem {
    ItemID: EntityID;
    Nombre: string;
    Simbolo: string; // BTC, ETH, USDT, CASH
    Tipo: 'CRIPTO' | 'INTERES_COMPUESTO' | 'INVERSION_SEGURA' | 'RESERVA_ESTRATEGICA';
    Cantidad: number;
    PrecioPromedio: number;
    PrecioActual: number; // For manual updates or API
}

export interface MovimientoInversion {
    MovimientoID: EntityID;
    ItemID: EntityID;
    Fecha: string;
    TipoMovimiento: 'COMPRA' | 'VENTA' | 'INTERES';
    Cantidad: number;
    Precio: number;
    Total: number;
}
