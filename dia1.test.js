const test = require('node:test');
const assert = require('node:assert/strict');
const { Nodo, ListaEnlazada, HistorialClinico, crearHistoriales } = require('./dia1-lista');
const { mascotas } = require('./datos');
const item = id => ({ id });
const ids = lista => lista.aArreglo().map(d => d.id);

// Comprueba que no existan ciclos ni referencias finales inconsistentes.
function comprobar(lista, esperado) {
  const vistos = new Set();
  const resultado = [];
  let actual = lista.cabeza;
  let ultimo = null;
  while (actual) {
    assert.ok(!vistos.has(actual), 'La lista tiene un ciclo');
    vistos.add(actual);
    resultado.push(actual.dato.id);
    ultimo = actual;
    actual = actual.siguiente;
  }
  assert.deepEqual(resultado, esperado);
  assert.equal(lista.longitud, esperado.length);
  assert.equal(lista.cola, ultimo);
  assert.equal(lista.estaVacia(), esperado.length === 0);
  if (!esperado.length) assert.equal(lista.cabeza, null);
  else assert.equal(lista.cola.siguiente, null);
}

test('Nodo nuevo no tiene siguiente', () => {
  const n = new Nodo(item('A'));
  assert.equal(n.dato.id, 'A');
  assert.equal(n.siguiente, null);
});

test('Lista vacía: recorrer, buscar y eliminar sin excepción', () => {
  const l = new ListaEnlazada();
  comprobar(l, []);
  assert.equal(l.buscar('X'), null);
  assert.equal(l.eliminar('X'), null);
  assert.deepEqual(l.aArreglo(), []);
});

test('Insertar inicio y final, incluyendo lista de un nodo', () => {
  const l = new ListaEnlazada();
  l.insertarInicio(item('B')); comprobar(l, ['B']);
  assert.equal(l.cabeza, l.cola);
  l.insertarInicio(item('A')); comprobar(l, ['A', 'B']);
  l.insertarFinal(item('C')); comprobar(l, ['A', 'B', 'C']);
  const otra = new ListaEnlazada();
  otra.insertarFinal(item('Z')); comprobar(otra, ['Z']);
});

test('Insertar en medio y en los índices extremos', () => {
  const l = new ListaEnlazada();
  l.insertarEn(0, item('A'));
  l.insertarEn(1, item('C'));
  l.insertarEn(1, item('B'));
  l.insertarEn(0, item('Z'));
  comprobar(l, ['Z', 'A', 'B', 'C']);
  assert.throws(() => l.insertarEn(-1, item('X')), RangeError);
  assert.throws(() => l.insertarEn(5, item('X')), RangeError);
  assert.throws(() => l.insertarEn(1.5, item('X')), RangeError);
  comprobar(l, ['Z', 'A', 'B', 'C']);
});

test('Buscar cabeza, intermedio, cola y dato inexistente', () => {
  const l = new ListaEnlazada();
  ['A', 'B', 'C'].forEach(id => l.insertarFinal(item(id)));
  assert.equal(l.buscar('A'), l.cabeza);
  assert.equal(l.buscar('B').dato.id, 'B');
  assert.equal(l.buscar('C'), l.cola);
  assert.equal(l.buscar('X'), null);
});

test('Eliminar cabeza, medio, cola y último nodo; luego reinsertar', () => {
  const l = new ListaEnlazada();
  ['A', 'B', 'C', 'D'].forEach(id => l.insertarFinal(item(id)));
  const retirado = l.buscar('B');
  assert.equal(l.eliminar('B').id, 'B'); comprobar(l, ['A', 'C', 'D']);
  assert.equal(retirado.siguiente, null);
  assert.equal(l.eliminar('A').id, 'A'); comprobar(l, ['C', 'D']);
  assert.equal(l.eliminar('D').id, 'D'); comprobar(l, ['C']);
  assert.equal(l.eliminar('X'), null); comprobar(l, ['C']);
  assert.equal(l.eliminar('C').id, 'C'); comprobar(l, []);
  l.insertarFinal(item('E')); comprobar(l, ['E']);
});

test('Lista de bajo nivel rechaza objetos sin ID y elimina primera coincidencia', () => {
  const l = new ListaEnlazada();
  assert.throws(() => l.insertarInicio(null), TypeError);
  assert.throws(() => l.insertarFinal({}), TypeError);
  l.insertarFinal({ id: 'A', marca: 1 });
  l.insertarFinal({ id: 'A', marca: 2 });
  assert.equal(l.eliminar('A').marca, 1);
  assert.equal(l.buscar('A').dato.marca, 2);
  comprobar(l, ['A']);
});

test('Corregir consulta mantiene el nodo, sus referencias y longitud', () => {
  const h = crearHistoriales()[0];
  const nodo = h.lista.buscar('C02');
  const siguiente = nodo.siguiente;
  assert.equal(h.corregir('C02', { motivo: 'Corregido', costo: 20000 }), true);
  assert.equal(h.lista.buscar('C02'), nodo);
  assert.equal(nodo.siguiente, siguiente);
  assert.equal(h.buscar('C02').motivo, 'Corregido');
  assert.equal(h.reporte().costoTotal, 105000);
  assert.equal(h.corregir('X', { motivo: 'No existe' }), false);
  assert.throws(() => h.corregir('C02', { id: 'OTRO' }));
  assert.throws(() => h.corregir('C02', { costo: -1 }), TypeError);
  comprobar(h.lista, ['C01', 'C02', 'C03']);
});

test('Historiales originales, incluyendo mascota sin consultas', () => {
  const originales = JSON.stringify(mascotas);
  const hs = crearHistoriales();
  assert.deepEqual(hs.map(h => [h.mascota.nombre, h.reporte().cantidad, h.reporte().costoTotal]),
    [['Luna', 3, 120000], ['Toby', 2, 95000], ['Mía', 0, 0]]);
  assert.equal(hs[2].lista.cabeza, null);
  assert.equal(hs[2].eliminar('X'), null);
  hs[0].corregir('C01', { costo: 0 });
  assert.equal(JSON.stringify(mascotas), originales);
});

test('Registrar rechaza duplicados, fecha imposible, costo negativo y campos vacíos', () => {
  const h = new HistorialClinico({ id: 'M', nombre: 'Prueba', especie: 'Felina', historial: [] });
  const consulta = { id: 'A', fecha: '2026-12-01', motivo: 'Control', costo: 0 };
  h.registrar(consulta);
  assert.throws(() => h.registrar(consulta), /ya existe/);
  assert.throws(() => h.registrar({ ...consulta, id: 'B', fecha: '2026-02-30' }), TypeError);
  assert.throws(() => h.registrar({ ...consulta, id: 'B', costo: -1 }), TypeError);
  assert.throws(() => h.registrar({ ...consulta, id: 'B', motivo: '' }), TypeError);
  h.registrar({ ...consulta, id: 'B' }, 0);
  assert.deepEqual(ids(h.lista), ['B', 'A']);
});
