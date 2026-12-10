// basado en Simple To-Do List de Ahmed Nouira (MIT)
$(function() {

    // variables que voy a utilizar para manejar las tareas
    const clave = "taskflow-paz-tareas-v1";
    var tareas = [];
    var editando = -1;
    var eliminadas = null;

    // imagenes locales para las categorias
    var iconos = { Universidad: "universidad.svg", Trabajo: "trabajo.svg", Personal: "personal.svg" };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && $.fx) { $.fx.off = true; }

    var categorias = ["Universidad", "Trabajo", "Personal", "Otra"];
    var prioridades = ["Alta", "Media", "Baja"];

    // muestra los mensajes de la pagina con una pequeña animacion
    function mensaje(texto, error) {
        $("#mensaje").stop(true, true).hide().text(texto).toggleClass("error", error === true).fadeIn(180);
    }

    // aqui guardo las tareas en el navegador
    function guardar() {
        try {
            localStorage.setItem(clave, JSON.stringify(tareas));
            return true;
        } catch (error) {
            mensaje("No se pudieron guardar los cambios en el navegador. Exporta una copia JSON.", true);
            return false;
        }
    }

    // compruebo que los datos tengan el formato correcto
    function datosValidos(datos) {
        if (!Array.isArray(datos) || datos.length > 5000) { return false; }

        var valido = true;

        $.each(datos, function(i, t) {
            if (!t || typeof t.texto !== "string" || !t.texto.trim() || t.texto.length > 120 ||
                categorias.indexOf(t.categoria) === -1 || prioridades.indexOf(t.prioridad) === -1 ||
                (t.descripcion !== undefined && (typeof t.descripcion !== "string" || t.descripcion.length > 500)) ||
                (t.favorita !== undefined && typeof t.favorita !== "boolean") ||
                (t.subtareas !== undefined && !subtareasValidas(t.subtareas)) ||
                typeof t.completada !== "boolean" || typeof t.fecha !== "string" ||
                (t.fecha !== "" && (!/^\d{4}-\d{2}-\d{2}$/.test(t.fecha) || !fechaValida(t.fecha)))) {
                valido = false;
            }
        });

        return valido;
    }

    // reviso que las subtareas no esten vacias ni superen el limite
    function subtareasValidas(lista) {
        if (!Array.isArray(lista) || lista.length > 20) { return false; }

        var valido = true;

        $.each(lista, function(i, sub) {
            if (!sub || typeof sub.texto !== "string" || !sub.texto.trim() || sub.texto.length > 100 || typeof sub.completada !== "boolean") {
                valido = false;
            }
        });

        return valido;
    }

    // esto permite recuperar las tareas de la version anterior
    function normalizar(datos) {
        $.each(datos, function(i, t) {
            if (t.descripcion === undefined) { t.descripcion = ""; }
            if (t.favorita === undefined) { t.favorita = false; }
            if (t.subtareas === undefined) { t.subtareas = []; }
        });

        return datos;
    }

    // comparo la fecha limite con la fecha de hoy
    function vencida(t) {
        var hoy = new Date();

        var fecha = hoy.getFullYear() + "-" + String(hoy.getMonth()+1).padStart(2,"0") + "-" + String(hoy.getDate()).padStart(2,"0");

        return !t.completada && t.fecha !== "" && t.fecha < fecha;
    }

    // compruebo que la fecha ingresada exista
    function fechaValida(valor) {
        var fecha = new Date(valor + "T00:00:00Z");

        return !isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
    }

    // recupero las tareas guardadas al abrir la pagina
    function cargar() {
        try {
            var datos = JSON.parse(localStorage.getItem(clave)) || [];

            if (datosValidos(datos)) {
                tareas = normalizar(datos);
            } else {
                mensaje("Los datos guardados no tienen el formato esperado.", true);
            }

        } catch (error) {
            mensaje("No se pudieron leer las tareas guardadas.", true);
        }
    }

    // aqui actualizo los contadores y el porcentaje de progreso
    function actualizarResumen() {
        var hechas = 0;
        var tarde = 0;

        $.each(tareas, function(i, t) {
            if (t.completada) { hechas += 1; }
            if (vencida(t)) { tarde += 1; }
        });

        var porcentaje = tareas.length > 0 ? Math.round(hechas * 100 / tareas.length) : 0;

        $("#total").text(tareas.length);
        $("#vencidas").text(tarde);
        $("#saludo-progreso").text("Has completado " + hechas + " de " + tareas.length + " tareas.");
        $("#limpiarCompletadas").prop("disabled", hechas === 0);
        $("#deshacer").prop("disabled", eliminadas === null);
        $("#pendientes").text(tareas.length - hechas);
        $("#completadas").text(hechas);
        $("#porcentaje").text(porcentaje + " %");

        // pequeña animacion para la barra de progreso
        $("#progreso").stop(true, false).animate({value: porcentaje}, 240).text(porcentaje + " %");

        $("#removeAll, #exportarCsv, #exportarJson").prop("disabled", tareas.length === 0);
    }

    // creo los elementos de cada tarea usando jquery
    function mostrarTarea(tarea, indice, animar) {

        // mantuve la creacion de li que tenia el proyecto original
        var li = $("<li>").addClass("tarea " + tarea.prioridad.toLowerCase())
            .toggleClass("hecha", tarea.completada).toggleClass("atrasada", vencida(tarea)).attr("data-indice", indice);

        var check = $("<input>").attr({type: "checkbox", "aria-label": "Marcar como completada: " + tarea.texto})
            .addClass("marcar").prop("checked", tarea.completada);

        var texto = $("<div>").addClass("tarea-texto");

        texto.append($("<span>").addClass("nombre-tarea").text(tarea.texto));

        // informacion de la categoria, prioridad y fecha
        var detalle = tarea.categoria + " · Prioridad " + tarea.prioridad;

        if (tarea.fecha !== "") {
            detalle += " · Vence: " + tarea.fecha.split("-").reverse().join("/");
        }

        if (vencida(tarea)) {
            detalle += " · Vencida";
        }

        var linea = $("<span>").addClass("detalle-tarea");

        // pongo el icono correspondiente a cada categoria
        if (iconos[tarea.categoria]) {
            linea.append($("<img>").attr({src: "img/" + iconos[tarea.categoria], alt: ""}).addClass("icono-categoria"));
        }

        linea.append(document.createTextNode(detalle));
        texto.append(linea);

        if (tarea.descripcion) {
            texto.append($("<p>").addClass("descripcion-tarea").text(tarea.descripcion));
        }

        // aqui muestro las subtareas y cuantas estan hechas
        if (tarea.subtareas.length) {
            var lista = $("<div>").addClass("sublista");
            var hechas = 0;

            $.each(tarea.subtareas, function(j, sub) {
                if (sub.completada) { hechas++; }
            });

            lista.append($("<strong>").text("Subtareas: " + hechas + "/" + tarea.subtareas.length));

            $.each(tarea.subtareas, function(j, sub) {
                var etiqueta = $("<label>").toggleClass("subhecha", sub.completada);

                etiqueta.append(
                    $("<input>").attr({type:"checkbox", "data-sub":j}).addClass("marcar-sub").prop("checked", sub.completada),
                    $("<span>").text(sub.texto)
                );

                lista.append(etiqueta);
            });

            texto.append(lista);
        }

        li.append($("<div>").addClass("tarea-contenido").append(check, texto));

        // botones que aparecen debajo de cada tarea
        var acciones = $("<div>").addClass("acciones-tarea");

        acciones.append($("<button>").attr({type:"button", "aria-pressed": String(tarea.favorita)}).addClass("secundario favorita").text(tarea.favorita ? "★ Favorita" : "☆ Favorita"));

        acciones.append($("<button>").attr("type", "button").addClass("secundario editar").text("Editar"));

        acciones.append($("<button>").attr("type", "button").addClass("peligro eliminar").text("Eliminar"));

        li.append(acciones);

        $("#mylist").append(li);

        // animacion al mostrar las tareas
        if (animar === true) {
            li.hide().slideDown(220);
        }
    }

    // muestra las tareas segun la busqueda y los filtros
    function renderizar(animar) {
        var busqueda = $("#buscar").val().trim().toLowerCase();
        var estado = $("#estado").val();
        var prioridad = $("#filtroPrioridad").val();
        var visibles = 0;
        var categoria = $("#filtroCategoria").val();
        var soloFavoritas = $("#soloFavoritos").prop("checked");
        var orden = $("#orden").val();
        var indices = [];

        $.each(tareas, function(i) {
            indices.push(i);
        });

        // ordeno los indices para no cambiar las posiciones del arreglo original
        indices.sort(function(a, b) {
            var x = tareas[a], y = tareas[b];

            if (orden === "nombre") {
                return x.texto.localeCompare(y.texto, "es");
            }

            if (orden === "prioridad") {
                return prioridades.indexOf(x.prioridad) - prioridades.indexOf(y.prioridad);
            }

            if (orden === "fecha") {
                return (x.fecha || "9999-99-99").localeCompare(y.fecha || "9999-99-99");
            }

            return a-b;
        });

        $("#mylist").empty();

        // compruebo cuales tareas coinciden con los filtros seleccionados
        $.each(indices, function(pos, i) {
            var t = tareas[i];

            var coincideTexto = (t.texto + " " + t.categoria + " " + t.descripcion).toLowerCase().indexOf(busqueda) !== -1;

            var coincideEstado = estado === "todas" || (estado === "pendientes" && !t.completada) ||
                (estado === "completadas" && t.completada) || (estado === "vencidas" && vencida(t));

            if (coincideTexto && coincideEstado && (prioridad === "todas" || prioridad === t.prioridad) && (categoria === "todas" || categoria === t.categoria) && (!soloFavoritas || t.favorita)) {
                mostrarTarea(t, i, animar);
                visibles += 1;
            }
        });

        // cambio la imagen dependiendo de si hay tareas o resultados
        $("#vacio").prop("hidden", visibles !== 0);

        $("#texto-vacio").text(tareas.length === 0 ? "Todavía no hay tareas." : "No hay tareas que coincidan con los filtros.");

        $("#imagen-vacio").attr("src", tareas.length === 0 ? "img/sin-tareas.svg" : "img/sin-resultados.svg");

        actualizarResumen();
    }

    // limpio los campos del formulario
    function limpiarFormulario() {
        $("#formulario")[0].reset();

        editando = -1;

        $("#titulo-formulario").text("Nueva tarea");
        $("#add").text("Agregar tarea");
        $("#cancelar").prop("hidden", true);
    }

    // aqui agrego o modifico una tarea
    $("#formulario").on("submit", function(event) {
        event.preventDefault();

        var texto = $("#new-item").val().trim();
        var fecha = $("#fecha").val();

        // evito que se agreguen tareas vacias
        if (texto === "" || texto.length > 120) {
            mensaje("Escribe una tarea de entre 1 y 120 caracteres.", true);
            $("#new-item").focus();
            return;
        }

        if (fecha !== "" && !fechaValida(fecha)) {
            mensaje("Ingresa una fecha válida.", true);
            return;
        }

        var descripcion = $("#descripcion").val().trim();
        var subtareas = [];

        var anteriores = editando === -1 ? [] : tareas[editando].subtareas.slice();

        // separo las subtareas por cada salto de linea
        $.each($("#subtareas").val().split(/\r?\n/), function(i, linea) {

            linea = linea.trim();

            if (linea) {
                var completada = false;

                // conservo el estado de las subtareas al editar
                for (var j = 0; j < anteriores.length; j++) {
                    if (anteriores[j] && anteriores[j].texto === linea) {
                        completada = anteriores[j].completada;
                        anteriores[j] = null;
                        j = anteriores.length;
                    }
                }

                subtareas.push({texto: linea, completada: completada});
            }
        });

        if (descripcion.length > 500 || !subtareasValidas(subtareas)) {
            mensaje("Máximo 20 subtareas de 100 caracteres y 500 caracteres de descripción.", true);
            return;
        }

        // datos que tendra cada tarea
        var tarea = {
            texto: texto,
            categoria: $("#categoria").val(),
            prioridad: $("#prioridad").val(),
            fecha: fecha,
            completada: false,
            descripcion: descripcion,
            subtareas: subtareas,
            favorita: false
        };

        var aviso = "Tarea agregada correctamente.";

        // si no estoy editando agrego una tarea nueva
        if (editando === -1) {

            if (tareas.length >= 5000) {
                mensaje("Se alcanzó el límite de 5000 tareas.", true);
                return;
            }

            tareas.push(tarea);

        } else {

            tarea.completada = tareas[editando].completada;
            tarea.favorita = tareas[editando].favorita;
            tareas[editando] = tarea;

            aviso = "Tarea actualizada correctamente.";
        }

        limpiarFormulario();

        if (guardar()) {
            mensaje(aviso);
        }

        renderizar(true);

        $("#new-item").focus();
    });

    // marco una tarea como completada o pendiente
    $("#mylist").on("change", ".marcar", function() {
        var i = Number($(this).closest("li").attr("data-indice"));

        tareas[i].completada = $(this).prop("checked");

        if (guardar()) {
            mensaje("Estado actualizado.");
        }

        renderizar();
    });

    // cargo los datos de la tarea en el formulario para editarla
    $("#mylist").on("click", ".editar", function() {
        editando = Number($(this).closest("li").attr("data-indice"));

        var t = tareas[editando];

        $("#new-item").val(t.texto).focus();
        $("#categoria").val(t.categoria);
        $("#prioridad").val(t.prioridad);
        $("#fecha").val(t.fecha);
        $("#descripcion").val(t.descripcion);

        var lineas = [];

        $.each(t.subtareas, function(i, sub) {
            lineas.push(sub.texto);
        });

        $("#subtareas").val(lineas.join("\n"));
        $("#titulo-formulario").text("Editar tarea");
        $("#add").text("Guardar cambios");
        $("#cancelar").prop("hidden", false);

        mensaje("Modifica los datos y guarda los cambios.");
    });

    // cancelo la edicion sin modificar la tarea
    $("#cancelar").on("click", function() {
        limpiarFormulario();
        mensaje("Edición cancelada.");
    });

    // cambio el estado de una subtarea
    $("#mylist").on("change", ".marcar-sub", function() {
        var i = Number($(this).closest("li").attr("data-indice"));
        var j = Number($(this).attr("data-sub"));

        tareas[i].subtareas[j].completada = $(this).prop("checked");

        if (guardar()) {
            mensaje("Subtarea actualizada.");
        }

        renderizar();
    });

    // agrego o quito una tarea de favoritos
    $("#mylist").on("click", ".favorita", function() {
        var i = Number($(this).closest("li").attr("data-indice"));

        tareas[i].favorita = !tareas[i].favorita;

        if (guardar()) {
            mensaje("Favorito actualizado.");
        }

        renderizar();
    });

    // guardo las tareas borradas por si se quiere deshacer
    function eliminarIndices(indices) {
        eliminadas = [];

        $.each(indices, function(pos, i) {
            eliminadas.push({indice:i, tarea:tareas[i]});
        });

        for (var j = indices.length-1; j >= 0; j--) {
            tareas.splice(indices[j], 1);
        }

        limpiarFormulario();

        if (guardar()) {
            mensaje("Tareas eliminadas. Puedes deshacer la última eliminación.");
        }

        renderizar();
    }

    // pido confirmacion antes de eliminar una tarea
    $("#mylist").on("click", ".eliminar", function() {
        var li = $(this).closest("li");
        var i = Number(li.attr("data-indice"));

        if (confirm("¿Deseas eliminar esta tarea?")) {

            // hago una copia para mostrar la animacion al eliminar
            var copia = li.clone().find("button, input").remove().end();

            eliminarIndices([i]);

            $("#mylist").prepend(copia);

            copia.slideUp(220, function() {
                $(this).remove();
            });
        }
    });

    // elimina todas las tareas de la lista
    $("#removeAll").on("click", function() {

        if (confirm("¿Deseas eliminar todas las tareas?")) {
            var indices = [];

            $.each(tareas, function(i) {
                indices.push(i);
            });

            eliminarIndices(indices);
        }
    });

    // elimina solamente las tareas que ya estan hechas
    $("#limpiarCompletadas").on("click", function() {

        if (confirm("¿Eliminar las tareas completadas?")) {
            var indices = [];

            $.each(tareas, function(i,t) {
                if (t.completada) {
                    indices.push(i);
                }
            });

            eliminarIndices(indices);
        }
    });

    // recupero las tareas de la ultima eliminacion
    $("#deshacer").on("click", function() {

        if (!eliminadas) { return; }

        if (tareas.length + eliminadas.length > 5000) {
            mensaje("No hay espacio para recuperar las tareas.", true);
            return;
        }

        $.each(eliminadas, function(i, dato) {
            tareas.splice(dato.indice, 0, dato.tarea);
        });

        eliminadas = null;

        limpiarFormulario();

        if (guardar()) {
            mensaje("Eliminación deshecha.");
        }

        renderizar(true);
    });

    // actualizo la lista cuando se escribe o se cambia algun filtro
    $("#buscar").on("input", renderizar);

    $("#estado, #filtroPrioridad, #orden, #filtroCategoria, #soloFavoritos").on("change", renderizar);

    // abre la ventana de impresion del navegador
    $("#imprimir").on("click", function() {
        window.print();
    });

    // cambio la clase del body para activar o quitar el modo oscuro
    function aplicarTema(oscuro) {
        $("body").toggleClass("oscuro", oscuro);

        $("#tema").text(oscuro ? "Modo claro" : "Modo oscuro").attr("aria-pressed", String(oscuro));
    }

    // guardo el tema para que se mantenga al recargar la pagina
    $("#tema").on("click", function() {
        var oscuro = !$("body").hasClass("oscuro");

        aplicarTema(oscuro);

        try {
            localStorage.setItem("taskflow-paz-tema", oscuro ? "oscuro" : "claro");
        } catch (error) {
            mensaje("No se pudo guardar el tema.", true);
        }
    });

    // creo un archivo para descargarlo directamente desde el navegador
    function descargar(contenido, tipo, nombre) {
        var blob = new Blob([contenido], {type: tipo});
        var url = URL.createObjectURL(blob);

        var enlace = $("<a>").attr({href: url, download: nombre}).appendTo("body");

        enlace[0].click();
        enlace.remove();

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    // preparo los textos para que se lean correctamente en excel
    function campoCsv(valor) {
        var texto = String(valor);

        // evito que excel interprete el texto como una formula
        if (/^[\s]*[=+\-@]/.test(texto) || /^[\t\r\n]/.test(texto)) {
            texto = "'" + texto;
        }

        return '"' + texto.replace(/"/g, '""') + '"';
    }

    // aqui exporto todas las tareas en formato CSV
    $("#exportarCsv").on("click", function() {

        var csv = "\uFEFFTarea;Categoría;Prioridad;Fecha límite;Estado;Descripción;Favorita;Subtareas\r\n";

        $.each(tareas, function(i, t) {
            var subs = [];

            $.each(t.subtareas, function(j, sub) {
                subs.push((sub.completada ? "[Hecha] " : "[Pendiente] ") + sub.texto);
            });

            csv += [
                campoCsv(t.texto),
                campoCsv(t.categoria),
                campoCsv(t.prioridad),
                campoCsv(t.fecha),
                campoCsv(t.completada ? "Completada" : "Pendiente"),
                campoCsv(t.descripcion),
                campoCsv(t.favorita ? "Sí" : "No"),
                campoCsv(subs.join(" | "))
            ].join(";") + "\r\n";
        });

        descargar(csv, "text/csv;charset=utf-8", "taskflow-tareas.csv");

        mensaje("Exportación CSV preparada.");
    });

    // exporto las tareas como respaldo en JSON
    $("#exportarJson").on("click", function() {

        descargar(JSON.stringify(tareas, null, 2), "application/json", "taskflow-respaldo.json");

        mensaje("Copia de seguridad preparada.");
    });

    // abre el explorador para seleccionar un archivo
    $("#importar").on("click", function() {
        $("#archivo")[0].click();
    });

    // recupero las tareas desde un archivo JSON
    $("#archivo").on("change", function() {
        var archivo = this.files[0];

        $(this).val("");

        if (!archivo) { return; }

        // limite de tamaño para el archivo
        if (archivo.size > 5000000) {
            mensaje("El archivo supera los 5 MB permitidos.", true);
            return;
        }

        var lector = new FileReader();

        lector.onload = function() {
            try {
                var datos = JSON.parse(lector.result);

                // reviso los datos antes de reemplazar las tareas actuales
                if (!datosValidos(datos)) {
                    mensaje("La copia no tiene el formato válido de TaskFlow.", true);
                    return;
                }

                if (confirm("¿Importar la copia? Se reemplazarán las tareas actuales.")) {

                    tareas = normalizar(datos);
                    eliminadas = null;

                    limpiarFormulario();

                    if (guardar()) {
                        mensaje("Copia recuperada correctamente.");
                    }

                    renderizar();
                }

            } catch (error) {
                mensaje("El archivo no contiene JSON válido.", true);
            }
        };

        lector.onerror = function() {
            mensaje("No se pudo leer el archivo.", true);
        };

        lector.readAsText(archivo);
    });

    // al iniciar la pagina cargo las tareas y el tema guardado
    cargar();

    try {
        aplicarTema(localStorage.getItem("taskflow-paz-tema") === "oscuro");
    } catch (error) {
        aplicarTema(false);
    }

    // muestro todas las tareas al iniciar
    renderizar();
});