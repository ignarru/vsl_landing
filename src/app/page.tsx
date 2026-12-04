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
     · Precio: en su sección (#precio), no en el hero (04/12: el hero muestra un caso). Mínimo 3 meses.
     · Llamada de 15 minutos. El filtro (components/filtro.tsx) va ANTES del calendario.
   Estética: la de la v4 (globals.css). El elemento que manda es el filtro, en el hero.

   Tracking (NO romper): lib/track.ts mide por selector. data-cta solo acepta nav, hero,
   calculadora, como, quiz. Los botones de la página llevan al filtro (#filtro); el único
   link a cal.com es el del filtro, con data-cta="quiz". */

const DOLORES = [
  { cita: "La cuestión no es meter más plata en publicidad, porque ya lo hicimos. No damos abasto.", quien: "E-commerce, Uruguay" },
  { cita: "Por más que le ponga más plata a Meta, del otro lado no puede llevar a cabo.", quien: "E-commerce, Argentina" },
];

const CASOS = [
  {
    quien: "Academia de Andrea Scotta",
    logro: "De 10 horas a 27 segundos para contestar",
    texto: "9 de cada 10 consultas se resuelven sin que Andrea tenga que intervenir, también de noche y los fines de semana.",
  },
  {
    quien: "Lubricentro Lit",
    logro: "El cliente pregunta por su auto y tiene la respuesta al instante",
    texto: "Consulta el sistema del taller, contesta si el auto está listo, cotiza y le pasa al equipo solo lo que necesita a una persona.",
  },
  {
    quien: "Inducort",
    logro: "Cada presupuesto, cargado en la ficha del cliente",
    texto: "Estamos poniendo en marcha el sistema que responde las consultas de cortinas metálicas y deja el pedido listo para cotizar.",
  },
];

const QUE_HAGO = [
  {
    titulo: "Un programa paso a paso",
    texto: "Clases grabadas que explican cada herramienta y cómo usarla en un negocio, desde configurarla hasta lo más técnico. Se van desbloqueando a medida que tu equipo avanza.",
  },
  {
    titulo: "Encuentros semanales en vivo",
    texto: "Tu equipo trae las dudas y los problemas concretos de su trabajo, y los resolvemos juntos aplicados a tu negocio.",
  },
  {
    titulo: "Masterclass nuevas todos los meses",
    texto: "Sumo clases sobre los problemas que aparecen en los negocios que pasan por el programa. Tu equipo accede a todas.",
  },
];

const PASOS = [
  { n: "1", titulo: "Llamada de 15 minutos", texto: "Me contás cómo trabaja tu equipo. Si puedo ayudarte, te digo cómo y cuánto cuesta. Si no, te digo qué haría yo en tu lugar.", nota: "Gratis" },
  { n: "2", titulo: "Hoja de alcance", texto: "Antes de arrancar firmamos el objetivo de cada mes y cómo se mide, qué incluye y qué no, y qué pone tu equipo.", nota: "Por escrito" },
  { n: "3", titulo: "Programa y encuentros", texto: "Tu equipo avanza con las clases y, en un día y horario fijos, resolvemos en vivo sus dudas y los casos de tu negocio.", nota: "1 o 2 por semana" },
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
  { q: "¿Cuánto cuesta?", a: "USD 1.200 al mes con un encuentro por semana, o USD 2.000 al mes con dos. El contrato es de 3 meses como mínimo y cada mes se paga al empezarlo. Es el precio de lanzamiento para las 3 primeras empresas, y les queda fijo mientras sigan." },
  { q: "¿Por qué un mínimo de 3 meses?", a: "Porque el primer mes se configura y se mide, y el cambio en el equipo se ve en el segundo y el tercero. Cada mes tiene su objetivo escrito, así sabés qué estás pagando." },
  { q: "¿Y si el primer mes no funciona?", a: "Si al día 30 no se cumplió el objetivo del primer mes por algo que dependía de mí, te podés ir sin pagar los meses que siguen." },
  { q: "¿Cuánto tiempo le lleva a mi equipo?", a: "Las clases del programa, el encuentro semanal y una o dos horas por persona para aplicarlo en su trabajo. Además, alguien del equipo que haga de referente, con 3 a 5 horas por semana reservadas." },
  { q: "Nadie en mi equipo sabe programar.", a: "No hace falta: nadie escribe código. Les enseño a pedirle bien las cosas a la IA y a revisar lo que hace, con las tareas que ya hacen todos los días." },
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
                Un programa mensual para que tu equipo use Claude Code y las herramientas nuevas de IA en su
                trabajo de todos los días: clases paso a paso y un encuentro por semana conmigo para resolver
                lo de tu negocio. Lo que hoy les lleva horas pasa a llevar minutos, y cada mes medimos cuántas
                horas le devolvimos a tu equipo.
              </p>
              <ul className="hero-datos">
                <li><strong>Para negocios online</strong> con 3 personas o más que facturan desde USD 20.000 por mes</li>
                <li><strong>De 10 horas a 27 segundos:</strong> lo que tardaba la academia de Andrea Scotta en contestarle a un alumno, y lo que tarda hoy</li>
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

        {/* CASOS: lo que logró cada cliente (pedido de Ignacio 04/12: nombrar los casos y qué
            consiguió cada uno, sin decir cuántos clientes; Inducort en lugar de Todo Préstamos).
            Números medidos en la plataforma de impacto el 08/11. Inducort todavía no está en
            producción: se dice lo que hace, sin resultado. Más adelante: video testimonio. */}
        <section className="seccion quien-soy">
          <div className="contenedor">
            <h2 className="titulo">Lo que ya logré con mis clientes.</h2>
            <div className="que-hago casos">
              {CASOS.map((c) => (
                <div key={c.quien} className="que">
                  <h3>{c.quien}</h3>
                  <p className="caso-logro">{c.logro}</p>
                  <p>{c.texto}</p>
                </div>
              ))}
            </div>
            <p className="bajada casos-cierre">
              Soy Ignacio, y mi propio negocio lo manejo con Claude Code todos los días. La consultoría para
              equipos es lo nuevo: por eso las primeras 3 empresas entran con precio de lanzamiento y se pueden
              ir al día 30 si el objetivo del primer mes no se cumplió por algo que dependía de mí.
            </p>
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
              <h2 className="titulo">Cuánto cuesta.</h2>
              <p className="bajada">
                Precio de lanzamiento para las 3 primeras empresas. Les queda fijo mientras sigan.
              </p>
            </div>
            <div className="precio">
              <div className="precio-fila">
                <span>Un encuentro por semana</span>
                <strong className="num">USD 1.200 <small>al mes</small></strong>
              </div>
              <div className="precio-fila">
                <span>Dos encuentros por semana</span>
                <strong className="num">USD 2.000 <small>al mes</small></strong>
              </div>
              <ul className="precio-cond">
                <li>Contrato de 3 meses como mínimo. Cada mes se paga al empezarlo.</li>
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
