// Patitas v1.0 — recursión sobre árboles de servicios y listas enlazadas.
const { catalogo } = require('./datos');
const { crearHistoriales } = require('./dia1-lista');

// Las entradas representan marcos de llamadas; salen en orden LIFO.
// La profundidad corresponde a la cantidad de ancestros de la llamada.
function evento(traza, profundidad, fase, llamada, detalle) {
  if (traza) traza.push({ profundidad, fase, llamada, detalle });
}

function validarCatalogoNodo(nodo, activos) {
  if (!nodo || typeof nodo.id !== 'string' || !nodo.id.trim() ||
      typeof nodo.nombre !== 'string' || !nodo.nombre.trim()) {
    throw new TypeError('Nodo de catálogo inválido.');
  }
  if (activos.has(nodo)) throw new Error('El catálogo contiene un ciclo.');
  if (nodo.tipo === 'servicio') {
    if (!Number.isSafeInteger(nodo.precio) || nodo.precio < 0) throw new TypeError('Precio inválido.');
  } else if (!['categoria', 'paquete'].includes(nodo.tipo) || !Array.isArray(nodo.hijos)) {
    throw new TypeError('Tipo o hijos de catálogo inválidos.');
  }
}

// Recorrido DFS: la ruta se amplía al entrar y se reduce al regresar.
function listarServicios(raiz, traza) {
  const resultado = [];
  const ruta = [];
  const activos = new Set();
  function visitar(nodo, profundidad) {
    if (nodo === null) {
      evento(traza, profundidad, 'Base', 'visitar(null)', 'Árbol vacío');
      return;
    }
    validarCatalogoNodo(nodo, activos);
    activos.add(nodo);
    ruta.push(nodo.nombre);
    const llamada = 'visitar(' + nodo.id + ')';
    if (traza) evento(traza, profundidad, 'Entra', llamada, ruta.join(' > '));

    if (nodo.tipo === 'servicio') {
      resultado.push({ id: nodo.id, nombre: nodo.nombre, precio: nodo.precio, ruta: ruta.join(' > ') });
      evento(traza, profundidad, 'Base', llamada, 'Servicio hoja: ' + nodo.precio);
    } else if (nodo.hijos.length === 0) {
      evento(traza, profundidad, 'Base', llamada, 'Grupo vacío');
    } else {
      for (const hijo of nodo.hijos) visitar(hijo, profundidad + 1);
    }

    evento(traza, profundidad, 'Sale', llamada, 'Regresa al padre');
    ruta.pop();
    activos.delete(nodo);
  }
  visitar(raiz, 0);
  return resultado;
}

// Búsqueda en profundidad: devuelve la primera ruta encontrada, o null.
function buscarRuta(raiz, id, traza) {
  const ruta = [];
  const activos = new Set();
  function buscar(nodo, profundidad) {
    if (nodo === null) {
      evento(traza, profundidad, 'Base', 'buscar(null)', 'No encontrado');
      return null;
    }
    validarCatalogoNodo(nodo, activos);
    activos.add(nodo);
    ruta.push(nodo.nombre);
    const llamada = 'buscar(' + nodo.id + ')';
    evento(traza, profundidad, 'Entra', llamada, 'Objetivo: ' + id);
    let encontrado = null;
    if (nodo.id === id) {
      encontrado = { nodo, ruta: [...ruta] };
      evento(traza, profundidad, 'Base', llamada, 'Coincidencia');
    } else if (nodo.tipo !== 'servicio' && nodo.hijos.length === 0) {
      evento(traza, profundidad, 'Base', llamada, 'Grupo vacío');
    } else if (nodo.tipo !== 'servicio') {
      for (const hijo of nodo.hijos) {
        encontrado = buscar(hijo, profundidad + 1);
        if (encontrado) break;
      }
    } else {
      evento(traza, profundidad, 'Base', llamada, 'Hoja sin coincidencia');
    }
    evento(traza, profundidad, 'Sale', llamada, encontrado ? 'Ruta encontrada' : 'null');
    ruta.pop();
    activos.delete(nodo);
    return encontrado;
  }
  return buscar(raiz, 0);
}

// Precio de un paquete (o cualquier subárbol): suma de las hojas.
// Sin descuentos; cada hoja representa una prestación incluida.
function sumarPrecios(raiz, traza) {
  const activos = new Set();
  function sumar(nodo, profundidad) {
    if (nodo === null) {
      evento(traza, profundidad, 'Base', 'sumar(null)', 'Retorna 0');
      return 0;
    }
    validarCatalogoNodo(nodo, activos);
    activos.add(nodo);
    const llamada = 'sumar(' + nodo.id + ')';
    evento(traza, profundidad, 'Entra', llamada, nodo.nombre);
    let total = 0;
    if (nodo.tipo === 'servicio') {
      total = nodo.precio;
      evento(traza, profundidad, 'Base', llamada, 'Precio de hoja: ' + total);
    } else if (nodo.hijos.length === 0) {
      evento(traza, profundidad, 'Base', llamada, 'Grupo vacío, 0');
    } else {
      for (const hijo of nodo.hijos) total += sumar(hijo, profundidad + 1);
    }
    evento(traza, profundidad, 'Sale', llamada, 'Retorna ' + total);
    activos.delete(nodo);
    return total;
  }
  return sumar(raiz, 0);
}

// Cada llamada procesa exactamente un nodo y delega el resto al siguiente.
// Caso base: no queda ningún nodo (null).
function contarRecursivo(nodo, traza, profundidad = 0) {
  if (!nodo) {
    evento(traza, profundidad, 'Base', 'contar(null)', 'Retorna 0');
    return 0;
  }
  const llamada = 'contar(' + nodo.dato.id + ')';
  evento(traza, profundidad, 'Entra', llamada, '1 + contar(siguiente)');
  const total = 1 + contarRecursivo(nodo.siguiente, traza, profundidad + 1);
  evento(traza, profundidad, 'Sale', llamada, 'Retorna ' + total);
  return total;
}

function buscarRecursivo(nodo, id, traza, profundidad = 0) {
  if (!nodo) {
    evento(traza, profundidad, 'Base', 'buscarLista(null)', 'Retorna null');
    return null;
  }
  const llamada = 'buscarLista(' + nodo.dato.id + ')';
  evento(traza, profundidad, 'Entra', llamada, 'Objetivo: ' + id);
  let resultado;
  if (nodo.dato.id === id) {
    evento(traza, profundidad, 'Base', llamada, 'Coincidencia');
    resultado = nodo.dato;
  } else {
    resultado = buscarRecursivo(nodo.siguiente, id, traza, profundidad + 1);
  }
  evento(traza, profundidad, 'Sale', llamada, resultado ? 'Retorna ' + resultado.id : 'Retorna null');
  return resultado;
}

function sumarHistorialRecursivo(nodo, traza, profundidad = 0) {
  if (!nodo) {
    evento(traza, profundidad, 'Base', 'sumarLista(null)', 'Retorna 0');
    return 0;
  }
  const llamada = 'sumarLista(' + nodo.dato.id + ')';
  evento(traza, profundidad, 'Entra', llamada, nodo.dato.costo + ' + sumarLista(siguiente)');
  const total = nodo.dato.costo + sumarHistorialRecursivo(nodo.siguiente, traza, profundidad + 1);
  evento(traza, profundidad, 'Sale', llamada, 'Retorna ' + total);
  return total;
}

function recorrerRecursivo(cabeza, traza) {
  const resultado = [];
  function recorrer(nodo, profundidad) {
    if (!nodo) {
      evento(traza, profundidad, 'Base', 'recorrer(null)', 'Fin de lista');
      return;
    }
    const llamada = 'recorrer(' + nodo.dato.id + ')';
    evento(traza, profundidad, 'Entra', llamada, 'Agrega consulta');
    resultado.push(nodo.dato);
    recorrer(nodo.siguiente, profundidad + 1);
    evento(traza, profundidad, 'Sale', llamada, 'Regresa');
  }
  recorrer(cabeza, 0);
  return resultado;
}

function mostrarRecursion() {
  console.log('\n=== Patitas v1.0 | Catálogo y recursión ===');
  console.log('Servicios y rutas en profundidad:');
  console.table(listarServicios(catalogo));
  const trazaRuta = [];
  const encontrado = buscarRuta(catalogo, 'P01', trazaRuta);
  console.log('Ruta del paquete P01:', encontrado.ruta.join(' > '));
  console.log('\nTraza DFS de búsqueda:');
  console.table(trazaRuta);
  const trazaPaquete = [];
  console.log('Costo de Visita completa:', sumarPrecios(encontrado.nodo, trazaPaquete));
  console.log('\nTraza de suma recursiva del paquete:');
  console.table(trazaPaquete);
  const luna = crearHistoriales()[0];
  const cabeza = luna.lista.cabeza;
  const trazaLista = [];
  console.log('\nCantidad de consultas de Luna:', contarRecursivo(cabeza, trazaLista));
  console.log('Traza de la pila de llamadas al contar:');
  console.table(trazaLista);
  const trazaSuma = [];
  console.log('Costo acumulado del historial:', sumarHistorialRecursivo(cabeza, trazaSuma));
  console.table(trazaSuma);
  const trazaBusqueda = [];
  console.log('Consulta C02:', buscarRecursivo(cabeza, 'C02', trazaBusqueda));
  console.table(trazaBusqueda);
  console.table(recorrerRecursivo(cabeza));
}

if (require.main === module) mostrarRecursion();

module.exports = { listarServicios, buscarRuta, sumarPrecios, contarRecursivo,
  buscarRecursivo, sumarHistorialRecursivo, recorrerRecursivo, mostrarRecursion };
