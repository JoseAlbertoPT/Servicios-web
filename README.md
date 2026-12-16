# Servicios-web

Sitio web personal y portafolio de **Alberto Pérez**, desarrollador web freelance y estudiante de Licenciatura en Informática. Presenta servicios de desarrollo web, sistemas administrativos (ABM/CRUD), mantenimiento y soporte, junto con trayectoria, habilidades, casos de éxito y proyectos.

## Características

- **Página única (one-page)** con navegación por secciones: Sobre mí, Servicios, Trayectoria, Habilidades, Casos de éxito, Portafolio y Contacto.
- **Diseño responsivo** con menú móvil, encabezado que cambia al hacer scroll y resaltado de la sección activa.
- **Animaciones** de aparición, contadores animados y efectos al pasar el cursor; respetan `prefers-reduced-motion`.
- **Formulario de contacto en ventana modal** que prepara el mensaje y lo abre en WhatsApp o en Gmail (con respaldo `mailto:`). Incluye validación y un campo trampa (honeypot) contra bots.
- **Asistente de chat** basado en reglas (sin servicios externos): responde preguntas frecuentes, guía al visitante en una cotización de 3 pasos y lo dirige a WhatsApp. El historial se guarda en `sessionStorage`.
- **Eventos de analítica opcionales**: si la página tiene Google Analytics (`gtag`) o Google Tag Manager (`dataLayer`), el chat envía eventos; si no, no hace nada.

## Tecnologías

- HTML5 semántico
- CSS3 (variables, Grid, Flexbox, animaciones)
- JavaScript (vanilla, sin frameworks ni paso de compilación)
- Google Fonts: Sora, Inter y JetBrains Mono

## Estructura

```
Servicios-web/
├── index.html      # Contenido y estructura del sitio
├── css/
│   └── styles.css  # Estilos
├── js/
│   └── main.js     # Menú, animaciones, modal de contacto y chatbot
├── assets/
│   └── img/        # Imágenes de las tarjetas de servicios (WebP, 480 y 800 px)
└── package.json
```

## Uso local

No requiere instalación ni compilación. Basta con abrir `index.html` en el navegador, o servir la carpeta con cualquier servidor estático, por ejemplo:

```bash
npx serve .
# o
python -m http.server 8000
```

y visitar `http://localhost:8000` (o el puerto que indique el servidor).

> `package.json` declara `framer-motion`, pero el sitio actual no lo usa; no es necesario ejecutar `npm install`.

## Personalización

- **Datos de contacto**: en `js/main.js`, las constantes `CONTACT_WHATSAPP` y `CONTACT_EMAIL` (modal de contacto) y `WHATSAPP_NUMBER` (chatbot).
- **Chatbot**: en `js/main.js`, `PRICE_FROM` define un precio de referencia (en `null` no se muestra) y `LEAD_STEPS` las preguntas y opciones de la cotización.
- **Contenido**: textos, servicios, proyectos y casos de éxito se editan directamente en `index.html`.
- **Caché**: al cambiar CSS o JS, sube el número de versión en `index.html` (`styles.css?v=16`, `main.js?v=16`) para que los navegadores carguen la versión nueva.

## Despliegue

Al ser un sitio estático, se puede publicar en GitHub Pages, Netlify, Vercel o cualquier hosting que sirva archivos HTML.

## Autor

**José Alberto Pérez Torres** — [GitHub](https://github.com/JoseAlbertoPT)
