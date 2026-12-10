
# TaskFlow - Organizador de tareas

![TaskFlow](img/LogTaskFlow.png)

**Estudiante:** Gerson Miguel Paz Pantoja  
**Materia:** Diseño Web II  
**Docente:** Ing. Jared López  
**Universidad:** UPDS - Santa Cruz  
**Actividad:** 4

## Descripción del proyecto

Para esta actividad elegí Simple To-Do List, un proyecto bastante sencillo que originalmente permitía agregar y eliminar tareas utilizando jQuery.

Mi idea fue aprovechar esta base para crear una aplicación más completa que permita organizar actividades personales, académicas y laborales. Decidí llamarla TaskFlow y diseñar un logo propio para darle una identidad diferente al proyecto.

Proyecto original: https://github.com/ahmnouira/simple-todolist

Autor original: Ahmed Nouira (licencia MIT).

## Tecnologías utilizadas

- HTML5 y CSS3.
- JavaScript.
- jQuery 4.1.0 (versión completa y local).
- localStorage y JSON.
- VSCodium.
- Git y GitHub.
- Docker y Nginx.

## Modificaciones realizadas

### Traducción al español

Traduje toda la interfaz del proyecto, incluyendo los botones, titulos, campos del formulario y mensajes. También procuré que los textos de las nuevas funcionalidades fueran claros y fáciles de entender.

### Modificaciones en HTML y CSS

Reorganicé la estructura de la página utilizando etiquetas semánticas como header, main, section, article y footer.

Eliminé la dependencia de Bootstrap y creé mi propia hoja de estilos. Utilicé variables CSS para manejar los colores, lo que también me facilitó implementar el modo oscuro.

Además, agregué un diseño adaptable a diferentes pantallas, transiciones, un logo propio e imágenes e iconos locales para que la página no dependa de recursos externos.

### Modificaciones en JavaScript y jQuery

Conservé las funciones principales del proyecto original y agregué las siguientes mejoras:

- Edición de tareas.
- Categorías, prioridades y fechas límite.
- Descripciones y subtareas.
- Tareas favoritas, completadas y vencidas.
- Buscador, filtros y ordenamiento.
- Contadores y barra de progreso.
- Confirmación antes de eliminar.
- Opción para deshacer la última eliminación.
- Almacenamiento de tareas y del tema visual con localStorage.
- Exportación de tareas a CSV y JSON.
- Importación de respaldos JSON.
- Impresión de tareas.

Para realizar estas modificaciones utilicé varios métodos de jQuery vistos en clases, como .append(), .text(), .on(), .closest(), .toggleClass() y $.each().

También incorporé animaciones con slideDown(), slideUp(), fadeIn() y animate() para mejorar la interacción con la página.

## Dificultades encontradas

Al revisar el código original noté que los eventos de eliminación se registraban cada vez que se agregaba una tarea. Para corregir esto utilicé eventos delegados.

Otra dificultad fue que la versión Slim de jQuery no permitía utilizar los métodos de animación que necesitaba, por lo que decidí utilizar la versión completa.

Para guardar las tareas utilicé localStorage junto con JSON. También investigué el uso de Blob y FileReader para poder exportar e importar archivos desde el navegador.

## Ejecución del proyecto

El proyecto se puede ejecutar utilizando un servidor web estático. En mi caso utilicé Docker y Nginx en MiniOS.

Dirección local:

http://localhost:8080/p1/

No requiere una base de datos ni conexión a internet una vez que todos los archivos se encuentran instalados, ya que tanto jQuery como las imágenes están almacenados localmente.

## Evidencias

### Antes

![Proyecto original](evidencias/01-original.png)

### Después

![TaskFlow](evidencias/02-taskflow.png)

### Modo oscuro

![Modo oscuro](evidencias/04-modo-oscuro.png)

### Diseño responsive

![Responsive](evidencias/05-responsive.png)

### Exportación de tareas a CSV

![Exportación CSV](evidencias/08-exportacion-csv.png)

### Respaldo de tareas en JSON

![Respaldo JSON](evidencias/09-respaldo-json.png)

### Consola del navegador

![Consola](evidencias/10-consola.png)

## Relación con el ODS 8

TaskFlow busca ayudar a las personas a organizar mejor sus actividades, administrar su tiempo y llevar un seguimiento de sus tareas. De esta manera se relaciona con la productividad y el aprovechamiento de herramientas digitales.

## Créditos

- Proyecto original: Ahmed Nouira.
- Logo de TaskFlow: diseño propio.
- Ilustraciones: https://undraw.co/
- Iconos: https://lucide.dev/
- Material de referencia: Bloque 2 de Diseño Web II.

Se conserva la licencia MIT del proyecto original.
