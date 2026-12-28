import './Experiencia.css'

const aportes = [
  'Desarrollo de interfaces web y Android con Flutter y Dart.',
  'Diseño y documentación de bases de datos PostgreSQL.',
  'Integración de servicios REST y colaboración con el backend.',
  'Pruebas funcionales y despliegue de la aplicación.'
]

const tecnologias = ['Flutter', 'Dart', 'PostgreSQL', 'REST API', 'Git', 'Vercel']

export default function Experiencia() {
  return (
    <section className="experiencia py-4 py-md-5" id="experiencia" aria-labelledby="experiencia-titulo">
      <div className="container px-3 px-md-4">
        <h2 id="experiencia-titulo" className="section-title text-white mb-4">Experiencia profesional</h2>
        <article className="experiencia-card">
          <header className="experiencia-header">
            <span className="experiencia-icon" aria-hidden="true"><i className="fa-solid fa-building"></i></span>
            <div>
              <h3>Desarrollador de Software</h3>
              <p className="experiencia-empresa">Transportes O'Clock S.A.S.</p>
              <span className="experiencia-tipo">Desarrollo de aplicación para empresa · TrackFile</span>
            </div>
          </header>
          <div className="experiencia-grid">
            <div>
              <p>Desarrollo de TrackFile, una aplicación orientada a la digitalización y gestión documental de los procesos administrativos y operativos del sector transporte.</p>
              <div className="experiencia-stack" aria-label="Tecnologías utilizadas">
                {tecnologias.map((tecnologia) => <span key={tecnologia}>{tecnologia}</span>)}
              </div>
            </div>
            <div>
              <h4>Responsabilidades y aportes</h4>
              <ul>{aportes.map((aporte) => <li key={aporte}>{aporte}</li>)}</ul>
            </div>
          </div>
          <div className="experiencia-actions">
            <a className="btn btn-primary rounded-pill px-4" href="https://trackfile.vercel.app/" target="_blank" rel="noopener noreferrer">Ver aplicación <i className="fa-solid fa-arrow-up-right-from-square ms-1" aria-hidden="true"></i></a>
            <a className="btn btn-outline-light rounded-pill px-4" href="#caso-trackfile">Caso técnico</a>
          </div>
        </article>
      </div>
    </section>
  )
}
