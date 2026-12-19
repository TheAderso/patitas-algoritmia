# Día 3 · Patitas v1.0 — Recursión

## Catálogo anidado

```text
Patitas
├── Consultas
│   ├── Consulta general (45000)
│   └── Seguimiento (35000)
├── Bienestar
│   ├── Baño (30000)
│   └── Cuidado
│       └── Corte de uñas (15000)
└── Paquetes
    └── Visita completa (P01)
        ├── Consulta incluida (45000)
        └── Kit de cuidado (P02)
            ├── Baño incluido (30000)
            └── Corte de uñas incluido (15000)
```

DFS (búsqueda en profundidad) visita los hijos de izquierda a derecha. La ruta de P01 es Patitas > Paquetes > Visita completa. El paquete P02 cuesta 45.000 COP; P01 suma 90.000 COP y todo el árbol suma 215.000 COP (7 hojas, incluyendo los componentes de paquetes, no un precio de venta del catálogo completo).

## Caso base y paso recursivo

| Función | Caso base | Caso recursivo |
|---|---|---|
| listarServicios | null o servicio hoja | Visitar hijos con la ruta extendida |
| buscarRuta | null, ID encontrado o hoja sin coincidencia | Buscar en cada hijo; regresar al encontrar |
| sumarPrecios | null/grupo vacío: 0; hoja: precio | Sumar los resultados de cada hijo |
| contarRecursivo | nodo null: 0 | 1 + contar(siguiente) |
| buscarRecursivo | null o ID encontrado | Buscar en siguiente |
| sumarHistorialRecursivo | nodo null: 0 | costo actual + sumar(siguiente) |
| recorrerRecursivo | nodo null | Agregar dato y recorrer siguiente |

El catálogo comprueba ciclos en la rama activa, y las listas provienen de la estructura acíclica del Día 1.

## Traza de la pila de llamadas

Contar las consultas C01 → C02 → C03 → null de Luna:

| Orden | Profundidad | Evento | Llamada | Detalle |
|---:|---:|---|---|---|
| 1 | 0 | Entra | contar(C01) | 1 + contar(siguiente) |
| 2 | 1 | Entra | contar(C02) | 1 + contar(siguiente) |
| 3 | 2 | Entra | contar(C03) | 1 + contar(siguiente) |
| 4 | 3 | Base | contar(null) | Retorna 0 |
| 5 | 2 | Sale | contar(C03) | Retorna 1 |
| 6 | 1 | Sale | contar(C02) | Retorna 2 |
| 7 | 0 | Sale | contar(C01) | Retorna 3 |

Hay cuatro frames en el punto de mayor profundidad (incluido el caso base). Al volver de la recursión se obtienen 1, 2 y 3. La suma del historial retorna 40.000, 75.000 y finalmente 120.000 COP. La búsqueda de C02 se detiene en el segundo nodo y retorna el mismo dato por los frames anteriores.

En la suma del paquete, sumar(P01) obtiene 45.000 de S05 y llama a sumar(P02); P02 obtiene 30.000 de S06 y 15.000 de S07, retorna 45.000 y P01 retorna 90.000. Las trazas completas de entrada, caso base y retorno se generan en el [CSV](trazas-recursion.csv); el programa también muestra trazas en consola mediante `npm run v10`.

## Recursión vs. iteración

n es la cantidad de nodos, h es la altura del árbol y L la longitud total de las rutas entregadas. Se excluye el almacenamiento de trazas y resultados de la memoria auxiliar.

| Operación | Tiempo recursivo | Auxiliar recursivo | Alternativa |
|---|---:|---:|---|
| Listar catálogo con rutas | O(n + L) | O(h) | DFS iterativo con pila explícita |
| Buscar ruta | O(n) peor caso | O(h) | DFS iterativo |
| Sumar catálogo | O(n) | O(h) | Recorrido iterativo con acumulador |
| Contar historial | O(n) | O(n) | longitud almacenada: O(1) |
| Buscar en lista | O(n) | O(n) | Iterativa: O(n), O(1) auxiliar |
| Sumar historial | O(n) | O(n) | Iterativa: O(n), O(1) auxiliar |
| Recorrer lista | O(n) | O(n) | Iterativa: O(n), O(1) auxiliar |

El catálogo recursivo expresa naturalmente la jerarquía y usa una pila proporcional a la profundidad (asumiendo datos de tamaño constante); los resultados de listado ocupan O(L). Las listas lineales son mejores candidatas para ciclos en producción: una lista profunda puede exceder la pila de llamadas de Node.js. Guardar trazas consume memoria adicional proporcional a sus registros y al texto almacenado.

## Pruebas y conclusión

9 pruebas en `dia3.test.js`: catálogo vacío, hoja, rutas presentes/ausentes, paquetes anidados, sumas, ciclos y datos inválidos, lista vacía, equivalencia recursiva con recorrido iterativo, búsquedas cortas, trazas y listas modificadas. Ejecutar `node --test dia3.test.js`.

Se utiliza recursión para comprender la descomposición y el retorno de llamadas, no porque siempre sea más eficiente.
