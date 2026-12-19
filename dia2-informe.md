# Día 2 · Patitas v0.2 — Pilas y colas

## Estrategia

Cola mantiene referencias al frente y al final; encolar agrega al final y desencolar retira del frente (FIFO). Pila usa un nodo tope; apilar y desapilar operan en ese extremo (LIFO). No se emplea shift ni un recorrido para las operaciones básicas.

Recepcion tiene una cola normal y otra urgente. Si hay urgencias esperando, consume su frente; si no, consume el frente normal. Dentro de cada cola se conserva el orden original en caso de empate. La consulta activa no se interrumpe. Se simula una sola persona atendiendo y los tiempos se expresan en minutos desde la apertura.

## Reporte de tiempos de espera

Ejecutar `npm run v02`. El archivo [turnos-espera.csv](turnos-espera.csv) exporta el resultado calculado.

| Turno | Prioridad | Llegada | Duración | Inicio | Fin | Espera |
|---|---|---:|---:|---:|---:|---:|
| T01 | Normal | 0 | 10 | 0 | 10 | 0 |
| T03 | Urgente | 4 | 5 | 10 | 15 | 6 |
| T04 | Urgente | 4 | 6 | 15 | 21 | 11 |
| T02 | Normal | 2 | 8 | 21 | 29 | 19 |
| T06 | Urgente | 25 | 3 | 29 | 32 | 4 |
| T05 | Normal | 8 | 4 | 32 | 36 | 24 |
| T08 | Urgente | 45 | 2 | 45 | 47 | 0 |
| T07 | Normal | 45 | 4 | 47 | 51 | 2 |

Espera = inicio − llegada. Promedio = suma de esperas / cantidad de turnos; para una cola vacía se reporta 0.

| Grupo | Atendidos | Espera total | Promedio | Máxima |
|---|---:|---:|---:|---:|
| Todos | 8 | 66 | 8.25 | 24 |
| Urgentes | 4 | 21 | 5.25 | 11 |
| Normales | 4 | 45 | 11.25 | 24 |

La última consulta finaliza en el minuto 51; el intervalo ocioso es del minuto 36 al 45 (9 minutos). T03 y T04 llegan juntas y mantienen FIFO; T08 tiene prioridad sobre T07 aunque llegan al mismo tiempo. T01 nunca se interrumpe.

## Deshacer y rehacer

La edición guarda el texto previo en una pila de historial y limpia la pila de rehacer. Deshacer guarda el texto actual en la pila futura y restaura el anterior. Rehacer realiza el movimiento inverso.

| Paso | Texto de ejemplo | Resultado |
|---|---|---|
| Inicial | Turno registrado | Ambas pilas vacías |
| Editar A | Teléfono actualizado | Inicial pasa a historial |
| Editar B | Teléfono y contacto actualizados | A pasa a historial |
| Deshacer | Teléfono actualizado | B pasa a futuro |
| Rehacer | Teléfono y contacto actualizados | B vuelve a ser actual |
| Deshacer y nueva edición C | Contacto confirmado | Se descarta futuro |
| Intentar rehacer | Contacto confirmado | false (futuro vacío) |

Se simulan notas de recepción, no la reversión de atenciones realizadas.

## Análisis de complejidad

| Operación | Tiempo | Espacio auxiliar por operación |
|---|---:|---:|
| Encolar, desencolar, ver frente | O(1) | O(1) |
| Apilar, desapilar, ver tope | O(1) | O(1) |
| Seleccionar turno urgente o normal | O(1) | O(1) |
| Editar, deshacer, rehacer | O(1) en referencias | O(1) por edición |
| Procesar n turnos ya ordenados | O(n) | O(n) por colas y resultados |
| Simulación completa con ordenamiento | O(n log n) típico | O(n) en datos y resultados |

El ordenamiento se realiza una vez al inicio; el estándar JavaScript no fija la complejidad de sort, y la estimación corresponde a ordenamiento comparativo típico de Node.js. El cálculo del resumen recorre los resultados en O(n). Los textos se manejan como referencias (su construcción/copia puede depender de la longitud). Las pilas almacenan O(m) versiones para m ediciones. El modelo no garantiza una espera máxima para turnos normales ante urgencias continuas y no representa un protocolo sanitario real.

## Pruebas

9 pruebas automatizadas en `dia2.test.js`: FIFO, LIFO, estructuras vacías, prioridad, empate, llegadas desordenadas, tiempo ocioso, simulación vacía, datos inválidos y la gestión de deshacer/rehacer con limpieza de la pila futura. Ejecutar `node --test dia2.test.js`.
