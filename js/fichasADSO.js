export async function obtenerFichasADSO() {
  try {
    const url = 'https://raw.githubusercontent.com/CesarMCuellarCha/apis/refs/heads/main/JUICIOS_ADSO.json';
    const response = await fetch(url);

    if (!response.ok) throw new Error('Error al obtener las fichas');
    const data = await response.json();

    // Normaliza: si la API devuelve un array, lo envuelve en { fichas: [...] }
    return Array.isArray(data) ? { fichas: data } : data;
  } catch (error) {
    console.error('Error en obtenerFichasADSO:', error);
    throw error;
  }
}
