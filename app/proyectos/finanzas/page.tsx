import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./finanzas.css";

export const metadata: Metadata = {
  title: "FINANZAS | Caso de estudio de Christofer Villagrán",
  description: "Una aplicación web progresiva para organizar finanzas familiares en un espacio compartido.",
};

const screens = [
  { name: "Inicio", description: "Una vista del saldo disponible y la actividad del período." },
  { name: "Movimientos", description: "Ingresos, gastos, transferencias e importación de cartolas." },
  { name: "Cuentas", description: "Organización y seguimiento de varias cuentas en un solo lugar." },
  { name: "Compromisos", description: "Pagos recurrentes y vencimientos para mantener a la vista." },
  { name: "Perfil y configuración", description: "Preferencias, acceso y seguridad de la sesión." },
  { name: "Plan familiar", description: "Una vista para conversar sobre ahorro y planificación compartida." },
];

const technology = ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL", "Drizzle ORM", "Better Auth", "Vercel"];
const previews = [
  { name: "Inicio", image: "inicio-anonimizado.png", alt: "Vista móvil de inicio de FINANZAS con datos ocultos" },
  { name: "Movimientos", image: "movimientos-anonimizado.png", alt: "Vista móvil de movimientos con los registros ocultos" },
  { name: "Cuentas", image: "cuentas-anonimizado.png", alt: "Vista móvil de una cuenta con saldo y movimientos ocultos" },
  { name: "Perfil", image: "perfil-anonimizado.png", alt: "Vista móvil del perfil con información personal oculta" },
];

export default function FinanzasPage() {
  return (
    <main className="finanzas-case">
      <nav className="finanzas-nav" aria-label="Navegación del proyecto">
        <div className="finanzas-wrap finanzas-nav__inner">
          <Link href="/#proyectos">Volver a proyectos</Link>
          <a href="https://finanzasfamiliava.vercel.app/" target="_blank" rel="noopener noreferrer">
            Abrir FINANZAS <span className="finanzas-sr-only">(abre una pestaña nueva)</span>
          </a>
        </div>
      </nav>

      <header className="finanzas-cover">
        <div className="finanzas-wrap finanzas-cover__inner">
          <div className="finanzas-cover__copy">
            <Image src="/projects/finanzas/icon-512.png" alt="" width={42} height={42} className="finanzas-symbol" priority />
            <h1>FINANZAS<span>.</span></h1>
            <p>Una aplicación web para organizar el dinero en familia, pensada para usarse desde el iPhone.</p>
            <p className="finanzas-cover__detail">Proyecto personal <span aria-hidden="true">/</span> Aplicación web progresiva</p>
          </div>
          <figure className="finanzas-cover__screen">
            <Image src="/projects/finanzas/inicio-anonimizado.png" alt="Vista móvil de inicio de FINANZAS con datos privados ocultos" width={852} height={1846} priority sizes="(max-width: 600px) 200px, 245px" />
            <figcaption>Vista anonimizada y reinterpretada con IA</figcaption>
          </figure>
        </div>
      </header>

      <section className="finanzas-intro finanzas-wrap" aria-labelledby="contexto">
        <div>
          <h2 id="contexto">Una necesidad compartida</h2>
          <p>FINANZAS nació de una necesidad real: entender cuánto dinero tenemos y ordenar gastos, cuentas, pagos y metas de ahorro en un mismo lugar.</p>
        </div>
        <div>
          <h2>La solución</h2>
          <p>Una aplicación privada para dos personas que reúne información financiera y la presenta de forma visual, clara y accesible desde el teléfono.</p>
        </div>
      </section>

      <section className="finanzas-tour" aria-labelledby="recorrido">
        <div className="finanzas-wrap">
          <div className="finanzas-section-heading">
            <h2 id="recorrido">Un recorrido por la aplicación</h2>
            <p>Las pantallas ayudan a pasar de una visión general a las tareas concretas de cada día.</p>
          </div>
          <p className="finanzas-note">Imágenes basadas en capturas de la aplicación, anonimizadas y reinterpretadas con IA. Los datos privados están ocultos; algunos detalles visuales pueden diferir de la interfaz real.</p>
          <div className="finanzas-preview-grid">
            {previews.map((preview) => (
              <figure key={preview.name}>
                <Image src={`/projects/finanzas/${preview.image}`} alt={preview.alt} width={852} height={1846} sizes="(max-width: 700px) 42vw, 245px" />
                <figcaption>{preview.name}</figcaption>
              </figure>
            ))}
          </div>
          <div className="finanzas-screen-list">
            {screens.map((screen) => (
              <article key={screen.name}>
                <h3>{screen.name}</h3>
                <p>{screen.description}</p>
              </article>
            ))}
          </div>
          <p className="finanzas-note">La vista móvil de Compromisos y el detalle visual del Plan familiar quedan pendientes de una versión anónima adecuada.</p>
        </div>
      </section>

      <section className="finanzas-process finanzas-wrap" aria-labelledby="proceso">
        <div className="finanzas-process__intro">
          <h2 id="proceso">De una necesidad a una herramienta</h2>
          <p>El proyecto se construyó de manera iterativa, a partir de necesidades reales y revisiones de la experiencia.</p>
        </div>
        <div className="finanzas-process__steps">
          <article><h3>Definir lo importante</h3><p>Identifiqué el problema, las funcionalidades necesarias y las tareas que debíamos resolver en familia.</p></article>
          <article><h3>Dar forma a la experiencia</h3><p>Definí la dirección visual, revisé propuestas y referencias, y solicité mejoras para hacer la información más clara.</p></article>
          <article><h3>Probar e iterar</h3><p>Probé la aplicación y ajusté las decisiones durante el proceso. El diseño y la implementación se desarrollaron con ayuda de inteligencia artificial.</p></article>
        </div>
      </section>

      <section className="finanzas-identity" aria-labelledby="identidad">
        <div className="finanzas-wrap finanzas-identity__layout">
          <div>
            <h2 id="identidad">Una identidad propia</h2>
            <p>La interfaz oscura combina verde lima y morado para distinguir acciones e información. Las mascotas, inspiradas en nuestros perros, dan al producto un carácter cercano y personal.</p>
            <p>La jerarquía prioriza el dinero disponible y las tareas frecuentes en pantallas pequeñas. Como PWA, puede añadirse a la pantalla de inicio del iPhone sin presentarse como una aplicación nativa.</p>
          </div>
          <Image src="/projects/finanzas/mascotas.webp" alt="Ilustración de las dos mascotas de FINANZAS" width={640} height={584} sizes="(max-width: 700px) 65vw, 300px" />
        </div>
      </section>

      <section className="finanzas-wrap finanzas-result" aria-labelledby="resultado">
        <div>
          <h2 id="resultado">Resultado y aprendizajes</h2>
          <p>FINANZAS reúne saldos, movimientos, cuentas, compromisos y ahorro en una experiencia compartida. También permite generar un informe del plan familiar en PDF.</p>
          <p>El proceso me permitió aprender a definir prioridades, evaluar propuestas y mejorar una herramienta mediante pruebas e iteraciones con apoyo de IA.</p>
          <p>La aplicación es privada: el enlace abre la pantalla pública de acceso y las finanzas requieren credenciales.</p>
          <a className="finanzas-link" href="https://finanzasfamiliava.vercel.app/" target="_blank" rel="noopener noreferrer">Visitar pantalla de acceso <span className="finanzas-sr-only">(abre una pestaña nueva)</span></a>
        </div>
        <div className="finanzas-stack">
          <h2>Tecnologías</h2>
          <ul>{technology.map((item) => <li key={item}>{item}</li>)}</ul>
          <p>Acceso con inicio de sesión y bloqueo de la sesión por inactividad.</p>
        </div>
      </section>

      <footer className="finanzas-footer">
        <div className="finanzas-wrap"><Link href="/#proyectos">Volver a proyectos</Link><span>Christofer Villagrán</span></div>
      </footer>
    </main>
  );
}
