
import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://hypxybgvxvpwfqflijty.supabase.co";
const SUPABASE_KEY = "sb_publishable_x6A2XiGzM9F2Qlk9xwBUvA_UK3HoJJz";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const formulario = document.getElementById("correoForm");
const campoCorreo = document.getElementById("correo");
const mensaje = document.getElementById("mensaje");
const lista = document.getElementById("listaCorreos");
const botonActualizar = document.getElementById("actualizar");

let idSeleccionado = null;

// Verificar que el usuario haya iniciado sesión
const { data: sesionData } = await supabase.auth.getSession();

if (!sesionData.session) {
    window.location.href = "index.html";
}

// INSERTAR
formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const correo = campoCorreo.value.trim();

    const { error } = await supabase
        .from("correos")
        .insert([{ correo }]);

    if (error) {
        mensaje.textContent = "Error: " + error.message;
    } else {
        mensaje.textContent = "Correo insertado correctamente.";
        formulario.reset();
        consultarCorreos();
    }
});

// CONSULTAR
async function consultarCorreos() {
    lista.innerHTML = "";

    const { data, error } = await supabase
        .from("correos")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        mensaje.textContent = "Error: " + error.message;
        return;
    }

    data.forEach((registro) => {
        const elemento = document.createElement("li");
        const texto = document.createElement("span");
        texto.textContent = registro.correo + " ";

        const editar = document.createElement("button");
        editar.textContent = "Editar";
        editar.type = "button";

        editar.addEventListener("click", () => {
            idSeleccionado = registro.id;
            campoCorreo.value = registro.correo;
            mensaje.textContent = "Editando el correo seleccionado.";
        });

        const borrar = document.createElement("button");
        borrar.textContent = "Borrar";
        borrar.type = "button";

        borrar.addEventListener("click", async () => {
            if (!confirm("¿Deseas borrar este correo?")) return;

            const { error } = await supabase
                .from("correos")
                .delete()
                .eq("id", registro.id);

            if (error) {
                mensaje.textContent = "Error: " + error.message;
            } else {
                mensaje.textContent = "Correo eliminado.";
                consultarCorreos();
            }
        });

        elemento.append(texto, editar, borrar);
        lista.appendChild(elemento);
    });
}

// ACTUALIZAR
botonActualizar.addEventListener("click", async () => {
    if (idSeleccionado === null) {
        mensaje.textContent = "Primero selecciona un correo con Editar.";
        return;
    }

    const correo = campoCorreo.value.trim();

    if (!correo) {
        mensaje.textContent = "Escribe un correo válido.";
        return;
    }

    const { error } = await supabase
        .from("correos")
        .update({ correo })
        .eq("id", idSeleccionado);

    if (error) {
        mensaje.textContent = "Error: " + error.message;
    } else {
        mensaje.textContent = "Correo actualizado correctamente.";
        idSeleccionado = null;
        formulario.reset();
        consultarCorreos();
    }
});

// BOTÓN CONSULTAR
document.getElementById("consultar")
    .addEventListener("click", consultarCorreos);

// CANCELAR EDICIÓN
document.getElementById("cancelar").addEventListener("click", () => {
    idSeleccionado = null;
    formulario.reset();
    mensaje.textContent = "Edición cancelada.";
});

// CERRAR SESIÓN
document.getElementById("cerrarSesion")
    .addEventListener("click", async () => {
        await supabase.auth.signOut();
        window.location.href = "index.html";
    });

// Mostrar los registros al entrar
consultarCorreos();
