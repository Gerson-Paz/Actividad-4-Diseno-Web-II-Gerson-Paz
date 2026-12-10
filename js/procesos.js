// Adaptación del proyecto simple-todolist de Ahmed Nouira (MIT).
$(function() {
    var tasks = 0;
    $("#removeAll").hide();

    // Agregar una tarea.
    $("#add").on("click", function(event) {
        event.preventDefault();
        var val = $("#new-item").val().trim();
        if (val !== "") {
            tasks += 1;
            var elem = $("<li>").addClass("list-group-item").text(val);
            var boton = $("<button>").addClass("btn btn-danger eliminar").text("Eliminar");
            elem.append($("<div>").addClass("text-right").append(boton));
            $("#mylist").append(elem);
            $("#new-item").val("");
            if (tasks > 2) { $("#removeAll").show(); }
        }
    });

    // Un solo evento delegado evita registrar manejadores repetidos.
    $("#mylist").on("click", ".eliminar", function() {
        $(this).closest("li").remove();
        tasks -= 1;
        if (tasks <= 2) { $("#removeAll").hide(); }
    });

    $("#removeAll").on("click", function() {
        $("#mylist li").not(".disabled").remove();
        tasks = 0;
        $(this).hide();
    });
});
