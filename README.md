# TaskFlow — Organizador de tareas

Actividad 4 de Diseño Web II. Adaptación de [Simple To-Do List](https://github.com/ahmnouira/simple-todolist), creado por Ahmed Nouira (2019), bajo licencia MIT. Se conserva el archivo LICENSE original.

## Tecnologías

HTML5, CSS3, JavaScript y jQuery 4.1.0 completa (biblioteca local). VSCodium, Git, Docker y Nginx como herramientas de desarrollo y prueba. No requiere una base de datos ni un backend.

## Modificaciones por premisa

### Traducción

Se tradujeron los títulos, etiquetas, botones, mensajes, estados, campos de formulario y textos de ayuda. El nombre TaskFlow es la marca del organizador.

### Visual

- Se sustituyeron contenedores genéricos por `header`, `main`, `section`, `article` y `footer`, con etiquetas asociadas a los campos.
- Se reemplazó Bootstrap por una hoja propia `css/tema.css`, con variables de color, tipografía, tarjetas y estados de foco.
- Se incorporaron media queries, transiciones y un modo claro/oscuro.

### Funcional

Se conservan las operaciones de agregar y eliminar tareas. Se añadieron edición, estados de finalización, categorías, prioridades, fechas límite, búsqueda, filtros y un resumen de progreso. Las tareas y el tema se guardan con `localStorage`. El usuario puede exportar todas las tareas a CSV o JSON e importar una copia JSON válida, previa confirmación. Se utilizan selectores, eventos delegados, `.text()`, `.append()`, `.closest()`, `.toggleClass()` y `$.each()` de jQuery. La descarga utiliza `Blob` y la importación utiliza `FileReader`, APIs de JavaScript del navegador.

## Dificultades y soluciones técnicas

El código base registraba manejadores de eliminación dentro del evento de agregar tareas; se trasladaron a eventos delegados únicos. La variante Slim no incluye los efectos de animación de jQuery; esta revisión usa la versión completa local, con slideDown, slideUp, fadeIn, animate y stop. La importación valida el formato de los datos, y el CSV escapa comillas y neutraliza fórmulas potenciales. Los datos se muestran con `.text()` para evitar interpretar el texto de una tarea como HTML.

## Ejecución

Abrir `index.html` mediante un servidor web estático, por ejemplo Nginx. Debe existir `lib/jquery-4.1.0.min.js`. Los datos se guardan en el navegador de cada usuario, no se sincronizan entre equipos. Los archivos CSV usan punto y coma como separador y UTF-8; al importarlos en Calc, seleccionar esas opciones. El JSON permite trasladar las tareas entre navegadores.

## Eje transversal y ODS 8

La aplicación apoya la organización de actividades académicas y laborales, la planificación de prioridades y el seguimiento de objetivos. La exportación de datos facilita la adaptabilidad digital y reduce la necesidad de volver a introducir información en otras herramientas. Esto se relaciona con la productividad y el trabajo decente del ODS 8, sin implicar que el software por sí solo garantice esos resultados.

## Segunda modernización

Logo personalizado del estudiante (`img/LogTaskFlow.png`), favicon y recursos SVG locales. Ilustraciones e iconos: registrar sus autores y enlaces originales según los archivos descargados (por ejemplo, unDraw y Lucide si se usaron esas fuentes). Se añadieron descripción, subtareas, favoritos, filtro por categoría, vencimientos, ordenamiento, eliminación de completadas, deshacer la última eliminación durante la sesión e impresión de la lista filtrada. El CSV incluye los campos nuevos; JSON mantiene compatibilidad con respaldos anteriores. Se conserva la misma clave de almacenamiento. Las subtareas se controlan independientemente de la tarea principal. No se requiere conexión a Internet para ejecutar el sitio con los recursos locales instalados.
