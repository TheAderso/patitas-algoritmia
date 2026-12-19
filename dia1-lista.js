// Patitas v0.1 — lista enlazada simple y gestión de historiales clínicos.
const { mascotas } = require('./datos');

class Nodo {
  constructor(dato) {
    this.dato = dato;
    this.siguiente = null;
  }
}

function validarDatoLista(dato) {
  if (!dato || typeof dato !== 'object' || typeof dato.id !== 'string' || !dato.id.trim()) {
    throw new TypeError('La lista de consultas requiere un objeto con ID.');
  }
}

class ListaEnlazada {
  constructor() {
    this.cabeza = null;
    this.cola = null;
    this.longitud = 0;
  }

  estaVacia() {
    return this.longitud === 0;
  }

  insertarInicio(dato) {
    validarDatoLista(dato);
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.cabeza;
    this.cabeza = nuevo;
    if (!this.cola) this.cola = nuevo;
    this.longitud++;
    return nuevo;
  }

  insertarFinal(dato) {
    validarDatoLista(dato);
    const nuevo = new Nodo(dato);
    if (this.estaVacia()) {
      this.cabeza = nuevo;
    } else {
      this.cola.siguiente = nuevo;
    }
    this.cola = nuevo;
    this.longitud++;
    return nuevo;
  }

  insertarEn(indice, dato) {
    if (!Number.isInteger(indice) || indice < 0 || indice > this.longitud) {
      throw new RangeError('Índice de inserción fuera de rango.');
    }
    if (indice === 0) return this.insertarInicio(dato);
    if (indice === this.longitud) return this.insertarFinal(dato);
    validarDatoLista(dato);
    let anterior = this.cabeza;
    for (let i = 0; i < indice - 1; i++) anterior = anterior.siguiente;
    const nuevo = new Nodo(dato);
    nuevo.siguiente = anterior.siguiente;
    anterior.siguiente = nuevo;
    this.longitud++;
    return nuevo;
  }

  // La lista devuelve el nodo encontrado, o null si no existe.
  buscar(id) {
    let actual = this.cabeza;
    while (actual) {
      if (actual.dato.id === id) return actual;
      actual = actual.siguiente;
    }
    return null;
  }

  eliminar(id) {
    let anterior = null;
    let actual = this.cabeza;
    while (actual && actual.dato.id !== id) {
      anterior = actual;
      actual = actual.siguiente;
    }
    if (!actual) return null;
    if (!anterior) this.cabeza = actual.siguiente;
    else anterior.siguiente = actual.siguiente;
    if (actual === this.cola) this.cola = anterior;
    actual.siguiente = null; // el nodo retirado no conserva la cadena
    this.longitud--;
    if (this.longitud === 0) this.cabeza = this.cola = null;
    return actual.dato;
  }

  recorrer(accion) {
    if (typeof accion !== 'function') throw new TypeError('Se requiere una función de recorrido.');
    let actual = this.cabeza;
    while (actual) {
      accion(actual.dato);
      actual = actual.siguiente;
    }
  }

  aArreglo() {
    const resultado = [];
    this.recorrer(dato => resultado.push(dato));
    return resultado;
  }
}

// Las consultas son registros ficticios: identificador, fecha, motivo y costo.
function fechaValida(fecha) {
  return typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
    Number.isFinite(Date.parse(fecha)) && new Date(fecha).toISOString().slice(0, 10) === fecha;
}

function validarConsulta(consulta) {
  if (!consulta || typeof consulta.id !== 'string' || !consulta.id.trim() ||
      !fechaValida(consulta.fecha) ||
      typeof consulta.motivo !== 'string' || !consulta.motivo.trim() ||
      !Number.isSafeInteger(consulta.costo) || consulta.costo < 0) {
    throw new TypeError('Consulta inválida.');
  }
}

class HistorialClinico {
  constructor(mascota) {
    this.mascota = { id: mascota.id, nombre: mascota.nombre, especie: mascota.especie };
    this.lista = new ListaEnlazada();
    for (const consulta of mascota.historial || []) this.registrar(consulta);
  }

  registrar(consulta, indice = this.lista.longitud) {
    validarConsulta(consulta);
    if (this.lista.buscar(consulta.id)) throw new Error('La consulta ya existe.');
    this.lista.insertarEn(indice, { ...consulta });
  }

  buscar(id) {
    return this.lista.buscar(id)?.dato ?? null;
  }

  corregir(id, cambios) {
    const nodo = this.lista.buscar(id);
    if (!nodo) return false;
    if (!cambios || typeof cambios !== 'object') throw new TypeError('Cambios inválidos.');
    if ('id' in cambios && cambios.id !== id) throw new Error('No se puede cambiar el ID.');
    const corregida = { ...nodo.dato, ...cambios, id };
    validarConsulta(corregida);
    nodo.dato = corregida; // se conserva el mismo nodo y sus enlaces
    return true;
  }

  eliminar(id) {
    return this.lista.eliminar(id);
  }

  reporte() {
    let total = 0;
    const consultas = [];
    this.lista.recorrer(consulta => {
      total += consulta.costo;
      consultas.push({ ...consulta });
    });
    return { ...this.mascota, cantidad: this.lista.longitud, costoTotal: total, consultas };
  }
}

function crearHistoriales(datos = mascotas) {
  return datos.map(mascota => new HistorialClinico(mascota));
}

function mostrarHistoriales(historiales) {
  console.log('\n=== Patitas v0.1 | Historiales clínicos (datos ficticios) ===');
  console.table(historiales.map(h => {
    const { nombre, especie, cantidad, costoTotal } = h.reporte();
    return { nombre, especie, consultas: cantidad, costoTotal };
  }));
  for (const h of historiales) {
    const reporte = h.reporte();
    console.log('\nHistorial de', reporte.nombre);
    if (!reporte.cantidad) console.log('Sin consultas registradas.');
    else console.table(reporte.consultas);
  }
}

if (require.main === module) {
  const historiales = crearHistoriales();
  mostrarHistoriales(historiales);
  // Demostración de corrección, inserción y eliminación sin romper enlaces.
  const luna = historiales[0];
  luna.corregir('C02', { motivo: 'Seguimiento corregido' });
  luna.registrar({ id: 'C06', fecha: '2026-12-10', motivo: 'Consulta adicional', costo: 25000 }, 2);
  luna.eliminar('C01');
  console.log('\nDespués de corregir C02, insertar C06 y retirar C01:');
  console.table(luna.reporte().consultas);
  console.log('Cabeza:', luna.lista.cabeza.dato.id, '| Cola:', luna.lista.cola.dato.id,
    '| Longitud:', luna.lista.longitud);
}

module.exports = { Nodo, ListaEnlazada, HistorialClinico, crearHistoriales, mostrarHistoriales };
