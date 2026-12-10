// Adaptación de Simple To-Do List de Ahmed Nouira (MIT).
$(function() {
    const clave = "taskflow-paz-tareas-v1";
    var tareas = [];
    var editando = -1;
    var categorias = ["Universidad", "Trabajo", "Personal", "Otra"];
    var prioridades = ["Alta", "Media", "Baja"];

    function mensaje(texto, error) {
        $("#mensaje").text(texto).toggleClass("error", error === true);
    }

    // Persistencia local basada en el ejemplo del Bloque 2.
    function guardar() {
        try {
            localStorage.setItem(clave, JSON.stringify(tareas));
            return true;
        } catch (error) {
            mensaje("No se pudieron guardar los cambios en el navegador. Exporta una copia JSON.", true);
            return false;
        }
    }

    function datosValidos(datos) {
        if (!Array.isArray(datos) || datos.length > 5000) { return false; }
        var valido = true;
        $.each(datos, function(i, t) {
            if (!t || typeof t.texto !== "string" || !t.texto.trim() || t.texto.length > 120 ||
                categorias.indexOf(t.categoria) === -1 || prioridades.indexOf(t.prioridad) === -1 ||
                typeof t.completada !== "boolean" || typeof t.fecha !== "string" ||
                (t.fecha !== "" && (!/^\d{4}-\d{2}-\d{2}$/.test(t.fecha) || !fechaValida(t.fecha)))) {
                valido = false;
            }
        });
        return valido;
    }

    function fechaValida(valor) {
        var fecha = new Date(valor + "T00:00:00Z");
        return !isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
    }

    function cargar() {
        try {
            var datos = JSON.parse(localStorage.getItem(clave)) || [];
            if (datosValidos(datos)) { tareas = datos; }
            else { mensaje("Los datos guardados no tienen el formato esperado.", true); }
        } catch (error) {
            mensaje("No se pudieron leer las tareas guardadas.", true);
        }
    }

    function actualizarResumen() {
        var hechas = 0;
        $.each(tareas, function(i, t) { if (t.completada) { hechas += 1; } });
        var porcentaje = tareas.length > 0 ? Math.round(hechas * 100 / tareas.length) : 0;
        $("#total").text(tareas.length);
        $("#pendientes").text(tareas.length - hechas);
        $("#completadas").text(hechas);
        $("#porcentaje").text(porcentaje + " %");
        $("#progreso").val(porcentaje).text(porcentaje + " %");
        $("#removeAll, #exportarCsv, #exportarJson").prop("disabled", tareas.length === 0);
    }

    function mostrarTarea(tarea, indice) {
        // Se conserva la creación de li y append del proyecto original.
        var li = $("<li>").addClass("tarea " + tarea.prioridad.toLowerCase())
            .toggleClass("hecha", tarea.completada).attr("data-indice", indice);
        var check = $("<input>").attr({type: "checkbox", "aria-label": "Marcar como completada: " + tarea.texto})
            .addClass("marcar").prop("checked", tarea.completada);
        var texto = $("<div>").addClass("tarea-texto");
        texto.append($("<span>").addClass("nombre-tarea").text(tarea.texto));
        var detalle = tarea.categoria + " · Prioridad " + tarea.prioridad;
        if (tarea.fecha !== "") { detalle += " · Vence: " + tarea.fecha.split("-").reverse().join("/"); }
        texto.append($("<span>").addClass("detalle-tarea").text(detalle));
        li.append($("<div>").addClass("tarea-contenido").append(check, texto));
        var acciones = $("<div>").addClass("acciones-tarea");
        acciones.append($("<button>").attr("type", "button").addClass("secundario editar").text("Editar"));
        acciones.append($("<button>").attr("type", "button").addClass("peligro eliminar").text("Eliminar"));
        li.append(acciones);
        $("#mylist").append(li);
    }

    function renderizar() {
        var busqueda = $("#buscar").val().trim().toLowerCase();
        var estado = $("#estado").val();
        var prioridad = $("#filtroPrioridad").val();
        var visibles = 0;
        $("#mylist").empty();
        $.each(tareas, function(i, t) {
            var coincideTexto = (t.texto + " " + t.categoria).toLowerCase().indexOf(busqueda) !== -1;
            var coincideEstado = estado === "todas" || (estado === "pendientes" && !t.completada) ||
                (estado === "completadas" && t.completada);
            if (coincideTexto && coincideEstado && (prioridad === "todas" || prioridad === t.prioridad)) {
                mostrarTarea(t, i);
                visibles += 1;
            }
        });
        $("#vacio").prop("hidden", visibles !== 0).text(tareas.length === 0 ? "Todavía no hay tareas." : "No hay tareas que coincidan con los filtros.");
        actualizarResumen();
    }

    function limpiarFormulario() {
        $("#formulario")[0].reset();
        editando = -1;
        $("#titulo-formulario").text("Nueva tarea");
        $("#add").text("Agregar tarea");
        $("#cancelar").prop("hidden", true);
    }

    // Se conserva la acción de agregar, ahora mediante un formulario validado.
    $("#formulario").on("submit", function(event) {
        event.preventDefault();
        var texto = $("#new-item").val().trim();
        var fecha = $("#fecha").val();
        if (texto === "" || texto.length > 120) {
            mensaje("Escribe una tarea de entre 1 y 120 caracteres.", true);
            $("#new-item").focus();
            return;
        }
        if (fecha !== "" && !fechaValida(fecha)) { mensaje("Ingresa una fecha válida.", true); return; }
        var tarea = { texto: texto, categoria: $("#categoria").val(), prioridad: $("#prioridad").val(), fecha: fecha, completada: false };
        var aviso = "Tarea agregada correctamente.";
        if (editando === -1) {
            if (tareas.length >= 5000) { mensaje("Se alcanzó el límite de 5000 tareas.", true); return; }
            tareas.push(tarea);
        } else {
            tarea.completada = tareas[editando].completada;
            tareas[editando] = tarea;
            aviso = "Tarea actualizada correctamente.";
        }
        limpiarFormulario();
        if (guardar()) { mensaje(aviso); }
        renderizar();
        $("#new-item").focus();
    });

    // Delegación: los botones dinámicos reciben un solo manejador por acción.
    $("#mylist").on("change", ".marcar", function() {
        var i = Number($(this).closest("li").attr("data-indice"));
        tareas[i].completada = $(this).prop("checked");
        if (guardar()) { mensaje("Estado actualizado."); }
        renderizar();
    });
    $("#mylist").on("click", ".editar", function() {
        editando = Number($(this).closest("li").attr("data-indice"));
        var t = tareas[editando];
        $("#new-item").val(t.texto).focus();
        $("#categoria").val(t.categoria);
        $("#prioridad").val(t.prioridad);
        $("#fecha").val(t.fecha);
        $("#titulo-formulario").text("Editar tarea");
        $("#add").text("Guardar cambios");
        $("#cancelar").prop("hidden", false);
        mensaje("Modifica los datos y guarda los cambios.");
    });
    $("#cancelar").on("click", function() { limpiarFormulario(); mensaje("Edición cancelada."); });
    $("#mylist").on("click", ".eliminar", function() {
        var i = Number($(this).closest("li").attr("data-indice"));
        if (confirm("¿Deseas eliminar esta tarea?")) {
            tareas.splice(i, 1);
            limpiarFormulario();
            if (guardar()) { mensaje("Tarea eliminada."); }
            renderizar();
        }
    });
    $("#removeAll").on("click", function() {
        if (confirm("¿Deseas eliminar todas las tareas? Esta acción no se puede deshacer.")) {
            tareas = [];
            limpiarFormulario();
            if (guardar()) { mensaje("Lista eliminada."); }
            renderizar();
        }
    });
    $("#buscar").on("input", renderizar);
    $("#estado, #filtroPrioridad").on("change", renderizar);

    // Tema visual: se alterna una clase CSS, como recomienda el Bloque 2.
    function aplicarTema(oscuro) {
        $("body").toggleClass("oscuro", oscuro);
        $("#tema").text(oscuro ? "Modo claro" : "Modo oscuro").attr("aria-pressed", String(oscuro));
    }
    $("#tema").on("click", function() {
        var oscuro = !$("body").hasClass("oscuro");
        aplicarTema(oscuro);
        try { localStorage.setItem("taskflow-paz-tema", oscuro ? "oscuro" : "claro"); }
        catch (error) { mensaje("No se pudo guardar el tema.", true); }
    });

    // Exportar con Blob: genera un archivo local sin enviar datos a un servidor.
    function descargar(contenido, tipo, nombre) {
        var blob = new Blob([contenido], {type: tipo});
        var url = URL.createObjectURL(blob);
        var enlace = $("<a>").attr({href: url, download: nombre}).appendTo("body");
        enlace[0].click();
        enlace.remove();
        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
    }
    function campoCsv(valor) {
        var texto = String(valor);
        // Evita interpretar texto del usuario como fórmula al abrir la hoja de cálculo.
        if (/^[\s]*[=+\-@]/.test(texto) || /^[\t\r\n]/.test(texto)) { texto = "'" + texto; }
        return '"' + texto.replace(/"/g, '""') + '"';
    }
    $("#exportarCsv").on("click", function() {
        var csv = "\uFEFFTarea;Categoría;Prioridad;Fecha límite;Estado\r\n";
        $.each(tareas, function(i, t) {
            csv += [campoCsv(t.texto), campoCsv(t.categoria), campoCsv(t.prioridad), campoCsv(t.fecha), campoCsv(t.completada ? "Completada" : "Pendiente")].join(";") + "\r\n";
        });
        descargar(csv, "text/csv;charset=utf-8", "taskflow-tareas.csv");
        mensaje("Exportación CSV preparada.");
    });
    $("#exportarJson").on("click", function() {
        descargar(JSON.stringify(tareas, null, 2), "application/json", "taskflow-respaldo.json");
        mensaje("Copia de seguridad preparada.");
    });
    $("#importar").on("click", function() { $("#archivo")[0].click(); });
    $("#archivo").on("change", function() {
        var archivo = this.files[0];
        $(this).val("");
        if (!archivo) { return; }
        if (archivo.size > 5000000) { mensaje("El archivo supera los 5 MB permitidos.", true); return; }
        var lector = new FileReader();
        lector.onload = function() {
            try {
                var datos = JSON.parse(lector.result);
                if (!datosValidos(datos)) { mensaje("La copia no tiene el formato válido de TaskFlow.", true); return; }
                if (confirm("¿Importar la copia? Se reemplazarán las tareas actuales.")) {
                    tareas = datos;
                    limpiarFormulario();
                    if (guardar()) { mensaje("Copia recuperada correctamente."); }
                    renderizar();
                }
            } catch (error) { mensaje("El archivo no contiene JSON válido.", true); }
        };
        lector.onerror = function() { mensaje("No se pudo leer el archivo.", true); };
        lector.readAsText(archivo);
    });

    cargar();
    try { aplicarTema(localStorage.getItem("taskflow-paz-tema") === "oscuro"); }
    catch (error) { aplicarTema(false); }
    renderizar();
});
