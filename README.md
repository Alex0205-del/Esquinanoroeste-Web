# Método de Esquina Noroeste (Web) 🌐

Aplicación web educativa que implementa el método de la esquina noroeste para resolver problemas de transporte. Permite generar una tabla dinámica a partir del número de fuentes y destinos, capturar los datos y obtener el costo total con las asignaciones realizadas.

## ¿Para qué sirve?

- Practicar y automatizar el cálculo de asignaciones del método de la esquina noroeste.
- Resolver problemas de transporte en el navegador sin instalar programas.

## Cómo se usa

1. Abre `index.html` en el navegador.
2. Escribe el número de **fuentes** (filas) y **destinos** (columnas).
3. Pulsa **Genera una tabla**.
4. Llena la tabla con los costos, ofertas y demandas correspondientes. La esquina inferior derecha muestra la oferta total / demanda total y avisa si el problema está desbalanceado.
5. Pulsa **Resolver** para calcular el resultado; se muestran las asignaciones, el costo total y una explicación paso a paso.
6. Usa **Crea otra tabla** para empezar de nuevo.

El método asume que la oferta total es igual a la demanda total.

## Estructura

```text
index.html   # Formulario inicial y contenedor de la tabla
main.js      # Generación dinámica de la tabla y algoritmo de la esquina noroeste
estilos.css  # Estilos básicos de la página
```

## Tecnologías

HTML5, CSS3 y JavaScript (manipulación del DOM).
