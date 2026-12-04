"use client";

import { useState } from "react";
import { buildCalUrl } from "@/lib/cal-link";
import { getSid, trackQuizFin, trackQuizPaso } from "@/lib/track";

/* ═══ Filtro antes del calendario (oferta B, dic 2026) ════════════════════════════════════
   Decidido por Ignacio el 04/12: califica quien tiene 3 personas o más en el equipo Y factura
   USD 20.000 o más por mes. El tipo de negocio se pregunta para medir, no corta.
   Quien no califica NO ve el calendario: ve un recurso gratis y deja el mail en el hub.

   Medición: usa el canal "quiz" que el dashboard ya guarda en lp_sesiones (quiz_respuestas,
   quiz_score, quiz_completado). quiz_score = 1 califica, 0 no califica. Respuestas = los
   valores cortos de abajo (máx. 30 caracteres cada uno, lo corta el dashboard).

   Datos al calendario: viajan como parámetros con el slug de cada campo de cal.com
   (tipo_negocio, equipo, facturacion). Para que se carguen solos, el formulario de cal.com
   tiene que tener esos campos con estas mismas opciones (⏳ cambio en cal.com, con OK). */

type Opcion = { valor: string; texto: string };
type Pregunta = { campo: string; titulo: string; opciones: Opcion[] };

const PREGUNTAS: Pregunta[] = [
  {
    campo: "tipo_negocio",
    titulo: "¿Qué tipo de negocio tenés?",
    opciones: [
      { valor: "tienda", texto: "Tienda online" },
      { valor: "infoproducto", texto: "Cursos o infoproductos" },
      { valor: "servicios", texto: "Servicios digitales" },
      { valor: "otro", texto: "Otro tipo de negocio" },
    ],
  },
  {
    campo: "equipo",
    titulo: "¿Cuántas personas trabajan con vos?",
    opciones: [
      { valor: "1-2", texto: "1 o 2" },
      { valor: "3-5", texto: "De 3 a 5" },
      { valor: "6-15", texto: "De 6 a 15" },
      { valor: "15+", texto: "Más de 15" },
    ],
  },
  {
    campo: "facturacion",
    titulo: "¿Cuánto factura tu negocio por mes?",
    opciones: [
      { valor: "<10k", texto: "Menos de USD 10.000" },
      { valor: "10-20k", texto: "Entre USD 10.000 y 20.000" },
      { valor: "20-50k", texto: "Entre USD 20.000 y 50.000" },
      { valor: "50k+", texto: "Más de USD 50.000" },
    ],
  },
];

const RECURSOS = "https://recursos.iabyia.com.ar";

function califica(r: string[]): boolean {
  return r[1] !== "1-2" && (r[2] === "20-50k" || r[2] === "50k+");
}

function urlCalendario(r: string[]): string {
  const w = window as unknown as { __lpCalUrl?: string };
  const base = w.__lpCalUrl || buildCalUrl({ sid: getSid() });
  const u = new URL(base);
  PREGUNTAS.forEach((p, i) => {
    const op = p.opciones.find((o) => o.valor === r[i]);
    if (op) u.searchParams.set(p.campo, op.texto);
  });
  return u.toString();
}

export default function Filtro() {
  const [paso, setPaso] = useState(0);
  const [resp, setResp] = useState<string[]>([]);
  const terminado = paso >= PREGUNTAS.length;
  const ok = terminado && califica(resp);

  function elegir(valor: string, texto: string) {
    const r = [...resp.slice(0, paso), valor];
    setResp(r);
    trackQuizPaso(paso, texto, valor, 0);
    if (paso === PREGUNTAS.length - 1) trackQuizFin(califica(r) ? 1 : 0, r);
    setPaso(paso + 1);
  }

  function reiniciar() {
    setResp([]);
    setPaso(0);
  }

  const p = PREGUNTAS[paso];

  return (
    <div className="filtro" id="filtro" aria-live="polite">
      {!terminado && (
        <div className="filtro-paso" key={paso} role="group" aria-labelledby="filtro-pregunta">
          <div className="filtro-cab">
            <span>¿Es para tu negocio?</span>
            <span className="filtro-progreso">{paso + 1} de {PREGUNTAS.length}</span>
          </div>
          <div className="filtro-barra" aria-hidden="true">
            {PREGUNTAS.map((_, i) => <i key={i} className={i <= paso ? "lleno" : ""} />)}
          </div>
          <p className="filtro-pregunta" id="filtro-pregunta">{p.titulo}</p>
          <div className="filtro-opciones">
            {p.opciones.map((o) => (
              <button key={o.valor} type="button" className="filtro-op" onClick={() => elegir(o.valor, o.texto)}>
                {o.texto}
              </button>
            ))}
          </div>
          {paso > 0 && (
            <button type="button" className="filtro-volver" onClick={() => setPaso(paso - 1)}>
              Volver a la pregunta anterior
            </button>
          )}
        </div>
      )}

      {ok && (
        <div className="filtro-fin">
          <p className="filtro-titulo">Tu negocio encaja. Elegí día y hora.</p>
          <p className="filtro-texto">
            Es una llamada de 15 minutos conmigo. Conectate desde la compu y tené a mano cuánto factura tu
            negocio por mes y qué tareas le comen más horas a tu equipo.
          </p>
          <a href={urlCalendario(resp)} target="_blank" rel="noopener noreferrer" className="boton" data-cta="quiz">
            Elegir día y hora
          </a>
          <button type="button" className="filtro-volver" onClick={reiniciar}>Cambiar mis respuestas</button>
        </div>
      )}

      {terminado && !ok && (
        <div className="filtro-fin">
          <p className="filtro-titulo">Todavía no es para tu negocio.</p>
          <p className="filtro-texto">
            Trabajo con equipos de 3 personas o más que facturan desde USD 20.000 por mes. Mientras tanto,
            tengo guías y plantillas gratis para empezar a usar IA en tu negocio: dejás tu mail y las usás hoy.
          </p>
          <a href={RECURSOS} target="_blank" rel="noopener noreferrer" className="boton boton-borde">
            Ver los recursos gratis
          </a>
          <button type="button" className="filtro-volver" onClick={reiniciar}>Cambiar mis respuestas</button>
        </div>
      )}
    </div>
  );
}
