export async function obtenerAprendicesFicha(urlFicha) {
  try {
    const response = await fetch(urlFicha);
    if (!response.ok) {
      throw new Error(`Error al obtener los aprendices: ${response.status}`);
    }

    const data = await response.json();
    
    if (!Array.isArray(data)) {
      console.error('La API no devolvió un array');
      return { aprendices: [] };
    }

    const aprendicesMap = new Map();
    
    data.forEach(registro => {
      const doc = registro['Número de Documento'] || registro['numeroDocumento'] || registro['documento'];
      
      if (!doc) return;
      
      if (!aprendicesMap.has(doc)) {
        aprendicesMap.set(doc, {
          numeroDocumento: doc,
          primerNombre: registro['Nombre'] || registro['nombre'] || '',
          primerApellido: registro['Apellidos'] || registro['apellidos'] || '',
          estado: registro['Estado'] || registro['estado'] || 'N/A',
          programa: registro['PROGRAMA'] || registro['programa'] || '',
          competencias: []
        });
      }
      
      const aprendiz = aprendicesMap.get(doc);
      const competenciaNombre = registro['Competencia'] || registro['competencia'] || '';
      let competencia = aprendiz.competencias.find(c => c.competencia === competenciaNombre);
      
      if (!competencia) {
        competencia = {
          competencia: competenciaNombre,
          resultadosAprendizaje: []
        };
        aprendiz.competencias.push(competencia);
      }
      
      competencia.resultadosAprendizaje.push({
        resultadoAprendizaje: registro['Resultado de Aprendizaje'] || registro['resultado_aprendizaje'] || '',
        juicioEvaluacion: registro['Juicio de Evaluación'] || registro['juicio_evaluacion'] || 'POR EVALUAR',
        fechaHora: registro['Fecha y Hora del Juicio Evaluativo'] || registro['fecha_hora'] || '',
        funcionarioEvaluo: registro['Funcionario que registro el juicio evaluativo'] || registro['funcionario'] || ''
      });
    });

    const aprendices = Array.from(aprendicesMap.values());
    
    return { aprendices };
  } catch (error) {
    console.error('Error en obtenerAprendicesFicha:', error);
    throw error;
  }
}
