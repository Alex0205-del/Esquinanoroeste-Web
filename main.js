'use strict';

var EPSILON = 1e-9;
var MAX_DIMENSION = 50;

function obtener(id) {
  return document.getElementById(id);
}

function mostrarMensaje(texto, tipo) {
  var mensaje = obtener('mensaje');
  if (!mensaje) {
    return;
  }
  mensaje.textContent = texto || '';
  mensaje.className = 'mensaje' + (tipo ? ' ' + tipo : '');
}

function limpiarNodo(id) {
  var nodo = obtener(id);
  if (nodo && nodo.parentNode) {
    nodo.parentNode.removeChild(nodo);
  }
}

function limpiarInvalidos() {
  var invalidos = document.querySelectorAll('.invalido');
  for (var i = 0; i < invalidos.length; i++) {
    invalidos[i].classList.remove('invalido');
  }
}

function formatearNumero(valor) {
  if (!isFinite(valor)) {
    return '';
  }
  var redondeado = Math.round((valor + Number.EPSILON) * 1e6) / 1e6;
  if (Object.is(redondeado, -0)) {
    redondeado = 0;
  }
  return String(redondeado);
}

function agregarTexto(elemento, texto) {
  elemento.appendChild(document.createTextNode(texto));
}

function agregarFuerte(elemento, texto) {
  var fuerte = document.createElement('strong');
  fuerte.textContent = texto;
  elemento.appendChild(fuerte);
}

function crearCelda(texto, etiqueta, clase) {
  var celda = document.createElement(etiqueta || 'td');
  celda.textContent = texto;
  if (clase) {
    celda.className = clase;
  }
  return celda;
}

function crearInput(id, clase, placeholder, etiquetaAccesible) {
  var input = document.createElement('input');
  input.type = 'number';
  input.step = 'any';
  input.min = '0';
  input.id = id;
  input.className = clase;
  input.placeholder = placeholder;
  input.setAttribute('aria-label', etiquetaAccesible);
  return input;
}

function leerDimension(id, nombre) {
  var input = obtener(id);
  var valorTexto = input ? input.value.trim() : '';
  if (valorTexto === '') {
    mostrarMensaje('Ingresa el número de ' + nombre + '.', 'error');
    if (input) {
      input.focus();
    }
    return null;
  }
  var valor = Number(valorTexto);
  if (!isFinite(valor) || Math.floor(valor) !== valor || valor < 1 || valor > MAX_DIMENSION) {
    mostrarMensaje(
      'El número de ' + nombre + ' debe ser un entero entre 1 y ' + MAX_DIMENSION + '.',
      'error'
    );
    if (input) {
      input.focus();
    }
    return null;
  }
  return valor;
}

function leerNumero(id) {
  var input = obtener(id);
  if (!input) {
    return NaN;
  }
  var texto = input.value.trim();
  if (texto === '') {
    return NaN;
  }
  return Number(texto);
}

function calcularTotalesEntrada(fuentes, destinos) {
  var totalOferta = 0;
  var totalDemanda = 0;
  var hayOferta = false;
  var hayDemanda = false;

  for (var i = 1; i <= fuentes; i++) {
    var inputOferta = obtener('t' + i + '_' + (destinos + 1));
    if (inputOferta && inputOferta.value.trim() !== '') {
      var oferta = Number(inputOferta.value);
      if (isFinite(oferta)) {
        totalOferta += oferta;
        hayOferta = true;
      }
    }
  }

  for (var j = 1; j <= destinos; j++) {
    var inputDemanda = obtener('t' + (fuentes + 1) + '_' + j);
    if (inputDemanda && inputDemanda.value.trim() !== '') {
      var demanda = Number(inputDemanda.value);
      if (isFinite(demanda)) {
        totalDemanda += demanda;
        hayDemanda = true;
      }
    }
  }

  return {
    totalOferta: totalOferta,
    totalDemanda: totalDemanda,
    hayOferta: hayOferta,
    hayDemanda: hayDemanda
  };
}

function actualizarBalance() {
  var celda = obtener('balance-esquina');
  if (!celda) {
    return;
  }

  var inputFil = obtener('fil');
  var inputCol = obtener('col');
  var fuentes = inputFil ? Number(inputFil.value) : NaN;
  var destinos = inputCol ? Number(inputCol.value) : NaN;
  if (!isFinite(fuentes) || !isFinite(destinos) || fuentes < 1 || destinos < 1) {
    return;
  }

  var totales = calcularTotalesEntrada(fuentes, destinos);
  var valores = celda.querySelector('.balance-valores');
  var estado = celda.querySelector('.balance-estado');
  if (!valores || !estado) {
    return;
  }

  valores.textContent = formatearNumero(totales.totalOferta) + ' / ' + formatearNumero(totales.totalDemanda);
  celda.classList.remove('balance-ok', 'balance-error', 'balance-vacio');

  if (!totales.hayOferta && !totales.hayDemanda) {
    celda.classList.add('balance-vacio');
    estado.textContent = 'Oferta / Demanda';
    celda.title = 'Ingresa las ofertas y demandas para comprobar el balance';
    return;
  }

  var tolerancia = 1e-9 * Math.max(1, Math.abs(totales.totalOferta), Math.abs(totales.totalDemanda));
  var diferencia = Math.abs(totales.totalOferta - totales.totalDemanda);
  if (diferencia <= tolerancia) {
    celda.classList.add('balance-ok');
    estado.textContent = 'Balanceado';
    celda.title = 'Oferta total = Demanda total';
  } else {
    celda.classList.add('balance-error');
    estado.textContent = 'Diferencia: ' + formatearNumero(diferencia);
    celda.title = 'Desbalanceado: la oferta total y la demanda total no coinciden';
  }
}

function generaTabla() {
  limpiarInvalidos();
  var fuentes = leerDimension('fil', 'fuentes');
  if (fuentes === null) {
    return;
  }
  var destinos = leerDimension('col', 'destinos');
  if (destinos === null) {
    return;
  }

  limpiarNodo('tabla');
  limpiarNodo('tablas');
  mostrarMensaje('', '');

  var zonaTabla = obtener('zona-tabla') || document.body;
  var formu = document.createElement('form');
  formu.id = 'tabla';
  formu.addEventListener('submit', function (evento) {
    evento.preventDefault();
  });
  formu.addEventListener('keydown', function (evento) {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      resuelve();
    }
  });

  var table = document.createElement('table');
  table.className = 'tabla-datos';

  var thead = document.createElement('thead');
  var trHead = document.createElement('tr');
  trHead.appendChild(crearCelda('Fuente / Destino', 'td', 'esquina'));
  for (var j = 1; j <= destinos; j++) {
    trHead.appendChild(crearCelda('Destino ' + j, 'td', 'encabezado'));
  }
  trHead.appendChild(crearCelda('Oferta', 'td', 'encabezado oferta'));
  thead.appendChild(trHead);
  table.appendChild(thead);

  var tbody = document.createElement('tbody');
  for (var i = 1; i <= fuentes; i++) {
    var fila = document.createElement('tr');
    fila.appendChild(crearCelda('Fuente ' + i, 'td', 'etiqueta'));

    for (var jCosto = 1; jCosto <= destinos; jCosto++) {
      var tdCosto = document.createElement('td');
      var inputCosto = crearInput(
        't' + i + '_' + jCosto,
        'celda costo',
        'Costo',
        'Costo de Fuente ' + i + ' a Destino ' + jCosto
      );
      tdCosto.appendChild(inputCosto);
      fila.appendChild(tdCosto);
    }

    var tdOferta = document.createElement('td');
    var inputOferta = crearInput(
      't' + i + '_' + (destinos + 1),
      'celda oferta',
      'Oferta',
      'Oferta de Fuente ' + i
    );
    tdOferta.appendChild(inputOferta);
    fila.appendChild(tdOferta);
    tbody.appendChild(fila);
  }

  var filaDemanda = document.createElement('tr');
  filaDemanda.appendChild(crearCelda('Demanda', 'td', 'etiqueta'));
  for (var jDemanda = 1; jDemanda <= destinos; jDemanda++) {
    var tdDemanda = document.createElement('td');
    var inputDemanda = crearInput(
      't' + (fuentes + 1) + '_' + jDemanda,
      'celda demanda',
      'Demanda',
      'Demanda de Destino ' + jDemanda
    );
    tdDemanda.appendChild(inputDemanda);
    filaDemanda.appendChild(tdDemanda);
  }
  var celdaBalance = document.createElement('td');
  celdaBalance.id = 'balance-esquina';
  celdaBalance.className = 'esquina balance balance-vacio';
  celdaBalance.title = 'Oferta total / Demanda total';

  var valoresBalance = document.createElement('span');
  valoresBalance.className = 'balance-valores';
  valoresBalance.textContent = '0 / 0';
  celdaBalance.appendChild(valoresBalance);

  var estadoBalance = document.createElement('span');
  estadoBalance.className = 'balance-estado';
  estadoBalance.textContent = 'Oferta / Demanda';
  celdaBalance.appendChild(estadoBalance);
  filaDemanda.appendChild(celdaBalance);
  tbody.appendChild(filaDemanda);
  table.appendChild(tbody);

  var boton = document.createElement('input');
  boton.type = 'button';
  boton.id = 'datos_table';
  boton.className = 'boton-resolver';
  boton.value = 'Resolver';
  boton.addEventListener('click', resuelve);

  formu.appendChild(table);
  formu.appendChild(boton);
  zonaTabla.appendChild(formu);

  var inputsTabla = formu.querySelectorAll('input.celda');
  for (var c = 0; c < inputsTabla.length; c++) {
    inputsTabla[c].addEventListener('input', actualizarBalance);
  }
  actualizarBalance();

  var instrucciones = obtener('instrucciones');
  if (instrucciones) {
    instrucciones.style.display = 'none';
  }
  obtener('form1').style.display = 'none';
  obtener('repito').style.display = 'inline-block';

  var primerInput = obtener('t1_1');
  if (primerInput) {
    primerInput.focus();
  }
}

function atras() {
  limpiarInvalidos();
  limpiarNodo('tabla');
  limpiarNodo('tablas');
  mostrarMensaje('', '');
  var instrucciones = obtener('instrucciones');
  if (instrucciones) {
    instrucciones.style.display = 'block';
  }
  obtener('form1').style.display = 'block';
  obtener('repito').style.display = 'none';

  var fil = obtener('fil');
  if (fil) {
    fil.focus();
  }
}

function resuelve() {
  limpiarInvalidos();

  if (!obtener('tabla')) {
    mostrarMensaje('Primero genera una tabla.', 'error');
    return;
  }

  var fuentes = leerDimension('fil', 'fuentes');
  if (fuentes === null) {
    return;
  }
  var destinos = leerDimension('col', 'destinos');
  if (destinos === null) {
    return;
  }

  limpiarNodo('tablas');

  var costos = [];
  var ofertas = [];
  var demandas = [];
  var campoInvalido = null;

  for (var i = 0; i < fuentes && !campoInvalido; i++) {
    var filaCostos = [];
    for (var j = 0; j < destinos; j++) {
      var idCosto = 't' + (i + 1) + '_' + (j + 1);
      var costo = leerNumero(idCosto);
      if (!isFinite(costo) || costo < 0) {
        campoInvalido = obtener(idCosto);
        break;
      }
      filaCostos.push(costo);
    }
    if (campoInvalido) {
      break;
    }
    costos.push(filaCostos);

    var idOferta = 't' + (i + 1) + '_' + (destinos + 1);
    var oferta = leerNumero(idOferta);
    if (!isFinite(oferta) || oferta < 0) {
      campoInvalido = obtener(idOferta);
      break;
    }
    ofertas.push(oferta);
  }

  if (!campoInvalido) {
    for (var jDemanda = 0; jDemanda < destinos; jDemanda++) {
      var idDemanda = 't' + (fuentes + 1) + '_' + (jDemanda + 1);
      var demanda = leerNumero(idDemanda);
      if (!isFinite(demanda) || demanda < 0) {
        campoInvalido = obtener(idDemanda);
        break;
      }
      demandas.push(demanda);
    }
  }

  if (campoInvalido) {
    mostrarMensaje(
      'Completa todas las celdas con números válidos mayores o iguales a 0.',
      'error'
    );
    campoInvalido.classList.add('invalido');
    campoInvalido.focus();
    return;
  }

  var totalOferta = 0;
  for (var a = 0; a < ofertas.length; a++) {
    totalOferta += ofertas[a];
  }
  var totalDemanda = 0;
  for (var b = 0; b < demandas.length; b++) {
    totalDemanda += demandas[b];
  }

  var tolerancia = 1e-9 * Math.max(1, Math.abs(totalOferta), Math.abs(totalDemanda));
  var diferenciaBalance = Math.abs(totalOferta - totalDemanda);
  if (diferenciaBalance > tolerancia) {
    var sugerencia;
    if (totalOferta > totalDemanda) {
      sugerencia = 'Falta demanda por ' + formatearNumero(diferenciaBalance) +
        '. Puedes agregar un destino ficticio (dummy) con demanda ' +
        formatearNumero(diferenciaBalance) + ' y costo 0 en todas las fuentes.';
    } else {
      sugerencia = 'Falta oferta por ' + formatearNumero(diferenciaBalance) +
        '. Puedes agregar una fuente ficticia (dummy) con oferta ' +
        formatearNumero(diferenciaBalance) + ' y costo 0 en todos los destinos.';
    }
    mostrarMensaje(
      'No se puede resolver: la oferta total (' + formatearNumero(totalOferta) +
        ') debe ser igual a la demanda total (' + formatearNumero(totalDemanda) +
        '). Diferencia: ' + formatearNumero(diferenciaBalance) + '. ' + sugerencia,
      'error'
    );
    return;
  }

  mostrarMensaje('', '');
  var resultado = algoritmoEsquina(costos, ofertas, demandas);
  mostrarResultado(resultado, costos, ofertas, demandas, fuentes, destinos);
}

function algoritmoEsquina(costos, ofertas, demandas) {
  var ofertaRestante = ofertas.slice();
  var demandaRestante = demandas.slice();
  var asignaciones = [];
  var pasos = [];
  var total = 0;
  var fila = 0;
  var columna = 0;
  var numFilas = costos.length;
  var numColumnas = costos[0] ? costos[0].length : 0;

  while (fila < numFilas && columna < numColumnas) {
    var ofertaDisponible = ofertaRestante[fila];
    var demandaDisponible = demandaRestante[columna];
    var cantidad = Math.min(ofertaDisponible, demandaDisponible);
    var costoUnitario = costos[fila][columna];
    var subtotal = 0;
    var numeroPaso = pasos.length + 1;
    var agotaFila;
    var agotaColumna;

    if (cantidad > EPSILON) {
      subtotal = costoUnitario * cantidad;
      asignaciones.push({
        paso: numeroPaso,
        fila: fila,
        columna: columna,
        costo: costoUnitario,
        cantidad: cantidad,
        subtotal: subtotal
      });
      total += subtotal;
    }

    ofertaRestante[fila] -= cantidad;
    demandaRestante[columna] -= cantidad;

    agotaFila = ofertaRestante[fila] <= EPSILON;
    agotaColumna = demandaRestante[columna] <= EPSILON;

    if (agotaFila) {
      ofertaRestante[fila] = 0;
    }
    if (agotaColumna) {
      demandaRestante[columna] = 0;
    }

    if (cantidad > EPSILON) {
      pasos.push({
        numero: numeroPaso,
        fila: fila,
        columna: columna,
        costo: costoUnitario,
        ofertaDisponible: ofertaDisponible,
        demandaDisponible: demandaDisponible,
        cantidad: cantidad,
        subtotal: subtotal,
        acumulado: total,
        agotaFila: agotaFila,
        agotaColumna: agotaColumna
      });
    }

    if (agotaFila) {
      fila++;
    }
    if (agotaColumna) {
      columna++;
    }
  }

  return { asignaciones: asignaciones, total: total, pasos: pasos };
}

function mostrarResultado(resultado, costos, ofertas, demandas, fuentes, destinos) {
  limpiarNodo('tablas');

  var zonaResultado = obtener('zona-resultado') || document.body;
  var contenedor = document.createElement('div');
  contenedor.id = 'tablas';
  contenedor.className = 'resultado';

  var titulo = document.createElement('h2');
  titulo.textContent = 'Resultado de la Esquina Noroeste';
  contenedor.appendChild(titulo);

  var porCelda = {};
  for (var k = 0; k < resultado.asignaciones.length; k++) {
    var asignacion = resultado.asignaciones[k];
    porCelda[asignacion.fila + '_' + asignacion.columna] = asignacion;
  }

  var tablaAsignaciones = document.createElement('table');
  tablaAsignaciones.className = 'tabla-resultado';
  var captionAsignaciones = document.createElement('caption');
  captionAsignaciones.textContent = 'Costos unitarios y asignaciones (cantidad)';
  tablaAsignaciones.appendChild(captionAsignaciones);

  var thead = document.createElement('thead');
  var trHead = document.createElement('tr');
  trHead.appendChild(crearCelda('Fuente / Destino', 'th', 'esquina'));
  for (var j = 1; j <= destinos; j++) {
    trHead.appendChild(crearCelda('Destino ' + j, 'th', 'encabezado'));
  }
  trHead.appendChild(crearCelda('Oferta', 'th', 'encabezado oferta'));
  thead.appendChild(trHead);
  tablaAsignaciones.appendChild(thead);

  var tbody = document.createElement('tbody');
  for (var i = 0; i < fuentes; i++) {
    var fila = document.createElement('tr');
    fila.appendChild(crearCelda('Fuente ' + (i + 1), 'th', 'etiqueta'));

    for (var jCol = 0; jCol < destinos; jCol++) {
      var td = document.createElement('td');
      td.className = 'celda-resultado';
      var asignacionCelda = porCelda[i + '_' + jCol];
      if (asignacionCelda) {
        td.className = 'celda-resultado con-asignacion';
        var spanCosto = document.createElement('span');
        spanCosto.className = 'costo-unitario';
        spanCosto.textContent = formatearNumero(costos[i][jCol]);
        td.appendChild(spanCosto);

        var spanCantidad = document.createElement('span');
        spanCantidad.className = 'cantidad-asignada';
        spanCantidad.textContent = formatearNumero(asignacionCelda.cantidad);
        spanCantidad.title = 'Paso ' + asignacionCelda.paso + ': cantidad asignada';
        td.appendChild(spanCantidad);
      } else {
        td.textContent = formatearNumero(costos[i][jCol]);
      }
      fila.appendChild(td);
    }

    fila.appendChild(crearCelda(formatearNumero(ofertas[i]), 'td', 'total-fila'));
    tbody.appendChild(fila);
  }

  var totalOfertaResultado = 0;
  for (var o = 0; o < ofertas.length; o++) {
    totalOfertaResultado += ofertas[o];
  }
  var totalDemandaResultado = 0;
  for (var d = 0; d < demandas.length; d++) {
    totalDemandaResultado += demandas[d];
  }

  var filaDemanda = document.createElement('tr');
  filaDemanda.appendChild(crearCelda('Demanda', 'th', 'etiqueta'));
  for (var jDem = 0; jDem < destinos; jDem++) {
    filaDemanda.appendChild(crearCelda(formatearNumero(demandas[jDem]), 'td', 'total-fila'));
  }
  var celdaBalanceResultado = crearCelda(
    formatearNumero(totalOfertaResultado) + ' / ' + formatearNumero(totalDemandaResultado),
    'td',
    'esquina balance balance-ok'
  );
  celdaBalanceResultado.title = 'Oferta total / Demanda total (balanceado)';
  filaDemanda.appendChild(celdaBalanceResultado);
  tbody.appendChild(filaDemanda);
  tablaAsignaciones.appendChild(tbody);
  contenedor.appendChild(tablaAsignaciones);

  var total = document.createElement('p');
  total.className = 'costo-total';
  total.appendChild(document.createTextNode('Costo total: '));
  var valorTotal = document.createElement('strong');
  valorTotal.textContent = formatearNumero(resultado.total);
  total.appendChild(valorTotal);
  contenedor.appendChild(total);

  var explicacion = document.createElement('section');
  explicacion.className = 'explicacion';
  var tituloExplicacion = document.createElement('h3');
  tituloExplicacion.textContent = 'Explicación paso a paso';
  explicacion.appendChild(tituloExplicacion);

  var intro = document.createElement('p');
  intro.className = 'explicacion-intro';
  intro.textContent = 'El método inicia en la esquina superior izquierda y avanza hacia la derecha o hacia abajo según se agote la demanda o la oferta.';
  explicacion.appendChild(intro);

  if (resultado.pasos.length === 0) {
    var sinPasos = document.createElement('p');
    sinPasos.textContent = 'No hay pasos que mostrar porque la oferta y la demanda totales son 0.';
    explicacion.appendChild(sinPasos);
  } else {
    var listaPasos = document.createElement('ol');
    listaPasos.className = 'lista-pasos';

    for (var p = 0; p < resultado.pasos.length; p++) {
      var paso = resultado.pasos[p];
      var item = document.createElement('li');

      agregarFuerte(
        item,
        'Paso ' + paso.numero + ' — Celda (Fuente ' + (paso.fila + 1) +
          ', Destino ' + (paso.columna + 1) + '): '
      );
      agregarTexto(item, 'costo unitario ');
      agregarFuerte(item, formatearNumero(paso.costo));
      agregarTexto(item, '; oferta disponible ');
      agregarFuerte(item, formatearNumero(paso.ofertaDisponible));
      agregarTexto(item, '; demanda disponible ');
      agregarFuerte(item, formatearNumero(paso.demandaDisponible));
      agregarTexto(
        item,
        '. Se asigna la menor cantidad: min(' + formatearNumero(paso.ofertaDisponible) +
          ', ' + formatearNumero(paso.demandaDisponible) + ') = '
      );
      agregarFuerte(item, formatearNumero(paso.cantidad));
      agregarTexto(item, ' unidades. ');

      if (paso.agotaFila && paso.agotaColumna) {
        agregarTexto(
          item,
          'Se agotan la oferta de Fuente ' + (paso.fila + 1) +
            ' y la demanda de Destino ' + (paso.columna + 1) +
            ', así que se eliminan esa fila y esa columna (se avanza en diagonal). '
        );
      } else if (paso.agotaFila) {
        agregarTexto(
          item,
          'Se agota la oferta de Fuente ' + (paso.fila + 1) +
            ', así que se elimina la fila y se baja a la siguiente fuente. '
        );
      } else if (paso.agotaColumna) {
        agregarTexto(
          item,
          'Se agota la demanda de Destino ' + (paso.columna + 1) +
            ', así que se elimina la columna y se avanza al siguiente destino. '
        );
      }

      agregarTexto(item, 'Subtotal: ');
      agregarFuerte(
        item,
        formatearNumero(paso.costo) + ' × ' + formatearNumero(paso.cantidad) +
          ' = ' + formatearNumero(paso.subtotal)
      );
      agregarTexto(item, '. Costo acumulado: ');
      agregarFuerte(item, formatearNumero(paso.acumulado));
      agregarTexto(item, '.');

      listaPasos.appendChild(item);
    }
    explicacion.appendChild(listaPasos);
  }

  var cierre = document.createElement('p');
  cierre.className = 'explicacion-cierre';
  agregarTexto(cierre, 'Al terminar, se suman los subtotales y se obtiene el costo total: ');
  agregarFuerte(cierre, formatearNumero(resultado.total));
  agregarTexto(cierre, '.');
  explicacion.appendChild(cierre);
  contenedor.appendChild(explicacion);

  var tablaResumen = document.createElement('table');
  tablaResumen.className = 'tabla-resumen';
  var captionResumen = document.createElement('caption');
  captionResumen.textContent = 'Asignaciones realizadas';
  tablaResumen.appendChild(captionResumen);

  var theadResumen = document.createElement('thead');
  var trResumen = document.createElement('tr');
  trResumen.appendChild(crearCelda('Paso', 'th'));
  trResumen.appendChild(crearCelda('Fuente', 'th'));
  trResumen.appendChild(crearCelda('Destino', 'th'));
  trResumen.appendChild(crearCelda('Costo unitario', 'th'));
  trResumen.appendChild(crearCelda('Cantidad', 'th'));
  trResumen.appendChild(crearCelda('Subtotal', 'th'));
  theadResumen.appendChild(trResumen);
  tablaResumen.appendChild(theadResumen);

  var tbodyResumen = document.createElement('tbody');
  if (resultado.asignaciones.length === 0) {
    var filaVacia = document.createElement('tr');
    var celdaVacia = crearCelda('No se realizaron asignaciones (oferta y demanda totales son 0).', 'td');
    celdaVacia.colSpan = 6;
    filaVacia.appendChild(celdaVacia);
    tbodyResumen.appendChild(filaVacia);
  } else {
    for (var m = 0; m < resultado.asignaciones.length; m++) {
      var asig = resultado.asignaciones[m];
      var filaResumen = document.createElement('tr');
      filaResumen.appendChild(crearCelda('Paso ' + asig.paso, 'td'));
      filaResumen.appendChild(crearCelda('Fuente ' + (asig.fila + 1), 'td'));
      filaResumen.appendChild(crearCelda('Destino ' + (asig.columna + 1), 'td'));
      filaResumen.appendChild(crearCelda(formatearNumero(asig.costo), 'td'));
      filaResumen.appendChild(crearCelda(formatearNumero(asig.cantidad), 'td'));
      filaResumen.appendChild(crearCelda(formatearNumero(asig.subtotal), 'td'));
      tbodyResumen.appendChild(filaResumen);
    }
  }
  tablaResumen.appendChild(tbodyResumen);

  var tfootResumen = document.createElement('tfoot');
  var filaTotal = document.createElement('tr');
  var celdaEtiquetaTotal = crearCelda('Costo total', 'th');
  celdaEtiquetaTotal.colSpan = 5;
  filaTotal.appendChild(celdaEtiquetaTotal);
  filaTotal.appendChild(crearCelda(formatearNumero(resultado.total), 'td', 'total-general'));
  tfootResumen.appendChild(filaTotal);
  tablaResumen.appendChild(tfootResumen);

  contenedor.appendChild(tablaResumen);
  zonaResultado.appendChild(contenedor);
}

document.addEventListener('DOMContentLoaded', function () {
  var botonGenerar = obtener('env');
  if (botonGenerar) {
    botonGenerar.addEventListener('click', generaTabla);
  }

  var botonAtras = obtener('repito');
  if (botonAtras) {
    botonAtras.addEventListener('click', atras);
  }

  var form1 = obtener('form1');
  if (form1) {
    form1.addEventListener('submit', function (evento) {
      evento.preventDefault();
      generaTabla();
    });
    form1.addEventListener('keydown', function (evento) {
      if (evento.key === 'Enter') {
        evento.preventDefault();
        generaTabla();
      }
    });
  }
});
