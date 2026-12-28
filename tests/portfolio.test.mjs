import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { CV_FILES, getCvPath, downloadCV } from '../src/utils/downloadCV.js'

test('se ofrecen las tres especializaciones y cada PDF es un documento válido', () => {
  assert.deepEqual(Object.keys(CV_FILES).sort(), ['backend', 'frontend', 'fullstack'])
  for (const [specialty, url] of Object.entries(CV_FILES)) {
    assert.equal(getCvPath(specialty), url)
    const file = resolve(process.cwd(), 'public' + url)
    assert.ok(statSync(file).size > 1024, specialty + ' debe tener contenido')
    assert.equal(readFileSync(file).subarray(0, 5).toString(), '%PDF-', specialty)
  }
})

test('una especialización no reconocida utiliza el CV Frontend', () => {
  assert.equal(getCvPath('unknown'), CV_FILES.frontend)
  assert.equal(getCvPath('__proto__'), CV_FILES.frontend)
  assert.equal(getCvPath(undefined), CV_FILES.frontend)
})

test('descargar CV selecciona el archivo solicitado', () => {
  const clicks = []
  const previousDocument = globalThis.document
  globalThis.document = {
    createElement: () => ({
      click() { clicks.push(this.href) },
      remove() {},
      href: '',
      download: ''
    }),
    body: { appendChild() {} }
  }
  try {
    downloadCV('frontend')
    downloadCV('backend')
    downloadCV('fullstack')
    assert.deepEqual(clicks, [CV_FILES.frontend, CV_FILES.backend, CV_FILES.fullstack])
  } finally {
    if (previousDocument === undefined) delete globalThis.document
    else globalThis.document = previousDocument
  }
})

test('el portafolio no publica ni enlaza el documento interno de TrackFile', () => {
  const catalogo = readFileSync(resolve(process.cwd(), 'src/data/proyectos.js'), 'utf8')
  const ficha = readFileSync(resolve(process.cwd(), 'docs/TRACKFILE_CASO_TECNICO.md'), 'utf8')
  assert.ok(catalogo.includes("linkCaseStudy: '#caso-trackfile'"))
  assert.ok(catalogo.includes('TRACKFILE_CASO_TECNICO.md'))
  assert.ok(!catalogo.includes('F-DC-125'))
  assert.ok(ficha.includes('TrackFile'))
})

test('Frontend mantiene un modal para las tres versiones del CV', () => {
  const inicio = readFileSync(resolve(process.cwd(), 'src/components/Inicio.jsx'), 'utf8')
  const modal = readFileSync(resolve(process.cwd(), 'src/components/CVModal.jsx'), 'utf8')
  assert.ok(inicio.includes('inicio-role-first') && inicio.includes('inicio-role-last'))
  assert.ok(inicio.includes('onOpenCV'))
  assert.ok(modal.includes('role="dialog"'))
  assert.ok(modal.includes('getCvPath'))
  assert.ok(!inicio.includes('inicio-evidencia'))
  assert.ok(!inicio.includes('proyectos destacados'))
})


test('las tres tarjetas abren su caso dentro de un único modal y conservan enlaces externos', () => {
  const proyectos = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  const casos = readFileSync(resolve(process.cwd(), 'src/components/CasoTecnico.jsx'), 'utf8')
  assert.ok(proyectos.includes('project-card-hitarea'))
  assert.ok(proyectos.includes("setProyectoActivo(proyecto.id)"))
  assert.ok(proyectos.includes("id={'caso-' + proyecto.id}"))
  assert.ok(proyectos.includes('<CasoTecnico'))
  assert.ok(proyectos.includes('proyecto.linkDemo'))
  assert.ok(casos.includes('cifrya:') && casos.includes("'recetas-ts':") && casos.includes('trackfile:'))
  assert.ok(casos.includes('aria-modal="true"'))
  assert.ok(!proyectos.includes('<CasoTecnico />'))
  assert.ok(!proyectos.includes('<FichaTrackFileModal'))
  assert.ok(!casos.includes('F-DC-125'))
})

test('Sobre mí conserva acceso al CV y presenta un diseño de dos columnas', () => {
  const sobre = readFileSync(resolve(process.cwd(), 'src/components/SobreMi.jsx'), 'utf8')
  const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
  assert.ok(sobre.includes('sobre-layout'))
  assert.ok(sobre.includes('onOpenCV'))
  assert.ok(css.includes('grid-template-columns: minmax(0, 1.2fr)'))
  assert.ok(css.includes('@media (max-width: 991px)'))
})

test('TrackFile encabeza los proyectos principales y Cifrya conserva su imagen', () => {
  const catalogo = readFileSync(resolve(process.cwd(), 'src/data/proyectos.js'), 'utf8')
  const start = catalogo.indexOf('export const proyectosPrincipales = [')
  const end = catalogo.indexOf('export const otrosProyectos = [')
  const principal = catalogo.slice(start, end)
  assert.ok(principal.indexOf("id: 'trackfile'") < principal.indexOf("id: 'cifrya'"))
  assert.ok(principal.indexOf("id: 'cifrya'") < principal.indexOf("id: 'recetas-ts'"))
  assert.equal(principal.match(/\bid: '/g)?.length, 3)
  assert.ok(statSync(resolve(process.cwd(), 'public/cifrya-dashboard.webp')).size > 15_000)
})

test('otros proyectos permanece plegado en Todos y aparece desplegado en filtros específicos', () => {
  const proyectos = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  assert.ok(proyectos.includes('className="otros-proyectos-panel"'))
  assert.ok(proyectos.includes("open={filtroActivo !== 'todos'}"))
  assert.ok(proyectos.includes('otrosVisibles.map'))
  assert.ok(proyectos.includes('filtrarProyectos(otrosProyectos, filtroActivo)'))
})

test('Inicio presenta un mensaje breve y mantiene las tres llamadas a la acción', () => {
  const inicio = readFileSync(resolve(process.cwd(), 'src/components/Inicio.jsx'), 'utf8')
  assert.ok(!inicio.includes('inicio-description'))
  assert.ok(inicio.includes('inicio-title-name') && inicio.includes('inicio-title-tech'))
  assert.ok(inicio.includes('inicio-name-last') && inicio.includes('inicio-role-first'))
  assert.ok(inicio.includes('Ver proyectos') && inicio.includes('Ver CV') && inicio.includes('Contactar'))
})

test('las tarjetas ofrecen enlaces externos según la disponibilidad de código y su caso técnico', () => {
  const proyectos = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  const catalogo = readFileSync(resolve(process.cwd(), 'src/data/proyectos.js'), 'utf8')
  assert.ok(proyectos.includes('project-primary-actions'))
  assert.ok(proyectos.includes("proyecto.id === 'cifrya' ? 'Probar demo'"))
  assert.ok(proyectos.includes('Consultar código en GitHub'))
  assert.ok(catalogo.includes("linkDetalles: 'https://github.com/MelgarejoMaycol/Recetas-TS'"))
})

test('proyectos antes de formación y contacto a la vista', () => {
  const app = readFileSync(resolve(process.cwd(), 'src/components/Portafolio.jsx'), 'utf8')
  assert.ok(app.indexOf('<Proyectos />') < app.indexOf('<SobreMi'))
  assert.ok(app.indexOf('<Contacto') < app.indexOf('<Certificaciones'))
})

test('los certificados adicionales están en un desplegable', () => {
  const cursos = readFileSync(resolve(process.cwd(), 'src/components/Certificaciones.jsx'), 'utf8')
  assert.ok(cursos.includes('<details className="certificaciones-archivo-panel">'))
  assert.ok(cursos.includes('Ver el archivo completo'))
  assert.ok(cursos.includes("'Accesibilidad Web'"))
})

test('las herramientas separan frontend y conocimientos complementarios', () => {
  const herramientas = readFileSync(resolve(process.cwd(), 'src/components/Herramientas.jsx'), 'utf8')
  assert.ok(herramientas.includes('habilidades-principales'))
  assert.ok(herramientas.includes('habilidades-complementarias'))
  assert.ok(herramientas.includes('Integración de APIs REST'))
  assert.ok(herramientas.includes('complementarias.map((item)'))
  assert.ok(herramientas.includes('<img src={item.icono}'))
})

test('los casos explican aportes, problemas y decisiones concretas', () => {
  const casos = readFileSync(resolve(process.cwd(), 'src/components/CasoTecnico.jsx'), 'utf8')
  assert.equal((casos.match(/titulo: 'El problema'/g) || []).length, 3)
  assert.equal((casos.match(/titulo: 'Mi aporte'/g) || []).length, 3)
  assert.ok(casos.includes('TanStack Query'))
  assert.ok(casos.includes('pruebas de búsqueda'))
  assert.ok(casos.includes('backend Spring Boot'))
})

test('el contacto da prioridad a GitHub y LinkedIn', () => {
  const contacto = readFileSync(resolve(process.cwd(), 'src/components/Contacto.jsx'), 'utf8')
  assert.ok(contacto.includes('github.com/MelgarejoMaycol'))
  assert.ok(contacto.includes('https://www.linkedin.com/in/maycolmelgarejo/'))
  const sobre = readFileSync(resolve(process.cwd(), 'src/components/SobreMi.jsx'), 'utf8')
  assert.ok(sobre.includes('https://www.linkedin.com/in/maycolmelgarejo/'))
  assert.ok(!contacto.includes('instagram.com/'))
})

test('Recetas API se presenta sin desplazar los tres proyectos frontend', () => {
  const proyectos = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  const catalogo = readFileSync(resolve(process.cwd(), 'src/data/proyectos.js'), 'utf8')
  assert.ok(proyectos.includes('className="backend-feature"'))
  assert.ok(proyectos.includes('https://recetas-api-k91i.onrender.com/api-docs'))
  assert.ok(proyectos.includes('https://github.com/MelgarejoMaycol/recetas-api'))
  assert.ok(catalogo.includes("id: 'cifrya'") && catalogo.includes("id: 'recetas-ts'") && catalogo.includes("id: 'trackfile'"))
  assert.ok(!catalogo.includes("id: 7,"))
})

test('los casos incluyen evidencia técnica enlazada', () => {
  const casos = readFileSync(resolve(process.cwd(), 'src/components/CasoTecnico.jsx'), 'utf8')
  assert.equal((casos.match(/evidencia: \{/g) || []).length, 3)
  assert.ok(casos.includes('project-case-evidence'))
  assert.ok(casos.includes('Recetas-TS/actions/workflows/ci.yml'))
  assert.ok(casos.includes('TRACKFILE_CASO_TECNICO.md'))
  assert.ok(casos.includes('caso.evidencia.enlace &&'))
})

test('el formulario limita campos y ofrece alternativa de contacto', () => {
  const formulario = readFileSync(resolve(process.cwd(), 'src/components/Contacto.jsx'), 'utf8')
  assert.ok(formulario.includes('maxLength={80}'))
  assert.ok(formulario.includes('maxLength={254}'))
  assert.ok(formulario.includes('maxLength={120}'))
  assert.ok(formulario.includes('maxLength={3000}'))
  assert.ok(formulario.includes('campoTrampa'))
  assert.ok(formulario.includes('mailto:mfmelgarejo04@gmail.com'))
})

test('los filtros de proyectos distinguen frontend, backend y full stack', async () => {
  const { filtrarProyectos, mostrarRecetasAPI } = await import('../src/utils/projectFilters.js')
  const proyectos = [
    { id: 'cifrya', categorias: ['fullstack'] },
    { id: 'recetas-ts', categorias: ['frontend'] },
    { id: 'trackfile', categorias: ['fullstack'] }
  ]
  assert.deepEqual(filtrarProyectos(proyectos, 'todos').map((p) => p.id), ['cifrya', 'recetas-ts', 'trackfile'])
  assert.deepEqual(filtrarProyectos(proyectos, 'frontend').map((p) => p.id), ['recetas-ts'])
  assert.deepEqual(filtrarProyectos(proyectos, 'backend').map((p) => p.id), [])
  assert.deepEqual(filtrarProyectos(proyectos, 'fullstack').map((p) => p.id), ['cifrya', 'trackfile'])
  assert.equal(mostrarRecetasAPI('backend'), true)
  assert.equal(mostrarRecetasAPI('todos'), true)
  assert.equal(mostrarRecetasAPI('frontend'), false)
  assert.equal(mostrarRecetasAPI('fullstack'), false)
})

test('el catálogo asigna especialidades reales a los proyectos destacados y secundarios', () => {
  const catalogo = readFileSync(resolve(process.cwd(), 'src/data/proyectos.js'), 'utf8')
  const [principales, secundarios] = catalogo.split('export const otrosProyectos = [')
  const tiposPrincipales = [...principales.matchAll(/id: '([^']+)'[\s\S]*?categorias: \['(\w+)'\]/g)]
    .map((m) => [m[1], m[2]])
  const tiposSecundarios = [...secundarios.matchAll(/id: (\d+),[\s\S]*?categorias: \['(\w+)'\]/g)]
    .map((m) => [Number(m[1]), m[2]])
  assert.deepEqual(tiposPrincipales, [['trackfile', 'fullstack'], ['cifrya', 'fullstack'], ['recetas-ts', 'frontend']])
  assert.deepEqual(tiposSecundarios, [[1, 'fullstack'], [2, 'frontend'], [3, 'frontend'], [4, 'frontend'], [6, 'frontend']])
})

test('los botones de filtros son accesibles y muestran resultados relacionados', () => {
  const vista = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  assert.ok(vista.includes('aria-pressed={filtroActivo === filtro.id}'))
  assert.ok(vista.includes('aria-live="polite"'))
  assert.ok(vista.includes('filtrarProyectos(proyectosPrincipales, filtroActivo)'))
  assert.ok(vista.includes('mostrarRecetasAPI(filtroActivo)'))
})

test('las cuatro vistas usan capturas reales guardadas en el repositorio', () => {
  const vista = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  const data = readFileSync(resolve(process.cwd(), 'src/data/proyectos.js'), 'utf8')
  assert.ok(vista.includes("ProyectoRecetas_Api.png"))
  assert.ok(data.includes("ProyectoRecetas_Front_TS.png"))
  assert.ok(data.includes("ProyectoTrackFile.png"))
  assert.ok(data.includes("cifrya-dashboard.webp"))
  for (const img of ['cifrya-dashboard.webp', 'ProyectoRecetas_Front_TS.png', 'ProyectoTrackFile.png', 'ProyectoRecetas_Api.png']) {
    assert.ok(statSync(resolve(process.cwd(), 'public', img)).size > 15_000, img)
  }
})

test('las capturas ofrecen ampliación y respetan su proporción original', () => {
  const vista = readFileSync(resolve(process.cwd(), 'src/components/Proyectos.jsx'), 'utf8')
  const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')
  assert.ok(vista.includes('project-card-media--contain'))
  assert.ok(vista.includes('proyecto.imagenContain'))
  assert.ok(vista.includes('project-preview-trigger'))
  assert.ok(vista.includes('image-preview-dialog'))
  assert.ok(css.includes('object-fit: contain;'))
  assert.ok(css.includes('max-height: 100dvh'))
})

test('las tres rutas PDF del sitio siguen disponibles y la versión Software Engineer permanece fuera del selector', () => {
  assert.deepEqual(Object.keys(CV_FILES).sort(), ['backend', 'frontend', 'fullstack'])
  const modal = readFileSync(resolve(process.cwd(), 'src/components/CVModal.jsx'), 'utf8')
  assert.ok(modal.includes('download={path.split'))
  assert.ok(modal.includes('cv-viewer-note'))
  assert.ok(!modal.includes('software-engineer'))
})

test('el monitor público comprueba Recetas API actual y los tres PDF vigentes', () => {
  const monitor = readFileSync(resolve(process.cwd(), 'scripts/check-public-demos.mjs'), 'utf8')
  assert.ok(monitor.includes('https://recetas-api-k91i.onrender.com'))
  assert.ok(!monitor.includes('recetas-api-j4p8.onrender.com'))
  for (const file of Object.values(CV_FILES)) {
    assert.ok(monitor.includes(file), file + ' debe estar monitorizado')
  }
  assert.ok(monitor.includes("'/api-docs/'"))
  assert.ok(monitor.includes("'/api-docs.json'"))
  assert.ok(monitor.includes("kind: 'pdf'"))
  assert.ok(monitor.includes("new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-'"))
})

test('el monitor usa Accept HTML para rutas SPA de Vercel y evita falsos 404', () => {
  const monitor = readFileSync(resolve(process.cwd(), 'scripts/check-public-demos.mjs'), 'utf8')
  assert.ok(monitor.includes("Accept: kind === 'html'"))
  assert.ok(monitor.includes('text/html,application/xhtml+xml'))
  assert.ok(monitor.includes('https://cifrya.com/demo'))
})

test('Experiencia presenta TrackFile como desarrollo para la empresa y permite consultar su evidencia', () => {
  const app = readFileSync(resolve('src/components/Portafolio.jsx'), 'utf8')
  const nav = readFileSync(resolve('src/components/Encabezado.jsx'), 'utf8')
  const experiencia = readFileSync(resolve('src/components/Experiencia.jsx'), 'utf8')
  const casos = readFileSync(resolve('src/components/CasoTecnico.jsx'), 'utf8')
  const ficha = readFileSync(resolve('docs/TRACKFILE_CASO_TECNICO.md'), 'utf8')
  assert.ok(app.indexOf('<Experiencia />') > app.indexOf('<Inicio'))
  assert.ok(app.indexOf('<Experiencia />') < app.indexOf('<Proyectos />'))
  assert.ok(nav.includes('href="#experiencia"'))
  assert.ok(experiencia.includes("Transportes O'Clock S.A.S."))
  assert.ok(experiencia.includes('href="#caso-trackfile"'))
  assert.ok(experiencia.includes('https://trackfile.vercel.app/'))
  assert.ok(casos.includes("Transportes O'Clock S.A.S."))
  assert.ok(ficha.includes("Transportes O'Clock S.A.S."))
  assert.doesNotMatch(casos.slice(casos.indexOf('  trackfile:')), /proyecto (?:de grado|académico)/i)
  assert.doesNotMatch(ficha, /proyecto (?:de grado|académico)/i)
})

test('TrackFile no ofrece acceso al repositorio desde el portafolio ni desde la documentación', () => {
  const catalogo = readFileSync(resolve('src/data/proyectos.js'), 'utf8')
  const casos = readFileSync(resolve('src/components/CasoTecnico.jsx'), 'utf8')
  const readme = readFileSync(resolve('README.md'), 'utf8')
  const ficha = readFileSync(resolve('docs/TRACKFILE_CASO_TECNICO.md'), 'utf8')
  const trackfile = catalogo.slice(catalogo.indexOf("id: 'trackfile'"), catalogo.indexOf("id: 'cifrya'"))
  assert.ok(!trackfile.includes('linkCodigo'))
  for (const contenido of [catalogo, casos, readme, ficha]) {
    assert.doesNotMatch(contenido, /github\.com\/MelgarejoMaycol\/(?:trackfile|backtrackfile)\b/i)
  }
  assert.ok(catalogo.includes("linkCodigo: 'https://github.com/MelgarejoMaycol/Recetas-TS'"))
})


test('Inicio ofrece acceso directo al PDF Frontend sin perder el selector de CV', () => {
  const inicio = readFileSync(resolve('src/components/Inicio.jsx'), 'utf8')
  assert.ok(inicio.includes("href={getCvPath('frontend')}"))
  assert.ok(inicio.includes('onClick={onOpenCV}'))
})
