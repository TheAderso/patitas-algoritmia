# Patitas · Algoritmia 2 — Semana 2

Proyecto de consola en JavaScript y Node.js. Simula los historiales de una clínica veterinaria ficticia, la recepción de pacientes y la exploración de un catálogo de servicios. Cada día conserva su propia versión ejecutable.

**Estudiante:** Ayder Arrieta · Riwi · Clan Ubuntu

## Ejecutar

Requisito: Node.js 18 o superior. No se necesitan dependencias externas.

```bash
npm run v01    # Día 1: listas enlazadas
npm run v02    # Día 2: pilas y colas
npm run v10    # Día 3: recursión
npm start      # Los tres reportes
npm test       # Pruebas automatizadas con node:test
```

También se pueden ejecutar los archivos `dia1-lista.js`, `dia2-recepcion.js` y `dia3-recursion.js` con `node`.

## Entregables por día

| Día | Evidencia | Código | Informe y pruebas |
|---|---|---|---|
| 1 · v0.1 | Historiales clínicos mediante lista enlazada, casos borde y comparación con arreglos | [dia1-lista.js](dia1-lista.js) | [Informe](dia1-informe.md) · [10 pruebas](dia1.test.js) |
| 2 · v0.2 | Recepción FIFO, prioridad de urgencias, deshacer/rehacer LIFO y tiempos de espera | [dia2-recepcion.js](dia2-recepcion.js) | [Informe](dia2-informe.md) · [CSV](turnos-espera.csv) · [9 pruebas](dia2.test.js) |
| 3 · v1.0 | Catálogo anidado y operaciones recursivas de historiales; trazas de llamadas | [dia3-recursion.js](dia3-recursion.js) | [Informe](dia3-informe.md) · [Trazas CSV](trazas-recursion.csv) · [9 pruebas](dia3.test.js) |

## MiniRetos

| MiniReto | Implementación |
|---|---|
| 1.1 La consulta cero: el repositorio y el nodo | datos.js, Nodo, ListaEnlazada |
| 1.2 El historial clínico como lista enlazada | HistorialClinico, insertarInicio, insertarFinal, buscar, recorrer |
| 1.3 Corregir el historial sin romper la cadena | corregir, insertarEn, eliminar, pruebas de enlaces |
| 1.4 Patitas v0.1: historiales completos | mostrarHistoriales, informe de casos borde y tabla lista vs. arreglo |
| 2.1 La sala de espera: una cola de turnos | Cola, encolar, desencolar |
| 2.2 Urgencias primero | Recepcion, colas normales y urgentes, simulación |
| 2.3 Deshacer y rehacer: la pila | Pila, EditorNotas, editar, deshacer, rehacer |
| 2.4 Patitas v0.2: la recepción completa | simularRecepcion, mostrarRecepcion, reporte CSV |
| 3.1 El catálogo de servicios anidado | catalogo en datos.js, listarServicios |
| 3.2 Buscar en profundidad: rutas y paquetes | buscarRuta, sumarPrecios, DFS |
| 3.3 El historial, de forma recursiva | contarRecursivo, buscarRecursivo, sumarHistorialRecursivo, recorrerRecursivo |
| 3.4 Patitas v1.0: lanzamiento | mostrarRecursion, trazas CSV, comparación con iteración |

## Resultados verificables

- Día 1: 5 consultas iniciales para 3 mascotas; Luna, 3 consultas (120.000 COP); Toby, 2 (95.000 COP); Mía, ninguna.
- Día 2: 8 turnos atendidos, espera media de 8,25 minutos, máxima de 24 minutos.
- Día 3: 7 servicios hoja; el paquete Visita completa suma 90.000 COP y dentro de él, Kit de cuidado suma 45.000 COP.
- Pruebas: 28 casos automatizados, ejecutados con éxito.

## Alcance

Datos, precios, llegadas, mascotas y consultas ficticios, elegidos con fines académicos porque no se suministró una base de datos ni las instrucciones detalladas de cada MiniReto. La simulación usa una sola persona atendiendo; prioriza las urgencias pendientes, sin interrumpir una atención en curso. No es un sistema veterinario real ni una política de triaje. Los paquetes suman precios de sus hojas, sin descuentos. Los informes detallan estas decisiones y los límites de eficiencia.
