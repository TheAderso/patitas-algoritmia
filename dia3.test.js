const test = require('node:test');
const assert = require('node:assert/strict');
const { catalogo } = require('./datos');
const { crearHistoriales } = require('./dia1-lista');
const {
  listarServicios, buscarRuta, sumarPrecios, contarRecursivo,
  buscarRecursivo, sumarHistorialRecursivo, recorrerRecursivo
} = require('./dia3-recursion');

test('DFS recorre las siete hojas en orden y construye rutas anidadas', () => {
  const r = listarServicios(catalogo);
  assert.deepEqual(r.map(s=>s.id),['S01','S02','S03','S04','S05','S06','S07']);
  assert.equal(r[6].ruta,'Patitas > Paquetes > Visita completa > Kit de cuidado > Corte de uñas incluido');
});

test('Buscar la raíz, categoría, hoja, paquete anidado y elemento ausente', () => {
  assert.deepEqual(buscarRuta(catalogo,'CAT').ruta,['Patitas']);
  assert.deepEqual(buscarRuta(catalogo,'CAT-B-C').ruta,['Patitas','Bienestar','Cuidado']);
  assert.deepEqual(buscarRuta(catalogo,'S04').ruta,['Patitas','Bienestar','Cuidado','Corte de uñas']);
  assert.deepEqual(buscarRuta(catalogo,'P02').ruta,['Patitas','Paquetes','Visita completa','Kit de cuidado']);
  assert.equal(buscarRuta(catalogo,'NO'),null);
});

test('Suma recursiva de paquetes anidados y catálogo, hoja de costo cero', () => {
  assert.equal(sumarPrecios(buscarRuta(catalogo,'P01').nodo),90000);
  assert.equal(sumarPrecios(buscarRuta(catalogo,'P02').nodo),45000);
  assert.equal(sumarPrecios(catalogo),215000);
  const gratis={id:'G',nombre:'Gratis',tipo:'servicio',precio:0};
  assert.equal(sumarPrecios(gratis),0);
  assert.equal(listarServicios(gratis).length,1);
});

test('Raíz nula y categorías vacías tienen casos base definidos', () => {
  const vacio={id:'E',nombre:'Vacío',tipo:'categoria',hijos:[]};
  assert.deepEqual(listarServicios(null),[]);
  assert.equal(buscarRuta(null,'X'),null);
  assert.equal(sumarPrecios(null),0);
  assert.deepEqual(listarServicios(vacio),[]);
  assert.equal(sumarPrecios(vacio),0);
  assert.equal(buscarRuta(vacio,'X'),null);
});

test('Rechaza estructuras inválidas y ciclos detectados durante el recorrido', () => {
  const ciclo={id:'C',nombre:'Ciclo',tipo:'categoria',hijos:[]};
  ciclo.hijos.push(ciclo);
  assert.throws(()=>listarServicios(ciclo),/ciclo/);
  assert.throws(()=>sumarPrecios(ciclo),/ciclo/);
  assert.throws(()=>buscarRuta(ciclo,'X'),/ciclo/);
  assert.throws(()=>sumarPrecios({id:'X',nombre:'Precio mal',tipo:'servicio',precio:-1}),TypeError);
  assert.throws(()=>listarServicios({id:'X',nombre:'Mal',tipo:'categoria'}),TypeError);
});

test('Lista recursiva e iterativa entregan el mismo conteo, búsqueda, recorrido y suma', () => {
  for (const h of crearHistoriales()) {
    const cabeza=h.lista.cabeza;
    assert.equal(contarRecursivo(cabeza),h.lista.longitud);
    assert.equal(sumarHistorialRecursivo(cabeza),h.reporte().costoTotal);
    assert.deepEqual(recorrerRecursivo(cabeza),h.lista.aArreglo());
    for (const dato of h.lista.aArreglo()) assert.deepEqual(buscarRecursivo(cabeza,dato.id),h.buscar(dato.id));
    assert.equal(buscarRecursivo(cabeza,'X'),null);
  }
});

test('Traza de lista refleja descenso, caso base y retorno en orden LIFO', () => {
  const cabeza=crearHistoriales()[0].lista.cabeza;
  const traza=[];
  assert.equal(contarRecursivo(cabeza,traza),3);
  assert.deepEqual(traza.map(t=>[t.fase,t.profundidad]),[
    ['Entra',0],['Entra',1],['Entra',2],['Base',3],['Sale',2],['Sale',1],['Sale',0]
  ]);
  assert.equal(traza.at(-1).detalle,'Retorna 3');
});

test('Búsqueda recursiva corta la exploración al encontrar el objetivo', () => {
  const traza=[];
  const r=buscarRuta(catalogo,'S01',traza);
  assert.equal(r.nodo.id,'S01');
  assert.equal(traza.some(t=>t.llamada==='buscar(S02)'),false);
  const listaTraza=[];
  const consulta=buscarRecursivo(crearHistoriales()[0].lista.cabeza,'C01',listaTraza);
  assert.equal(consulta.id,'C01');
  assert.equal(listaTraza.some(t=>t.llamada==='buscarLista(C02)'),false);
});

test('Operaciones recursivas respetan un historial modificado e íntegro', () => {
  const h=crearHistoriales()[0];
  h.eliminar('C01');
  h.corregir('C02',{costo:10000});
  const cabeza=h.lista.cabeza;
  assert.equal(contarRecursivo(cabeza),2);
  assert.equal(sumarHistorialRecursivo(cabeza),50000);
  assert.deepEqual(recorrerRecursivo(cabeza).map(c=>c.id),['C02','C03']);
});
