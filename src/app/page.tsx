"use client";

import { useEffect, useRef, useState } from "react";
import Filtro, { urlCalendario, useFiltro } from "@/components/filtro";

/* ═══ LANDING v5 — consultoría mensual, oferta B (dic 2026) ════════════════════════════════
   Oferta y decisiones: memoria project_diagnostico_negocio_2026_12_04 y la nota de la bóveda
   «09 - Estrategia/Reestructuración — De agencia a consultoría y formación — 2026-10.md»
   (bloque «Actualización 04/12»).
     · Cliente: negocio online, 3 personas o más en el equipo, USD 20.000 o más por mes.
     · Servicio: el equipo adopta Claude Code y las herramientas nuevas de IA (configurar,
       capacitar, armar sus atajos, medir antes y después). NO se vende un agente de IA.
     · Precio visible: desde USD 1.200 por mes. Mes a mes, pagado antes de empezar, mínimo 3.
     · Llamada de 15 minutos. El filtro (components/filtro.tsx) va ANTES del calendario.
   Estética: la de la v4 (globals.css). El elemento que manda es el filtro, en el hero.

   Tracking (NO romper): lib/track.ts mide por selector. data-cta solo acepta nav, hero,
   calculadora, como, quiz. Los botones de la página llevan al filtro (#filtro); el único
   link a cal.com es el del filtro, con data-cta="quiz". */

const DOLORES = [
  { cita: "La cuestión no es meter más plata en publicidad, porque ya lo hicimos. No damos abasto.", quien: "E-commerce, Uruguay" },
  { cita: "Por más que le ponga más plata a Meta, del otro lado no puede llevar a cabo.", quien: "E-commerce, Argentina" },
];

const QUE_HAGO = [
  {
    titulo: "Configuro las herramientas",
    texto: "Dejo Claude Code y las herramientas que convengan andando con lo que ya usa tu negocio: tus planillas, tu tienda, tus documentos.",
  },
  {
    titulo: "Capacito a tu equipo",
    texto: "En encuentros semanales, con sus tareas de todos los días. No es un curso: cada uno sale usándolo en su trabajo.",
  },
  {
    titulo: "Armo los atajos de tu negocio",
    texto: "Instrucciones listas para lo que tu equipo repite todas las semanas, para que lo resuelvan en minutos y siempre igual.",
  },
];

const PASOS = [
  { n: "1", titulo: "Llamada de 15 minutos", texto: "Me contás cómo trabaja tu equipo. Si puedo ayudarte, te digo cómo y cuánto cuesta. Si no, te digo qué haría yo en tu lugar.", nota: "Gratis" },
  { n: "2", titulo: "Hoja de alcance", texto: "Antes de arrancar firmamos el objetivo de cada mes y cómo se mide, qué incluye y qué no, y qué pone tu equipo.", nota: "Por escrito" },
  { n: "3", titulo: "Encuentros semanales", texto: "Día y hora fijos. Construimos con tu equipo en vivo y te mando un resumen el mismo día.", nota: "1 o 2 por semana" },
  { n: "4", titulo: "Informe mensual", texto: "Horas y tareas contra cómo estaban al empezar, y el objetivo del mes siguiente.", nota: "Todos los meses" },
];

const SI = [
  "Tenés un negocio online: tienda, cursos o servicios digitales",
  "Trabajan con vos 3 personas o más, y la mayor parte del trabajo es en la compu",
  "El negocio factura USD 20.000 o más por mes",
  "Querés que tu equipo aprenda a usarlo, no depender de alguien para siempre",
];

const NO = [
  "Trabajás solo o con una persona",
  "Buscás un bot que atienda tu WhatsApp sin que tu equipo cambie nada",
  "Sos una agencia o un desarrollador buscando cómo hacerlo",
  "Tu equipo no puede reservar unas horas por semana para aprender",
];

const FAQS = [
  { q: "¿Cuánto cuesta?", a: "Desde USD 1.200 por mes con un encuentro por semana, y USD 2.000 con dos. Es el precio de lanzamiento para las 3 primeras empresas, y les queda fijo mientras sigan. Se paga cada mes antes de empezarlo." },
  { q: "¿Por qué un mínimo de 3 meses?", a: "Porque el primer mes se configura y se mide, y el cambio en el equipo se ve en el segundo y el tercero. Cada mes tiene su objetivo escrito, así sabés qué estás pagando." },
  { q: "¿Y si el primer mes no funciona?", a: "Si al día 30 no se cumplió el objetivo del primer mes por algo que dependía de mí, te podés ir sin pagar los meses que siguen." },
  { q: "¿Cuánto tiempo le lleva a mi equipo?", a: "El encuentro semanal y una o dos horas por persona para aplicarlo en su trabajo. Además, alguien del equipo que haga de referente, con 3 a 5 horas por semana reservadas." },
  { q: "Nadie en mi equipo sabe programar.", a: "No hace falta. Claude Code se usa escribiendo en castellano lo que necesitás. Les enseño a pedirle bien las cosas y a revisar lo que hace." },
  { q: "¿Qué herramientas se pagan aparte?", a: "Las cuentas de Claude o de la herramienta que elijamos, para cada persona que participa. Las paga tu negocio y quedan a tu nombre. En la llamada te digo cuánto sería en tu caso." },
  { q: "¿Voy a depender de vos?", a: "No. Todo lo que armamos queda en tus cuentas y en tus carpetas, y la idea es que tu equipo siga solo cuando terminemos." },
];

export default function Home() {
  const [abierta, setAbierta] = useState<number | null>(null);
  const filtro = useFiltro();

  // Botón fijo del celu: aparece recién cuando el botón del hero sale de pantalla, y se esconde
  // mientras hay un filtro o el botón de precio en pantalla (si no, son dos botones cian juntos).
  const ctaHero = useRef<HTMLAnchorElement>(null);
  const [heroPasado, setHeroPasado] = useState(false);
  const [algoEnPantalla, setAlgoEnPantalla] = useState(false);
  useEffect(() => {
    if (!ctaHero.current) return;
    const io = new IntersectionObserver((e) => setHeroPasado(!e[0].isIntersecting && e[0].boundingClientRect.top < 0));
    io.observe(ctaHero.current);
    const vistos = new Set<Element>();
    const io2 = new IntersectionObserver((es) => {
      for (const e of es) { if (e.isIntersecting) vistos.add(e.target); else vistos.delete(e.target); }
      setAlgoEnPantalla(vistos.size > 0);
    });
    document.querySelectorAll(".filtro, .precio .boton").forEach((el) => io2.observe(el));
    return () => { io.disconnect(); io2.disconnect(); };
  }, []);
  const noCalifica = filtro.terminado && !filtro.ok;
  const fijoVisible = heroPasado && !algoEnPantalla && !noCalifica;

  return (
    <>
      <nav className="nav">
        <div className="contenedor nav-in">
          <a href="#" className="marca">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/logo-icon-transparent.png" alt="" width={24} height={24} />
            <span>IAbyIA</span>
          </a>
          <div className="nav-links">
            <a href="#como">Cómo trabajo</a>
            <a href="#precio">Precio</a>
            <a href="#faq">Preguntas</a>
          </div>
          <a href="#filtro" className="boton boton-chico" data-cta="nav">
            Ver si es para mi negocio
          </a>
        </div>
      </nav>

      <main>
        {/* HERO: el dolor, para quién es, el precio y el filtro al lado */}
        <section className="hero">
          <div className="luz" aria-hidden="true" />
          <div className="contenedor hero-grid hero-v5">
            <div className="hero-texto">
              <h1>
                Tu equipo no da abasto.{" "}
                <span className="gris bloque">Yo le enseño a trabajar con IA.</span>
              </h1>
              <p className="hero-sub">
                Consultoría mensual para que tu equipo use Claude Code y las herramientas nuevas de IA en
                sus tareas de todos los días, sin saber programar: se usan escribiendo en castellano.
                Configuro, capacito y medimos cuántas horas se liberan.
              </p>
              <ul className="hero-datos">
                <li><strong>Para negocios online</strong> con 3 personas o más que facturan desde USD 20.000 por mes</li>
                <li><strong>Desde USD 1.200 por mes</strong>, mes a mes, con un objetivo escrito para cada uno</li>
              </ul>
              <div className="hero-acciones">
                <a ref={ctaHero} href="#filtro" className="boton" data-cta="hero">
                  Ver si es para mi negocio
                </a>
                <span className="hero-nota-chica">Respondés 3 preguntas y, si encaja, elegís día para una llamada de 15 minutos conmigo.</span>
              </div>
            </div>
            <Filtro f={filtro} id="filtro" />
          </div>
        </section>

        {/* EL PROBLEMA, en palabras de dueños */}
        <section className="seccion" id="dolor">
          <div className="contenedor">
            <h2 className="titulo">Entra más trabajo. El equipo es el mismo.</h2>
            <p className="bajada">
              Contratar más gente cuesta y tarda. Lo que cambió este año es que tu equipo puede hacer en
              minutos tareas que hoy le llevan horas, si sabe cómo. Frases que me dijeron dueños en llamadas:
            </p>
            <div className="citas">
              {DOLORES.map((d) => (
                <figure key={d.cita} className="cita">
                  <blockquote>“{d.cita}”</blockquote>
                  <figcaption>{d.quien}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* QUIÉN SOY: confianza sin casos de esta oferta (Diego Abreu, ujkjFS6Md3Q): experiencia
            previa real + por qué el precio de lanzamiento y la salida. Clientes nombrados con OK de
            Ignacio (04/12), sin decir cuántos. Inducort no va: todavía no está en producción. */}
        <section className="seccion quien-soy">
          <div className="contenedor caso-grid">
            <div>
              <h2 className="titulo">Hablás conmigo, Ignacio.</h2>
              <p className="bajada">
                Los sistemas de IA que armé hoy atienden a los clientes de Todo Préstamos, del lubricentro
                Lit y de la academia de Andrea Scotta. Mi propio negocio lo manejo con Claude Code todos los días.
              </p>
              <p className="bajada">
                La consultoría para equipos es lo nuevo. Por eso las primeras 3 empresas entran con precio de
                lanzamiento y pueden irse al día 30 si el objetivo del primer mes no se cumplió por algo que
                dependía de mí.
              </p>
            </div>
          </div>
        </section>

        {/* QUÉ HAGO */}
        <section className="seccion stats-section">
          <div className="contenedor">
            <h2 className="titulo">Qué hago con tu equipo.</h2>
            <div className="que-hago">
              {QUE_HAGO.map((q) => (
                <div key={q.titulo} className="que">
                  <h3>{q.titulo}</h3>
                  <p>{q.texto}</p>
                </div>
              ))}
            </div>
            <p className="ejemplos">
              Por ejemplo: <span>contestar reclamos con el tono de la marca</span>, <span>cargar y corregir
              productos en la tienda</span>, <span>armar el reporte de ventas de la semana</span>,{" "}
              <span>ordenar pedidos y envíos en una planilla</span>.
            </p>
          </div>
        </section>

        {/* CÓMO TRABAJO */}
        <section className="seccion" id="como">
          <div className="contenedor">
            <h2 className="titulo">Un objetivo por mes, escrito y medido.</h2>
            <ol className="pasos">
              {PASOS.map((p) => (
                <li key={p.n} className="paso">
                  <span className="paso-n">{p.n}</span>
                  <h3>{p.titulo}</h3>
                  <p>{p.texto}</p>
                  <span className="paso-nota">{p.nota}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* PRECIO, a la vista (decidido 04/12, como prueba) */}
        <section className="seccion" id="precio">
          <div className="contenedor precio-grid">
            <div>
              <h2 className="titulo">El precio, antes de la llamada.</h2>
              <p className="bajada">
                Precio de lanzamiento para las 3 primeras empresas. Les queda fijo mientras sigan.
              </p>
            </div>
            <div className="precio">
              <div className="precio-fila">
                <span>Un encuentro por semana</span>
                <strong className="num">USD 1.200 <small>por mes</small></strong>
              </div>
              <div className="precio-fila">
                <span>Dos encuentros por semana</span>
                <strong className="num">USD 2.000 <small>por mes</small></strong>
              </div>
              <ul className="precio-cond">
                <li>Cada mes se paga antes de empezarlo. Mínimo 3 meses.</li>
                <li className="garantia-linea">Si al día 30 no se cumplió el objetivo del primer mes por algo que dependía de mí, te podés ir.</li>
                <li>Las cuentas de las herramientas se pagan aparte y quedan a tu nombre.</li>
              </ul>
              <a href="#filtro-cierre" className="boton" data-cta="como">Ver si es para mi negocio</a>
            </div>
          </div>
        </section>

        {/* PARA QUIÉN */}
        <section className="seccion" id="diagnostico">
          <div className="contenedor">
            <h2 className="titulo">Para quién es, y para quién no.</h2>
            <div className="quien">
              <div>
                <h3>Es para vos si</h3>
                <ul className="lista si">{SI.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              <div>
                <h3>No es para vos si</h3>
                <ul className="lista no">{NO.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        {/* PREGUNTAS */}
        <section className="seccion" id="faq">
          <div className="contenedor faq-grid">
            <h2 className="titulo">Lo que todos preguntan antes de arrancar.</h2>
            <div className="faqs">
              {FAQS.map((f, i) => (
                <div key={f.q} className={`faq-item${abierta === i ? " open" : ""}`}>
                  <button
                    type="button"
                    className="faq-btn"
                    aria-expanded={abierta === i}
                    aria-controls={`faq-${i}`}
                    onClick={() => setAbierta(abierta === i ? null : i)}
                  >
                    {f.q}
                    <span aria-hidden="true">{abierta === i ? "−" : "+"}</span>
                  </button>
                  <div className="faq-body" id={`faq-${i}`} hidden={abierta !== i}>
                    <p>{f.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CIERRE */}
        <section className="cierre">
          <div className="luz luz-abajo" aria-hidden="true" />
          <div className="contenedor centro">
            <h2 className="titulo grande">Veamos qué tareas de tu equipo se pueden hacer en minutos.</h2>
            <p className="bajada">Tres preguntas, una llamada de 15 minutos conmigo, y te digo si puedo ayudarte.</p>
            <div className="cierre-filtro">
              <Filtro f={filtro} id="filtro-cierre" />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="contenedor pie">
          <span className="marca">IAbyIA</span>
          <nav className="pie-links">
            <a href="/privacidad.html">Privacidad</a>
            <a href="/terminos.html">Términos</a>
          </nav>
          <span>© 2026, Buenos Aires, Argentina</span>
        </div>
      </footer>

      <a
        href={filtro.ok ? urlCalendario(filtro.resp) : "#filtro"}
        {...(filtro.ok ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`boton fijo${fijoVisible ? " visible" : ""}`}
        data-cta={filtro.ok ? "quiz" : "nav"}
        aria-hidden={!fijoVisible}
        tabIndex={fijoVisible ? 0 : -1}
      >
        {filtro.ok ? "Elegir día y hora" : "Ver si es para mi negocio"}
      </a>
    </>
  );
}
