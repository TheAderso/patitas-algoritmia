// Patitas v0.2 — cola FIFO, prioridad de urgencias y pilas LIFO.
const { Nodo } = require('./dia1-lista');
const { turnos } = require('./datos');

function validarDato(dato) {
  if (dato === null || dato === undefined) throw new TypeError('Dato vacío no permitido.');
}

class Cola {
  constructor() {
    this.frente = null;
    this.fondo = null;
    this.longitud = 0;
  }
  estaVacia() { return this.longitud === 0; }
  encolar(dato) {
    validarDato(dato);
    const nuevo = new Nodo(dato);
    if (this.fondo) this.fondo.siguiente = nuevo;
    else this.frente = nuevo;
    this.fondo = nuevo;
    this.longitud++;
  }
  consultarFrente() { return this.frente ? this.frente.dato : null; }
  desencolar() {
    if (this.estaVacia()) return null;
    const nodo = this.frente;
    this.frente = nodo.siguiente;
    nodo.siguiente = null;
    this.longitud--;
    if (this.estaVacia()) this.fondo = null;
    return nodo.dato;
  }
}

class Pila {
  constructor() {
    this.tope = null;
    this.longitud = 0;
  }
  estaVacia() { return this.longitud === 0; }
  apilar(dato) {
    validarDato(dato);
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;
    this.tope = nuevo;
    this.longitud++;
  }
  consultarTope() { return this.tope ? this.tope.dato : null; }
  desapilar() {
    if (this.estaVacia()) return null;
    const nodo = this.tope;
    this.tope = nodo.siguiente;
    nodo.siguiente = null;
    this.longitud--;
    return nodo.dato;
  }
  limpiar() {
    this.tope = null;
    this.longitud = 0;
  }
}

class Recepcion {
  constructor() {
    this.normales = new Cola();
    this.urgentes = new Cola();
  }
  recibir(turno) {
    (turno.urgente ? this.urgentes : this.normales).encolar(turno);
  }
  estaVacia() { return this.normales.estaVacia() && this.urgentes.estaVacia(); }
  siguiente() {
    // FIFO dentro de cada nivel; nunca se interrumpe una atención en curso.
    return this.urgentes.estaVacia() ? this.normales.desencolar() : this.urgentes.desencolar();
  }
}

// Dos pilas de versiones de una nota de recepción, no de atenciones reales.
class EditorNotas {
  constructor(texto = '') {
    if (typeof texto !== 'string') throw new TypeError('La nota debe ser texto.');
    this.texto = texto;
    this.deshacerPila = new Pila();
    this.rehacerPila = new Pila();
  }
  editar(nuevoTexto) {
    if (typeof nuevoTexto !== 'string') throw new TypeError('La nota debe ser texto.');
    if (nuevoTexto === this.texto) return false;
    this.deshacerPila.apilar(this.texto);
    this.texto = nuevoTexto;
    this.rehacerPila.limpiar();
    return true;
  }
  deshacer() {
    if (this.deshacerPila.estaVacia()) return false;
    this.rehacerPila.apilar(this.texto);
    this.texto = this.deshacerPila.desapilar();
    return true;
  }
  rehacer() {
    if (this.rehacerPila.estaVacia()) return false;
    this.deshacerPila.apilar(this.texto);
    this.texto = this.rehacerPila.desapilar();
    return true;
  }
}

function validarTurnos(datos) {
  const ids = new Set();
  for (const t of datos) {
    if (!t || typeof t.id !== 'string' || !t.id.trim() ||
        typeof t.mascota !== 'string' || !t.mascota.trim() ||
        !Number.isSafeInteger(t.llegada) || t.llegada < 0 ||
        !Number.isSafeInteger(t.duracion) || t.duracion <= 0 ||
        typeof t.urgente !== 'boolean') throw new TypeError('Turno inválido.');
    if (ids.has(t.id)) throw new Error('ID de turno repetido.');
    ids.add(t.id);
  }
}

function resumenEspera(atenciones) {
  let suma = 0;
  let maximo = 0;
  for (const a of atenciones) {
    suma += a.espera;
    maximo = Math.max(maximo, a.espera);
  }
  return { cantidad: atenciones.length, promedio: atenciones.length ? suma / atenciones.length : 0,
    maximo, esperaTotal: suma };
}

// Una sola persona atiende, sin interrupciones; el tiempo avanza por eventos.
function simularRecepcion(datos = turnos) {
  validarTurnos(datos);
  const llegadas = datos.map((t, indice) => ({ ...t, indice }))
    .sort((a, b) => a.llegada - b.llegada || a.indice - b.indice);
  const recepcion = new Recepcion();
  const atenciones = [];
  let reloj = 0;
  let cursor = 0;
  let tiempoOcioso = 0;

  while (cursor < llegadas.length || !recepcion.estaVacia()) {
    if (recepcion.estaVacia() && cursor < llegadas.length && llegadas[cursor].llegada > reloj) {
      tiempoOcioso += llegadas[cursor].llegada - reloj;
      reloj = llegadas[cursor].llegada;
    }
    while (cursor < llegadas.length && llegadas[cursor].llegada <= reloj) {
      recepcion.recibir(llegadas[cursor++]);
    }
    const turno = recepcion.siguiente();
    const inicio = reloj;
    const fin = inicio + turno.duracion;
    atenciones.push({
      id: turno.id, mascota: turno.mascota, prioridad: turno.urgente ? 'Urgente' : 'Normal',
      llegada: turno.llegada, duracion: turno.duracion, inicio, fin, espera: inicio - turno.llegada
    });
    reloj = fin;
  }
  return {
    atenciones,
    resumen: resumenEspera(atenciones),
    urgentes: resumenEspera(atenciones.filter(a => a.prioridad === 'Urgente')),
    normales: resumenEspera(atenciones.filter(a => a.prioridad === 'Normal')),
    tiempoFinal: reloj, tiempoOcioso
  };
}

function mostrarRecepcion(resultado = simularRecepcion()) {
  console.log('\n=== Patitas v0.2 | Recepción y tiempos de espera (minutos) ===');
  console.table(resultado.atenciones);
  console.table([
    { tipo: 'Total', ...resultado.resumen },
    { tipo: 'Urgente', ...resultado.urgentes },
    { tipo: 'Normal', ...resultado.normales }
  ]);
  console.log('Tiempo final:', resultado.tiempoFinal, '| Ocioso:', resultado.tiempoOcioso);
  const notas = new EditorNotas('Turno registrado');
  const traza = [{ accion: 'Inicial', nota: notas.texto }];
  notas.editar('Turno registrado - teléfono actualizado');
  traza.push({ accion: 'Editar', nota: notas.texto });
  notas.editar('Turno registrado - teléfono y contacto actualizados');
  traza.push({ accion: 'Editar', nota: notas.texto });
  notas.deshacer();
  traza.push({ accion: 'Deshacer', nota: notas.texto });
  notas.rehacer();
  traza.push({ accion: 'Rehacer', nota: notas.texto });
  notas.deshacer();
  notas.editar('Turno registrado - contacto confirmado');
  traza.push({ accion: 'Nueva edición (limpia rehacer)', nota: notas.texto });
  traza.push({ accion: 'Intento de rehacer: ' + notas.rehacer(), nota: notas.texto });
  console.log('\nPilas LIFO — traza de edición:');
  console.table(traza);
}

if (require.main === module) mostrarRecepcion();

module.exports = { Cola, Pila, Recepcion, EditorNotas, simularRecepcion, mostrarRecepcion };
