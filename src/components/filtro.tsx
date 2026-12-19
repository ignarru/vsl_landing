"use client";

import { useEffect, useRef, useState } from "react";
import { buildCalUrl } from "@/lib/cal-link";
import { getSid, trackQuizFin, trackQuizPaso } from "@/lib/track";

/* ═══ Filtro antes del calendario (oferta B, dic 2026) ════════════════════════════════════
   Regla vigente (Ignacio, 19/12): califica quien factura USD 10.000 o más por mes, tenga el
   equipo que tenga. La facturación es lo único que corta; el equipo y el tipo de negocio se
   preguntan para medir y para que lleguen a la llamada, no cortan.
   (Antes, 04/12: 3 personas o más Y USD 20.000 o más. Dejaba afuera, por ejemplo, a quien
   factura más de USD 50.000 con 1 o 2 personas.)
   Quien no califica NO ve el calendario: ve un recurso gratis y deja el mail en el hub.

   El estado vive en la página (useFiltro) porque el filtro aparece dos veces: en el hero y en
   el cierre, para que quien llega al final no tenga que volver 5.000 px arriba.

   Medición: usa el canal "quiz" que el dashboard ya guarda en lp_sesiones (quiz_respuestas,
   quiz_score, quiz_completado). quiz_score = 1 califica, 0 no califica. Se mide SOLO EL PRIMER
   intento: si la persona cambia las respuestas hasta calificar, el dashboard no lo cuenta como
   calificado (la crítica del 04/12 vio que si no, el % de calificados quedaba inflado).

   Datos al calendario: viajan como parámetros con el slug de cada campo de cal.com
   (tipo_negocio, equipo, facturacion). Para que se carguen solos, el formulario de cal.com
   tiene que tener esos campos con estas mismas opciones (⏳ cambio en cal.com, con OK). */

type Opcion = { valor: string; texto: string };
type Pregunta = { campo: string; titulo: string; opciones: Opcion[] };

export const PREGUNTAS: Pregunta[] = [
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
      { valor: "10-20k", texto: "De USD 10.000 a 19.999" },
      { valor: "20-50k", texto: "De USD 20.000 a 50.000" },
      { valor: "50k+", texto: "Más de USD 50.000" },
    ],
  },
];

const RECURSOS = "https://recursos.iabyia.com.ar";
const KEY = "iabyia_filtro";

export function califica(r: string[]): boolean {
  return r.length === 3 && r[2] !== "<10k";
}

export function urlCalendario(r: string[]): string {
  if (typeof window === "undefined") return "#filtro";
  const w = window as unknown as { __lpCalUrl?: string };
  const base = w.__lpCalUrl || buildCalUrl({ sid: getSid() });
  const u = new URL(base);
  PREGUNTAS.forEach((p, i) => {
    const op = p.opciones.find((o) => o.valor === r[i]);
    if (op) u.searchParams.set(p.campo, op.texto);
  });
  return u.toString();
}

export type EstadoFiltro = {
  resp: string[];
  paso: number;
  terminado: boolean;
  ok: boolean;
  elegir: (valor: string, texto: string) => void;
  volver: () => void;
  reiniciar: () => void;
};

/** Estado compartido por las dos copias del filtro. Las respuestas se guardan en la pestaña
 *  (sessionStorage) para que no se pierdan al recargar o al volver de cal.com. */
export function useFiltro(): EstadoFiltro {
  const [resp, setResp] = useState<string[]>([]);
  const medido = useRef(false);

  useEffect(() => {
    try {
      const g = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (g && Array.isArray(g.resp)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restaura lo guardado al montar
        setResp(g.resp.slice(0, 3));
        medido.current = g.medido === true;
      }
    } catch { /* storage bloqueado: arranca de cero */ }
  }, []);

  function guardar(r: string[]) {
    setResp(r);
    try { sessionStorage.setItem(KEY, JSON.stringify({ resp: r, medido: medido.current })); } catch { /* noop */ }
  }

  const paso = resp.length;
  const terminado = paso >= PREGUNTAS.length;

  return {
    resp,
    paso,
    terminado,
    ok: terminado && califica(resp),
    elegir(valor, texto) {
      const r = [...resp, valor];
      if (!medido.current) {
        trackQuizPaso(resp.length, texto, valor, 0);
        if (r.length === PREGUNTAS.length) {
          trackQuizFin(califica(r) ? 1 : 0, r);
          medido.current = true;
        }
      }
      guardar(r);
    },
    volver() { guardar(resp.slice(0, -1)); },
    reiniciar() { guardar([]); },
  };
}

export default function Filtro({ f, id }: { f: EstadoFiltro; id: string }) {
  const pregunta = useRef<HTMLParagraphElement>(null);
  const fin = useRef<HTMLParagraphElement>(null);
  // Solo la copia que la persona está usando mueve el foco (si no, la otra robaría el scroll).
  const usada = useRef(false);

  useEffect(() => {
    if (!usada.current) return;
    (f.terminado ? fin.current : pregunta.current)?.focus({ preventScroll: true });
  }, [f.paso, f.terminado]);

  const p = PREGUNTAS[Math.min(f.paso, PREGUNTAS.length - 1)];
  const tocar = (accion: () => void) => () => { usada.current = true; accion(); };

  return (
    <div className="filtro" id={id}>
      {!f.terminado && (
        <div className="filtro-paso" key={f.paso} role="group" aria-labelledby={`${id}-pregunta`}>
          <div className="filtro-cab">
            <span>¿Es para tu negocio?</span>
            <span className="filtro-progreso">{f.paso + 1} de {PREGUNTAS.length}</span>
          </div>
          <div className="filtro-barra" aria-hidden="true">
            {PREGUNTAS.map((_, i) => <i key={i} className={i <= f.paso ? "lleno" : ""} />)}
          </div>
          <p className="filtro-pregunta" id={`${id}-pregunta`} ref={pregunta} tabIndex={-1} aria-live="polite">
            {p.titulo}
          </p>
          <div className="filtro-opciones">
            {p.opciones.map((o) => (
              <button key={o.valor} type="button" className="filtro-op" onClick={tocar(() => f.elegir(o.valor, o.texto))}>
                {o.texto}
              </button>
            ))}
          </div>
          {f.paso > 0 && (
            <button type="button" className="filtro-volver" onClick={tocar(f.volver)}>
              Volver a la pregunta anterior
            </button>
          )}
        </div>
      )}

      {f.ok && (
        <div className="filtro-fin">
          <p className="filtro-titulo" ref={fin} tabIndex={-1} aria-live="polite">Tu negocio encaja. Elegí día y hora.</p>
          <p className="filtro-texto">
            Es una llamada de 15 minutos conmigo. Para que lo sepas antes: el programa cuesta desde USD 1.200
            al mes, con un contrato de 3 meses como mínimo. Conectate desde la compu y tené a mano qué tareas
            le comen más horas a tu equipo.
          </p>
          <a href={urlCalendario(f.resp)} target="_blank" rel="noopener noreferrer" className="boton" data-cta="quiz">
            Elegir día y hora
          </a>
          <button type="button" className="filtro-volver" onClick={tocar(f.reiniciar)}>Cambiar mis respuestas</button>
        </div>
      )}

      {f.terminado && !f.ok && (
        <div className="filtro-fin">
          <p className="filtro-titulo" ref={fin} tabIndex={-1} aria-live="polite">Todavía no es para tu negocio.</p>
          <p className="filtro-texto">
            Por ahora trabajo con negocios que ya facturan más. Mientras tanto, tengo guías y plantillas gratis para
            empezar a usar IA en tu negocio: dejás tu mail y las usás hoy.
          </p>
          <a href={RECURSOS} target="_blank" rel="noopener noreferrer" className="boton boton-borde">
            Ver los recursos gratis
          </a>
          <button type="button" className="filtro-volver chico" onClick={tocar(f.reiniciar)}>Me equivoqué en una respuesta</button>
        </div>
      )}
    </div>
  );
}
