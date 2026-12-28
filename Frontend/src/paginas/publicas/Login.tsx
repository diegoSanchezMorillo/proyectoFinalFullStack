/**
 * Login.tsx
 * Página con el formulario de inicio de sesión.
 */

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import CampoTexto from "../../componentes/CampoTexto";
import { useSesion } from "../../contextos/contexto-sesion";
import { esquemaLogin } from "../../esquemas/auth.esquema";
import {
  erroresDeZod,
  mensajeDeError,
  type ErroresFormulario,
} from "../../utilidades/errores-formulario";
import { useTitulo } from "../../hooks/use-titulo";

function Login() {
  useTitulo("Entrar");
  const { iniciarSesion } = useSesion();
  const navegar = useNavigate();

  const [valores, setValores] = useState({ email: "", contrasena: "" });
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
    const resultado = esquemaLogin.safeParse(valores);
    if (!resultado.success) {
      setErrores(erroresDeZod(resultado.error));
      return;
    }
    setErrores({});

    // 2. Se pide a la API iniciar sesión y, si va bien, se vuelve al inicio.
    setEnviando(true);
    try {
      await iniciarSesion(resultado.data.email, resultado.data.contrasena);
      navegar("/");
    } catch (error) {
      // 3. Credenciales mal, sin conexión... se enseña el mensaje encima del formulario.
      setErrorGeneral(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <h1 className="h3 mb-4">Iniciar sesión</h1>

        {/* noValidate: valida zod y no el navegador, para que los mensajes sean los nuestros. */}
        <form onSubmit={alEnviar} noValidate>
          {errorGeneral && (
            <div className="alert alert-danger" role="alert">
              {errorGeneral}
            </div>
          )}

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
            autoComplete="current-password"
            valor={valores.contrasena}
            alCambiar={alCambiar}
            error={errores.contrasena}
          />

          <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="mt-3 text-center">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
