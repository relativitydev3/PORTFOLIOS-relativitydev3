# Dirección de arte y reconstrucción

![Entrada en escritorio](capturas/01-inicio.png)

El personaje de gafas es una interpretación original de un ingeniero adulto. La identidad viene del pelo oscuro, la montura, las dos líneas del emblema y la costura azul. No se usaron fotos personales, modelos de terceros ni servicios de generación. El encuadre y los materiales son editables.

## Cómo están separadas las piezas

* [build_avatar.py](../tools/blender/build_avatar.py) crea la cara por secciones transversales y relieves, los mechones mediante curvas barridas y el volumen de las prendas y las extremidades. Trabaja en milímetros y convierte a metros en Blender. Las mallas llevan colores por vértice y materiales PBR, sin mapas de imagen externos.
* [johan.blend](../art/johan.blend) contiene el personaje, su armature y las acciones. En el editor de acciones selecciona `DePie` para revisar el cuerpo sin mobiliario. La pose base del rig y del GLB es la sentada. Para cambiar proporciones de forma reproducible edita los perfiles y las coordenadas de huesos en el script. Para conservar ajustes hechos a mano exporta desde tu copia del .blend.
* [Studio.tsx](../src/scene/Studio.tsx) modela por separado mesa, silla, monitor, teclado, taza, ratón y planta. La mesa termina a 0,749 m, las teclas llegan a 0,7825 m y el monitor mide 0,685 × 0,3425 m. La pantalla es un plano UV independiente. Los elementos están en el espacio común del mundo de Three.js. Las sombras de contacto se aproximan con texturas radiales y sombreado de vértices.
* [materials.ts](../src/scene/materials.ts) dibuja el paisaje urbano procedimental, las sombras y el mapa del monitor. El mapa de 1024 × 512 se reconstruye a partir de cajas, nodos de texto e iconos del panel real al cambiar el pedido o el tamaño. Es una representación de los elementos gráficos actuales. Si agregas imágenes u otros controles, amplía también `drawScreen`.
* [Scene.tsx](../src/scene/Scene.tsx) contiene las dos curvas de cámara, el ajuste al rectángulo del pedido y la proyección de sus cuatro esquinas. El fotograma estático sale del mismo canvas, sin textos ni controles superpuestos.

## Sustituir el personaje

1. Conserva una copia de los originales. Utiliza un GLB 2.0 autocontenido con esqueleto, pesos, metros, Y arriba y personaje mirando a +Z en Three.js. Revisa las muñecas sobre las teclas y los pies sobre el suelo. La cabeza de referencia pivota a 1,14 m de altura. No incorpores el escritorio al personaje.
2. Cambia `avatarUrl` en [avatar.config.ts](../src/scene/avatar.config.ts) o reemplaza `public/models/johan.glb`. Configura ahí los alias de cada control y acción. La consola de desarrollo registra huesos, clips y morph targets disponibles. El archivo entregado usa huesos faciales, con cero morph targets. Si un modelo nuevo usa morphs, incluye sus curvas en los clips o adapta el controlador facial. El movimiento de los iris está calibrado para los planos de estos ojos.
3. Separa las pistas por zona. La vista al puntero se compone encima de la pose de ese fotograma, después del único avance del mixer. El teclado usa la fase de `Typing`. Ajusta la tabla de digitación de `Keyboard` si retocas el ritmo. Al exportar manualmente hornea IK y restricciones que no viajen en glTF y excluye `DePie`. El rig entregado usa claves directas, sin restricciones externas.
4. Mantén el GLB estándar para Godot. Para una variante comprimida habilita primero el decodificador correspondiente en `useGLTF` y repite las pruebas de carga y animación. Ejecuta `npm run preview:art` con Vite encendido tras cada cambio visual.

## Alternativa opcional con Meshy o Rodin

El siguiente texto se conserva para una generación manual independiente. No se envió a ningún proveedor.

> Create one original, full-body, stylized adult male software engineer for a cinematic interactive web portfolio. Slightly oversized expressive head, warm attentive eyes, distinct eyebrows, short dark sculpted hair with a clean silhouette, relaxed closed mouth. Tailored graphite zip jacket with a narrow cobalt seam, ivory crew-neck shirt, charcoal trousers, simple sneakers. Softly sculpted facial planes, believable adult anatomy, clean shapes, matte fabric, subtle skin roughness. Front-facing neutral A-pose, arms separated from torso, legs apart, open hands with five distinct fingers each. Both feet visible and flat. Neutral even lighting. One character only. No chair, desk, laptop, headphones, scenery, pedestal, text, logos, baked shadows or floating objects. Designed for skeletal rigging and close-up facial animation.

Genera el cuerpo de pie y separado de los muebles. Si la cuenta de Meshy ofrece **Animate → Rig → Humanoid**, revisa los marcadores y la flexión de codos antes de exportar. Si la malla es estática, completa el rig en Blender. Mixamo también puede aportar movimiento corporal. Adapta cada clip al esqueleto final y añade controles faciales donde falten. Coloca el emblema después del modelado. Registra la procedencia, los términos de la licencia y los créditos de cada recurso incorporado.

## Uso en Godot

Copia el GLB a la carpeta de un proyecto Godot 4 y espera la importación. Abre la escena importada como heredada, localiza `Skeleton3D` y `AnimationPlayer` y reproduce las cinco animaciones. Activa el bucle en `Idle` y `Typing` desde las opciones de importación de animaciones. Para combinarlas usa un `AnimationTree` con filtros de huesos por zona. Conserva el color por vértice como albedo.

La prueba de consola en Godot 4.5.1 encontró 10 mallas, 34 superficies con material, 32 huesos y la cabeza a 1,14 m. El importador expone 18 pistas por clip mientras que el GLB almacena solo los canales animados de cada acción. Se comprobó cambio de pose en las cinco. El estudio, la iluminación, el seguimiento del puntero y el panel HTML pertenecen al navegador. La prueba sin ventana no evalúa el aspecto bajo las luces de otro proyecto.
