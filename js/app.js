// ✅ app.js (versión con depuración para analizar estructura de aprendices)
import { verificarSesion, cerrarSesion } from './validarIngreso.js';
import { obtenerFichasADSO } from './fichasADSO.js';
import { obtenerAprendicesFicha } from './aprendicesFicha.js';

let fichasData = null;
let aprendicesData = null;
let fichaSeleccionada = null;

document.addEventListener('DOMContentLoaded', async () => {
  const usuario = verificarSesion();
  if (!usuario) return;

  document.getElementById('nombreUsuario').textContent = usuario;

  document.getElementById('btnSalir').addEventListener('click', cerrarSesion);
  document.getElementById('selectFicha').addEventListener('change', manejarCambioFicha);
  document.getElementById('selectAprendiz').addEventListener('change', manejarCambioAprendiz);

  await cargarFichas();
});

async function cargarFichas() {
  try {
    fichasData = await obtenerFichasADSO();

    const selectFicha = document.getElementById('selectFicha');
    selectFicha.innerHTML = '<option value="">SELECCIONE</option>';

    if (fichasData && fichasData.fichas) {
      fichasData.fichas.forEach((ficha, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = ficha.codigo;
        option.dataset.url = ficha.url;
        selectFicha.appendChild(option);
      });
    }
  } catch (error) {
    alert('Error al cargar las fichas. Verifique su conexión a internet.');
    console.error('Error:', error);
  }
}

async function manejarCambioFicha(event) {
  const selectElement = event.target;
  const fichaIndex = selectElement.value;
  const selectAprendiz = document.getElementById('selectAprendiz');
  limpiarDatosAprendiz();

  if (!fichaIndex) {
    selectAprendiz.innerHTML = '<option value="">Seleccione primero una ficha</option>';
    selectAprendiz.disabled = true;
    return;
  }

  const urlFicha = selectElement.selectedOptions[0].dataset.url;
  fichaSeleccionada = fichasData.fichas[fichaIndex];
  document.getElementById('fichaNumber').textContent = `Ficha ${fichaSeleccionada.codigo}`;

  try {
    selectAprendiz.disabled = true;
    selectAprendiz.innerHTML = '<option value="">Cargando aprendices...</option>';

    aprendicesData = await obtenerAprendicesFicha(urlFicha);

    selectAprendiz.innerHTML = '<option value="">Seleccione un aprendiz</option>';

    if (aprendicesData && Array.isArray(aprendicesData.aprendices) && aprendicesData.aprendices.length > 0) {
      aprendicesData.aprendices.forEach((aprendiz, index) => {
        const doc =
          aprendiz.numeroDocumento ||
          aprendiz.numero_documento ||
          aprendiz.documento ||
          aprendiz.documentoIdentidad ||
          aprendiz.documento_identidad ||
          aprendiz.id ||
          `Aprendiz ${index + 1}`;

        const option = document.createElement('option');
        option.value = index;
        option.textContent = doc;
        selectAprendiz.appendChild(option);
      });

      selectAprendiz.disabled = false;

      if (aprendicesData.aprendices[0].programa || aprendicesData.aprendices[0].Programa) {
        document.getElementById('programa').value =
          aprendicesData.aprendices[0].programa ||
          aprendicesData.aprendices[0].Programa;
      }
    } else {
      selectAprendiz.innerHTML = '<option value="">No hay aprendices disponibles</option>';
    }
  } catch (error) {
    alert('Error al cargar los aprendices de la ficha.');
    console.error('Error:', error);
    selectAprendiz.innerHTML = '<option value="">Error al cargar aprendices</option>';
  }
}

function manejarCambioAprendiz(event) {
  const aprendizIndex = event.target.value;
  if (!aprendizIndex) {
    limpiarDatosAprendiz();
    return;
  }

  const aprendiz = aprendicesData.aprendices[aprendizIndex];
  mostrarDatosAprendiz(aprendiz);
}

function mostrarDatosAprendiz(aprendiz) {
  const primerNombre = aprendiz.primerNombre || aprendiz.primer_nombre || aprendiz.nombres || aprendiz.nombre || '';
  const segundoNombre = aprendiz.segundoNombre || aprendiz.segundo_nombre || '';
  const primerApellido = aprendiz.primerApellido || aprendiz.primer_apellido || aprendiz.apellidos || aprendiz.apellido || '';
  const segundoApellido = aprendiz.segundoApellido || aprendiz.segundo_apellido || '';

  document.getElementById('nombres').value = `${primerNombre} ${segundoNombre}`.trim();
  document.getElementById('apellidos').value = `${primerApellido} ${segundoApellido}`.trim();
  document.getElementById('estadoAprendiz').value = aprendiz.estado || aprendiz.estado_aprendiz || 'N/A';

  const competencias = aprendiz.competencias || [];
  let totalEvaluados = 0;
  let totalPorEvaluar = 0;

  const tbody = document.getElementById('tablaJuicios');
  tbody.innerHTML = '';

  competencias.forEach(competencia => {
    const resultados = competencia.resultadosAprendizaje || competencia.resultados_aprendizaje || [];

    resultados.forEach((resultado, index) => {
      const juicioEvaluacion = resultado.juicioEvaluacion || resultado.juicio_evaluacion || 'POR EVALUAR';
      const fechaHora = resultado.fechaHora || resultado.fecha_hora || '';
      const instructor = resultado.funcionarioEvaluo || resultado.funcionario_evaluo || '';

      if (juicioEvaluacion === 'APROBADO') totalEvaluados++;
      else if (juicioEvaluacion === 'POR EVALUAR') totalPorEvaluar++;

      const tr = document.createElement('tr');
      if (index === 0) {
        const tdCompetencia = document.createElement('td');
        tdCompetencia.textContent = competencia.competencia || competencia.nombre || '';
        tdCompetencia.rowSpan = resultados.length;
        tdCompetencia.className = 'cell-competencia';
        tr.appendChild(tdCompetencia);
      }

      const tdResultado = document.createElement('td');
      tdResultado.textContent = resultado.resultadoAprendizaje || resultado.resultado_aprendizaje || '';
      tr.appendChild(tdResultado);

      const tdJuicio = document.createElement('td');
      tdJuicio.textContent = juicioEvaluacion;
      tdJuicio.className = juicioEvaluacion === 'APROBADO' ? 'status-approved' : 'status-pending';
      tr.appendChild(tdJuicio);

      const tdFecha = document.createElement('td');
      tdFecha.textContent = fechaHora || '-';
      tr.appendChild(tdFecha);

      const tdInstructor = document.createElement('td');
      tdInstructor.textContent = instructor || '-';
      tr.appendChild(tdInstructor);

      tbody.appendChild(tr);
    });
  });

  if (tbody.children.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="no-data">No hay juicios registrados para este aprendiz</td></tr>';
  }

  document.getElementById('totalEvaluados').textContent = totalEvaluados;
  document.getElementById('totalPorEvaluar').textContent = totalPorEvaluar;
}

function limpiarDatosAprendiz() {
  document.getElementById('nombres').value = '';
  document.getElementById('apellidos').value = '';
  document.getElementById('estadoAprendiz').value = '';
  document.getElementById('programa').value = '';
  document.getElementById('totalEvaluados').textContent = '0';
  document.getElementById('totalPorEvaluar').textContent = '0';
  document.getElementById('fichaNumber').textContent = '';

  const tbody = document.getElementById('tablaJuicios');
  tbody.innerHTML = '<tr><td colspan="5" class="no-data">Seleccione una ficha y un aprendiz para ver los juicios</td></tr>';
}
