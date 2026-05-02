// lib/flag-codes.ts

/**
 * Mapeo de códigos FIFA (3 letras) a códigos ISO (2 letras)
 * que usa la librería flag-icons.
 *
 * Casos especiales:
 *  - ENG, SCO usan códigos GB regionales: gb-eng, gb-sct
 *  - RSA = za (Sudáfrica), KSA = sa (Arabia Saudita), etc.
 */
export const FIFA_TO_ISO: Record<string, string> = {
    ARG: 'ar', // Argentina
    ALG: 'dz', // Argelia
    AUS: 'au', // Australia
    AUT: 'at', // Austria
    BEL: 'be', // Bélgica
    BIH: 'ba', // Bosnia-Herzegovina
    BRA: 'br', // Brasil
    CAN: 'ca', // Canadá
    CIV: 'ci', // Costa de Marfil
    COD: 'cd', // RD Congo
    COL: 'co', // Colombia
    CPV: 'cv', // Cabo Verde
    CRO: 'hr', // Croacia
    CUW: 'cw', // Curazao
    CZE: 'cz', // República Checa
    ECU: 'ec', // Ecuador
    EGY: 'eg', // Egipto
    ENG: 'gb-eng', // Inglaterra (subdivisión UK)
    ESP: 'es', // España
    FRA: 'fr', // Francia
    GER: 'de', // Alemania
    GHA: 'gh', // Ghana
    HAI: 'ht', // Haití
    IRN: 'ir', // Irán
    IRQ: 'iq', // Irak
    JOR: 'jo', // Jordania
    JPN: 'jp', // Japón
    KOR: 'kr', // Corea del Sur
    KSA: 'sa', // Arabia Saudita
    MAR: 'ma', // Marruecos
    MEX: 'mx', // México
    NED: 'nl', // Países Bajos
    NOR: 'no', // Noruega
    NZL: 'nz', // Nueva Zelanda
    PAN: 'pa', // Panamá
    PAR: 'py', // Paraguay
    POR: 'pt', // Portugal
    QAT: 'qa', // Qatar
    RSA: 'za', // Sudáfrica
    SCO: 'gb-sct', // Escocia (subdivisión UK)
    SEN: 'sn', // Senegal
    SUI: 'ch', // Suiza
    SWE: 'se', // Suecia
    TUN: 'tn', // Túnez
    TUR: 'tr', // Turquía
    URU: 'uy', // Uruguay
    USA: 'us', // Estados Unidos
    UZB: 'uz', // Uzbekistán
  }
  
  export function getFlagClass(fifaCode: string | null | undefined): string {
    if (!fifaCode) return ''
    const iso = FIFA_TO_ISO[fifaCode]
    return iso ? `fi fi-${iso}` : ''
  }