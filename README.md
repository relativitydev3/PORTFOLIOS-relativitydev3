# Johan Rojas · Software Engineer

Portafolio interactivo de Johan Andrés Rojas Naranjo, Medellín, Colombia. La cámara pasa del estudio a Menova al bajar por la página. **Ver proyectos** salta el recorrido en cualquier momento. **Hablemos** lleva al contacto.

![Portada del portafolio](docs/capturas/01-inicio.png)

## Ejecutar en local

Se probó con Node.js 24.20.0 y npm 11.4.2 en Windows. El GLB y la vista previa están incluidos. No se necesita instalar Blender ni Godot para ejecutar el sitio.

```powershell
npm ci
npm run dev
```

Abre [localhost:5173](http://localhost:5173/). Los capítulos funcionan en el navegador sin claves ni servicios externos. La ruta [#proyectos](http://localhost:5173/#proyectos) permite entrar directamente al caso de Menova.

Para generar y servir la versión de producción, detén Vite o usa otra terminal.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

La salida estática queda en `dist/` para servir desde la raíz del dominio. No se ha publicado.

## Editar el contenido

La identidad, los destinos, los proyectos, la experiencia, las capacidades y los datos de ejemplo están en [src/data/portfolio.ts](src/data/portfolio.ts). Actualiza también los metadatos de [index.html](index.html) si cambia la identidad. Al definir un dominio público configura `og:image` con la URL completa de la vista previa.

- **Menova.** Usa el botón + de Mesa 04, envía el pedido y marca **En preparación** desde Cocina. El estado vive en React, se mantiene al invertir el recorrido y se limpia con **Reiniciar** o al recargar el documento. Las transiciones están en [src/state.ts](src/state.ts). El ejemplo es local y no envía pedidos reales.
- **Voz.** El registro de Guarne es ficticio. El botón permite alternar entre la transcripción y los campos. La cifra de más de 200 llamadas diarias procede del dato histórico aportado para el CV. Para ocultarla cambia `voice.showVolume` a `false`. No se inician llamadas.
- **Mercados.** La serie, el umbral y el último valor son ficticios. El ejemplo ilustra una señal que falla al compararla con el siguiente dato. No opera con dinero real.
- **Contacto.** `email` recibe una dirección sin el prefijo mailto, `whatsapp` un enlace completo y `cv` una URL pública o ruta a un PDF colocado en `public/`. Los tres están vacíos y sus acciones están ocultas. [Menova](https://menova-frontend.vercel.app/) y [GitHub](https://github.com/relativitydev3) respondieron HTTP 200 y mostraron títulos coherentes. [LinkedIn](https://www.linkedin.com/in/johandev3/) devolvió HTTP 999 a la comprobación automatizada. Se conserva la URL proporcionada, pendiente de validación manual.

## Escena, animación y accesibilidad

[main.tsx](src/main.tsx) monta una única instancia de Lenis en escritorio y la sincroniza con el ticker de GSAP. La sección usa posición sticky durante 1,8 alturas de ventana. ScrollTrigger controla el progreso, la mezcla y el recorrido reversible. El texto y los enlaces son HTML. [Scene.tsx](src/scene/Scene.tsx) se importa aparte y utiliza un único Canvas de React Three Fiber con Suspense y límites de error.

- La carga mide fases reales. Empieza en 0 %, presenta la imagen al 25 %, comprueba el GLB al 55 %, configura el rig al 80 % y llega al 100 % con el primer render. Con caché pueden omitirse pasos visibles. No se bloquea el scroll. **Saltar intro**, un fallo o cinco segundos de espera en la portada activan la vista estática.
- En pantallas de menos de 1000 px de ancho, menos de 620 px de alto o relación menor que 6:5 se utiliza scroll nativo y plano compacto. El DPR se limita a 1 en compacto y 1,5 en escritorio. Con movimiento reducido o sin WebGL2 se muestra [studio.webp](public/studio.webp). Si la imagen falla, se utiliza la [ilustración SVG](public/studio.svg).
- El control de pausa detiene el movimiento continuo. Puedes seguir navegando con el scroll y los enlaces. El render se suspende fuera del tramo visible y en pestañas ocultas. El menú móvil admite Escape y foco por teclado.

## Avatar y herramientas

El personaje de gafas es una propuesta original editable, sin referencia fotográfica. Están incluidos el [archivo Blender](art/johan.blend), el [GLB estándar](public/models/johan.glb), el [generador](tools/blender/build_avatar.py) y la [guía de arte y sustitución](docs/arte.md). La guía conserva también el texto opcional para Meshy o Rodin. No se usaron proveedores de generación.

Para reconstruir desde la raíz, con Blender 4.5.4 LTS disponible en el PATH, ejecuta lo siguiente. El script guarda copias previas en `art/backups/`, excluidas de Git.

```powershell
blender --background --factory-startup --python-exit-code 1 --python tools/blender/build_avatar.py
```

En el equipo de desarrollo se usaron herramientas portátiles en la carpeta temporal. Si siguen disponibles, estos comandos de PowerShell reproducen la exportación y la validación en un proyecto Godot aislado.

```powershell
$tools = Join-Path $env:TEMP 'jr-portfolio-tools'
& "$tools\blender-4.5.4-windows-x64\blender.exe" --background --factory-startup --python-exit-code 1 --python tools/blender/build_avatar.py
& .\tools\godot\check.ps1 -Godot "$tools\Godot_v4.5.1-stable_win64_console.exe"
```

Para instalar otro personaje, reemplaza el GLB y ajusta `avatarUrl`, los alias y los ejes en [avatar.config.ts](src/scene/avatar.config.ts). Mantén el esqueleto separado de la escena. La pose de trabajo es sentada y la acción adicional `DePie` se guarda solo en Blender. Para Godot copia el GLB al proyecto, abre la escena importada y revisa `Skeleton3D` y `AnimationPlayer`. Los muebles y la iluminación se crean en Three.js.

| Acción del GLB | Duración | Control |
| --- | ---: | --- |
| Intro | 1,20 s | Cabeza, una vez |
| Idle | 5,00 s | Columna y cuello en bucle |
| Typing | 2,40 s | Muñecas y dedos en bucle |
| Blink | 0,15 s | Párpados a intervalos irregulares |
| BrowRaise | 0,55 s | Ceja izquierda al pasar por el rostro |

## Repetir las pruebas visuales

Con `npm run dev` activo en otra terminal, instala el navegador de prueba si hace falta. La regeneración de la imagen es opcional.

```powershell
$env:PLAYWRIGHT_SKIP_BROWSER_GC = '1'
npx playwright install chromium --only-shell
npm run preview:art
npm run check:browser
```

Para verificar la compilación ya servida con `npm run preview`, en otra terminal usa el puerto de vista previa.

```powershell
$env:BASE_URL = 'http://localhost:4173/'
npm run check:browser
```

[tools/browser.mjs](tools/browser.mjs) escribe PNG en [docs/capturas](docs/capturas). Puedes usar `npm run check:browser -- compact`, `-- desktop` o `-- fallback` para repetir solo una parte. La variable `CAPTURES` permite cambiar la carpeta.

| Verificación ejecutada | Resultado |
| --- | --- |
| TypeScript estricto, ESLint, `npm ls --all`, compilación de producción | Correctos. Vite avisa del tamaño del módulo 3D diferido |
| `node --test` | 3 pruebas superadas, pedido, límites y ocho combinaciones de modo |
| Blender 4.5.4 LTS | Reimportación limpia, 10 mallas, 47 225 vértices, 32 huesos, pesos normalizados y cinco acciones. Los gestos usan huesos, sin morph targets |
| Godot 4.5.1 en modo headless | 34 superficies con color por vértice, cabeza a 1,14 m y reproducción con cambio de pose en los cinco clips |
| Playwright 1.66.1, Chromium 161 | Entrada, arco, empalme, pedido y reinicio, retorno con estado, rueda rápida, anclas, recarga, pausa, teclado, cambio de tamaño y demos compactas |
| Casos degradados | Movimiento reducido, WebGL2 anulado, GLB abortado, descarga retenida más de 5 s, salto con descarga pendiente y sustitución del WebP por SVG |

La prueba de producción terminó sin errores de aplicación. Se excluyen los avisos de red de los recursos bloqueados deliberadamente. En desarrollo se observó el aviso de obsolescencia de `THREE.Clock` usado por una dependencia. Se usó Chromium automatizado con render por software y emulación táctil. Quedan sin comprobar Safari, Firefox, dispositivos físicos y una comparación visual del material dentro del editor de Godot.

### Capturas revisadas

| Tamaño | Ejemplos |
| --- | --- |
| 1440 × 900 | [Inicio](docs/capturas/01-inicio.png) · [Hombro](docs/capturas/03-hombro.png) · [Monitor](docs/capturas/04-monitor.png) · [Empalme](docs/capturas/05-empalme.png) · [Pedido](docs/capturas/07-pedido.png) · [Regreso](docs/capturas/08-regreso.png) |
| 768 × 1024 | [Inicio](docs/capturas/768-inicio.png) · [Menova](docs/capturas/768-menova.png) · [Simulación](docs/capturas/768-mercados.png) |
| 390 × 844 | [Inicio](docs/capturas/390-inicio.png) · [Menova](docs/capturas/390-menova.png) · [Voz](docs/capturas/390-voz.png) |
| Alternativas | [Movimiento reducido](docs/capturas/reduced.png) · [Sin WebGL2](docs/capturas/webgl.png) |

## Tamaños, procedencia y licencias

| Recurso medido | Tamaño |
| --- | ---: |
| GLB sin compresión adicional | 3 210 604 bytes |
| Fuente .blend | 1 425 184 bytes |
| Vista previa WebP de 1440 × 900 | 85 558 bytes |
| JavaScript inicial | 379,98 kB, 127,90 kB gzip |
| JavaScript 3D diferido | 1 015,48 kB, 271,57 kB gzip |
| CSS | 14,88 kB, 4,31 kB gzip |

La textura del paisaje se genera localmente a 1536 × 768 para cubrir la ventana panorámica sin repetir edificios. El panel usa 1024 × 512 y las sombras 128 × 128. No hay texturas, modelos, iconos ni fuentes descargados de terceros. El monograma, los dibujos, el personaje, los escenarios y los datos ficticios se crearon para este repositorio. El contenido profesional procede del encargo de Johan. No se añade una licencia de redistribución para la identidad y los recursos propios.

Dependencias comprobadas con el [archivo de bloqueo](package-lock.json). React y React DOM 19.3.1, Three.js 0.188.0, React Three Fiber 9.8.2, Drei 10.7.9 y Lenis 1.3.32 declaran licencia MIT. GSAP 3.15.1 y @gsap/react 2.1.2 usan la [licencia estándar de GSAP](https://gsap.com/standard-license). Se usaron Vite 8.4.6 y TypeScript 6.0.3. Las versiones y licencias de paquetes indirectos están registradas en el lockfile.

[Texto de bienvenida original del repositorio](docs/bienvenida-original.md)
