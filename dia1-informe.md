# Día 1 · Patitas v0.1 — Listas enlazadas

## Diseño

Cada Nodo almacena una consulta y una referencia `siguiente`. ListaEnlazada conserva `cabeza`, `cola` y `longitud`. En una lista vacía ambos extremos son null y longitud es 0; cuando hay elementos, la cola siempre apunta al último nodo, cuyo siguiente es null. HistorialClinico valida consultas y evita IDs duplicados; corregir cambia solo el dato del nodo, no sus enlaces.

## Reporte por consola

Ejecutar `npm run v01`.

| Mascota | Consultas iniciales | Costo acumulado (COP) |
|---|---:|---:|
| Luna | 3 | 120000 |
| Toby | 2 | 95000 |
| Mía | 0 | 0 |
| Total | 5 | 215000 |

El programa también imprime todas las consultas (ID, fecha, motivo y costo), y muestra el historial de Luna después de corregir, insertar y eliminar.

## Traza de cambios

| Operación | Cadena | Cabeza | Cola | Longitud |
|---|---|---|---|---:|
| Crear lista | null | null | null | 0 |
| Agregar C01 | C01 → null | C01 | C01 | 1 |
| Agregar C02 | C01 → C02 → null | C01 | C02 | 2 |
| Agregar C03 | C01 → C02 → C03 → null | C01 | C03 | 3 |
| Corregir C02 | C01 → C02 → C03 → null | C01 | C03 | 3 |
| Insertar C06 en índice 2 | C01 → C02 → C06 → C03 → null | C01 | C03 | 4 |
| Eliminar C01 | C02 → C06 → C03 → null | C02 | C03 | 3 |

El último acumulado es 35.000 + 25.000 + 40.000 = 100.000 COP. El nodo C02 conserva su identidad al corregir el motivo.

## Tabla lista vs. arreglo

Complejidad temporal en el peor caso, excepto cuando se indica amortizada. n es la cantidad de elementos. Se asumen datos de tamaño constante.

| Operación | Lista simplemente enlazada (con cola) | Arreglo dinámico |
|---|---:|---:|
| Acceder por índice | O(n) (recorrido) | O(1) |
| Insertar al inicio | O(1) | O(n) (desplazar) |
| Insertar al final | O(1) | O(1) amortizado |
| Insertar en medio mediante índice | O(n) | O(n) |
| Insertar tras un nodo ya conocido | O(1) | O(n) |
| Buscar por ID no indexado | O(n) | O(n) |
| Eliminar el primero conocido | O(1) | O(n) |
| Eliminar el último conocido | O(n), localizar predecesor | O(1) |
| Eliminar por ID | O(n) | O(n) |
| Recorrer todos | O(n) | O(n) |
| Obtener longitud almacenada | O(1) | O(1) |
| Espacio para n consultas | O(n), referencia extra por nodo | O(n), capacidad del arreglo |

Estas son estimaciones teóricas, no mediciones de reloj. La inserción al principio no mueve las consultas existentes: para n = 10, 100, 1000, un arreglo requiere desplazar conceptualmente 10, 100, 1000 elementos; la lista mantiene un número constante de cambios de puntero. La búsqueda de duplicados en HistorialClinico.registrar es O(n), aunque el append de la estructura básica sea O(1); construir n registros con esa validación cuesta O(n²). Un recorrido usa O(1) memoria auxiliar si no acumula resultados; convertir a arreglo utiliza O(n) para la salida.

## Bitácora de casos borde

| Escenario probado | Resultado esperado |
|---|---|
| Lista vacía | Cabeza/cola null, longitud 0, búsqueda y eliminación null |
| Un solo nodo | Cabeza y cola coinciden; eliminar deja la lista vacía |
| Inserción al principio, medio y final | Orden y longitud correctos, cola válida |
| Índice negativo, decimal o mayor que longitud | Error, sin modificar lista |
| Borrar cabeza, medio o cola | Enlaces conservados, sin ciclos ni pérdida de nodos |
| Borrar ID inexistente | null; cadena sin cambios |
| Vaciar y reinsertar | Se recuperan correctamente ambos extremos |
| ID repetido en estructura genérica | Busca y elimina la primera coincidencia |
| ID repetido en historial clínico | Rechazado por validación de dominio |
| Dato o consulta inválida | Error; no se altera el historial |
| Corregir consulta existente/inexistente | Cambia datos conservando enlaces / false |
| Historial vacío y cálculo acumulado | Total 0 / suma de las consultas actuales |

Las 10 pruebas de `dia1.test.js` verifican los escenarios relevantes y la integridad de los enlaces. Ejecutar `node --test dia1.test.js`. No se pretende cubrir toda combinación de entrada posible.

**Conclusión:** la lista es útil cuando se modifica la cadena mediante referencias; un arreglo tiene mejor acceso aleatorio. La búsqueda por ID sigue siendo lineal en ambas estructuras.
