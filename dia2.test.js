const test = require('node:test');
const assert = require('node:assert/strict');
const { Cola, Pila, Recepcion, EditorNotas, simularRecepcion } = require('./dia2-recepcion');
const { turnos } = require('./datos');

test('Cola vacía y unitaria: frente y fondo vuelven a null', () => {
  const q = new Cola();
  assert.equal(q.desencolar(), null);
  assert.equal(q.consultarFrente(), null);
  q.encolar('A');
  assert.equal(q.frente, q.fondo);
  assert.equal(q.desencolar(), 'A');
  assert.equal(q.longitud, 0);
  assert.equal(q.frente, null);
  assert.equal(q.fondo, null);
  q.encolar('B'); assert.equal(q.desencolar(), 'B');
});

test('Cola FIFO intercalada: no cambia el orden', () => {
  const q = new Cola();
  q.encolar('A'); q.encolar('B');
  assert.equal(q.consultarFrente(), 'A');
  assert.equal(q.desencolar(), 'A');
  q.encolar('C');
  assert.deepEqual([q.desencolar(), q.desencolar(), q.desencolar()], ['B', 'C', null]);
  assert.throws(() => q.encolar(null), TypeError);
});

test('Pila LIFO: vacía, consulta del tope, limpieza y reuso', () => {
  const p = new Pila();
  assert.equal(p.desapilar(), null);
  assert.equal(p.consultarTope(), null);
  p.apilar(0); p.apilar(''); p.apilar('B');
  assert.equal(p.consultarTope(), 'B');
  assert.deepEqual([p.desapilar(), p.desapilar(), p.desapilar()], ['B', '', 0]);
  assert.equal(p.estaVacia(), true);
  p.apilar('C'); p.limpiar();
  assert.equal(p.tope, null);
  assert.equal(p.longitud, 0);
  assert.throws(() => p.apilar(undefined), TypeError);
  p.apilar('D'); assert.equal(p.desapilar(), 'D');
});

test('Recepción prioriza urgentes y mantiene FIFO dentro de cada nivel', () => {
  const r = new Recepcion();
  for (const t of [{id:'N1',urgente:false},{id:'U1',urgente:true},{id:'N2',urgente:false},{id:'U2',urgente:true}]) r.recibir(t);
  assert.deepEqual(Array.from({ length: 4 }, () => r.siguiente().id), ['U1','U2','N1','N2']);
  assert.equal(r.siguiente(), null);
  assert.equal(r.estaVacia(), true);
});

test('Deshacer y rehacer: orden LIFO, límites y nueva rama', () => {
  const e = new EditorNotas('Inicio');
  assert.equal(e.deshacer(), false);
  assert.equal(e.rehacer(), false);
  e.editar('A'); e.editar('B');
  assert.equal(e.deshacer(), true); assert.equal(e.texto, 'A');
  assert.equal(e.deshacer(), true); assert.equal(e.texto, 'Inicio');
  assert.equal(e.deshacer(), false);
  assert.equal(e.rehacer(), true); assert.equal(e.texto, 'A');
  assert.equal(e.rehacer(), true); assert.equal(e.texto, 'B');
  assert.equal(e.rehacer(), false);
  e.deshacer();
  assert.equal(e.editar('A'), false); // sin cambio no invalida rehacer
  assert.equal(e.rehacer(), true);
  e.deshacer(); e.editar('C');
  assert.equal(e.rehacer(), false);
  assert.equal(e.texto, 'C');
  e.editar(''); e.deshacer(); assert.equal(e.texto, 'C');
  assert.throws(() => e.editar(1), TypeError);
});

test('Simulación: orden, tiempos exactos, prioridades y cierre', () => {
  const r = simularRecepcion(turnos);
  assert.deepEqual(r.atenciones.map(a => a.id), ['T01','T03','T04','T02','T06','T05','T08','T07']);
  assert.deepEqual(r.atenciones.map(a => a.espera), [0,6,11,19,4,24,0,2]);
  assert.deepEqual(r.resumen, { cantidad:8,promedio:8.25,maximo:24,esperaTotal:66 });
  assert.equal(r.urgentes.promedio, 5.25);
  assert.equal(r.normales.promedio, 11.25);
  assert.equal(r.tiempoFinal, 51);
  assert.equal(r.tiempoOcioso, 9);
  assert.ok(r.atenciones.every(a => a.inicio >= a.llegada && a.fin === a.inicio + a.duracion));
  for (let i=1;i<r.atenciones.length;i++) assert.ok(r.atenciones[i].inicio >= r.atenciones[i-1].fin);
});

test('Simulación vacía y una llegada después de abrir', () => {
  const v = simularRecepcion([]);
  assert.deepEqual(v.atenciones, []);
  assert.deepEqual(v.resumen,{cantidad:0,promedio:0,maximo:0,esperaTotal:0});
  assert.equal(v.tiempoOcioso,0);
  const r = simularRecepcion([{id:'A',mascota:'A',llegada:7,duracion:3,urgente:false}]);
  assert.equal(r.resumen.promedio,0);
  assert.equal(r.urgentes.cantidad,0);
  assert.equal(r.urgentes.promedio,0);
  assert.equal(r.tiempoFinal,10);
  assert.equal(r.tiempoOcioso,7);
});

test('Llegadas simultáneas, todas urgentes; orden desde fuente desordenada', () => {
  const datos = [
    {id:'B',mascota:'B',llegada:5,duracion:2,urgente:true},
    {id:'A',mascota:'A',llegada:1,duracion:3,urgente:true},
    {id:'C',mascota:'C',llegada:5,duracion:1,urgente:true}
  ];
  const original=JSON.stringify(datos);
  const r=simularRecepcion(datos);
  assert.deepEqual(r.atenciones.map(a=>a.id),['A','B','C']);
  assert.equal(r.normales.cantidad,0);
  assert.equal(JSON.stringify(datos),original);
});

test('Turnos inválidos y repetidos no se aceptan', () => {
  const turno={id:'A',mascota:'A',llegada:0,duracion:1,urgente:false};
  assert.throws(()=>simularRecepcion([turno,turno]),/repetido/);
  for(const cambio of [{llegada:-1},{duracion:0},{duracion:1.5},{urgente:'sí'},{id:''}]) {
    assert.throws(()=>simularRecepcion([{...turno,...cambio}]),TypeError);
  }
});
