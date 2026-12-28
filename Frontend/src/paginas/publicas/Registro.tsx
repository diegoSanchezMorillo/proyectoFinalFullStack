/**
 * Registro.tsx
 * Página con el formulario para crear una cuenta. Al terminar, inicia sesión sola.
 */

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import CampoTexto from "../../componentes/CampoTexto";
import { useSesion } from "../../contextos/contexto-sesion";
import { esquemaRegistro } from "../../esquemas/auth.esquema";
import { registrar } from "../../servicios/auth.servicio";
import { ErrorApi } from "../../utilidades/error-api";
import {
  erroresDeApi,
  erroresDeZod,
  mensajeDeError,
  type ErroresFormulario,
} from "../../utilidades/errores-formulario";
import { useTitulo } from "../../hooks/use-titulo";

function Registro() {
  useTitulo("Registrarse");
  const { iniciarSesion } = useSesion();
  const navegar = useNavigate();

  const [valores, setValores] = useState({ nombre: "", email: "", contrasena: "" });
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);

  function alCambiar(evento: ChangeEvent<HTMLInputElement>) {
    setValores({ ...valores, [evento.target.name]: evento.target.value });
  }

  async function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErrorGeneral("");

    // 1. Se validan los datos en el navegador antes de molestar a la API.
    const resultado = esquemaRegistro.safeParse(valores);
    if (!resultado.success) {
      setErrores(erroresDeZod(resultado.error));
      return;
    }
    setErrores({});

    setEnviando(true);
    try {
      // 2. Se crea la cuenta.
      await registrar(resultado.data);

      // 3. La API no devuelve token al registrar: se inicia sesión con los mismos datos.
      await iniciarSesion(resultado.data.email, resultado.data.contrasena);
      navegar("/");
    } catch (error) {
      // 4. Si el email ya existe, el error va junto a ese campo; si la API rechaza algún
      //    otro campo (422), también; cualquier otro fallo, encima del formulario.
      if (error instanceof ErrorApi && error.codigo === "EMAIL_YA_REGISTRADO") {
        setErrores({ email: error.message });
      } else if (error instanceof ErrorApi && error.detalles) {
        setErrores(erroresDeApi(error.detalles));
      } else {
        setErrorGeneral(mensajeDeError(error));
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <h1 className="h3 mb-4">Crear cuenta</h1>

        <form onSubmit={alEnviar} noValidate>
          {errorGeneral && (
            <div className="alert alert-danger" role="alert">
              {errorGeneral}
            </div>
          )}

          <CampoTexto
            nombre="nombre"
            etiqueta="Nombre"
            autoComplete="name"
            valor={valores.nombre}
            alCambiar={alCambiar}
            error={errores.nombre}
          />
          <CampoTexto
            nombre="email"
            etiqueta="Email"
            tipo="email"
            autoComplete="email"
            valor={valores.email}
            alCambiar={alCambiar}
            error={errores.email}
          />
          <CampoTexto
            nombre="contrasena"
            etiqueta="Contraseña"
            tipo="password"
            autoComplete="new-password"
            valor={valores.contrasena}
            alCambiar={alCambiar}
            error={errores.contrasena}
          />
          <p className="form-text">
            De 8 a 72 caracteres, con al menos un carácter especial (por ejemplo ! o ?).
          </p>

          <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
            {enviando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-3 text-center">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}

export default Registro;
