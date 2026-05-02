// lib/normalize.ts

// Letras "raras" que NFD no descompone bien
const SPECIAL_CHARS: Record<string, string> = {
    'ø': 'o', 'Ø': 'O',
    'ł': 'l', 'Ł': 'L',
    'đ': 'd', 'Đ': 'D',
    'ß': 'ss',
    'æ': 'ae', 'Æ': 'AE',
    'œ': 'oe', 'Œ': 'OE',
    'þ': 'th', 'Þ': 'TH',
    'ð': 'd', 'Ð': 'D',
    'ı': 'i', 'İ': 'I', // turca: i sin punto / I con punto
  }
  
  /**
   * Normaliza un texto para búsqueda fuzzy:
   *  - quita tildes y diacríticos
   *  - reemplaza letras raras (ø, ł, đ, etc.)
   *  - pasa a minúsculas
   *  - colapsa espacios
   */
  export function normalize(text: string | null | undefined): string {
    if (!text) return ''
  
    // 1. Reemplazar caracteres especiales que NFD no maneja
    let result = text
    for (const [char, replacement] of Object.entries(SPECIAL_CHARS)) {
      result = result.split(char).join(replacement)
    }
  
    // 2. Descomponer y quitar diacríticos
    result = result.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  
    // 3. Lowercase + colapsar espacios
    return result.toLowerCase().trim().replace(/\s+/g, ' ')
  }
  
  /**
   * Devuelve true si `query` matchea con cualquiera de los `targets`
   * usando match parcial (la query puede estar al medio del target).
   */
  export function matchesQuery(query: string, ...targets: (string | null | undefined)[]): boolean {
    const normalizedQuery = normalize(query)
    if (!normalizedQuery) return true // si la query está vacía, todo matchea
  
    return targets.some(target => normalize(target).includes(normalizedQuery))
  }