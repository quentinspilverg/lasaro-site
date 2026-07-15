# LÁSARO — Tienda online

Sitio v1 (HTML/CSS/JS) con pago integrado vía **Flow**.

## Estructura

- `index.html`, `styles.css`, `script.js` — el sitio.
- `images/` — fotos reales de producto (ya mejoradas).
- `netlify/functions/create-payment.js` — crea la orden de pago en Flow.
- `netlify/functions/confirm-payment.js` — recibe la confirmación de Flow.
- `pago-resultado.html` — página a la que vuelve el cliente tras pagar.

## 1. Publicar en Netlify

1. Sube esta carpeta a un repositorio de GitHub.
2. En [netlify.com](https://netlify.com) → "Add new site" → "Import from Git" → elige el repo.
3. Build command: (vacío) — Publish directory: `.`
4. Netlify detecta automáticamente `netlify/functions` gracias a `netlify.toml`.

## 2. Crear tu cuenta Flow

1. Para pruebas: crea una cuenta en **sandbox.flow.cl** (no requiere datos reales).
2. Para producción: crea tu cuenta en **flow.cl** con tu RUT personal (no necesitas empresa formalizada).
3. Ve a "Mis datos" → "Integraciones" y copia tu **apiKey** y **secretKey**.

## 3. Configurar variables de entorno en Netlify

En tu sitio de Netlify: **Site configuration → Environment variables**, agrega:

| Variable | Valor |
|---|---|
| `FLOW_API_KEY` | tu apiKey de Flow |
| `FLOW_SECRET_KEY` | tu secretKey de Flow |
| `FLOW_API_URL` | `https://sandbox.flow.cl/api` (pruebas) o `https://www.flow.cl/api` (producción) |
| `SITE_URL` | la URL pública de tu sitio, ej. `https://lasaro.netlify.app` |

Después de agregarlas, vuelve a desplegar el sitio (Deploys → Trigger deploy).

## 4. Probar el pago

Con `FLOW_API_URL` en modo sandbox, agrega productos al carrito, haz clic en
"Enviar pedido por WhatsApp"... es decir, en el botón de pago del carrito, y
usa los datos de tarjeta de prueba que Flow entrega en su panel de sandbox.

Cuando todo funcione bien, cambia `FLOW_API_URL` a producción y usa tus
credenciales reales.

## 5. Pendiente para v2 (no crítico para lanzar)

- Guardar cada pedido (con las personalizaciones: fotos, textos, fuentes)
  en una base de datos (Supabase) en vez de solo en el navegador del
  cliente, para que puedas verlos en un panel de administración.
- Enviar automáticamente el detalle del pedido a tu WhatsApp o correo
  cuando Flow confirme el pago (hay un TODO marcado en
  `confirm-payment.js`).
- Reemplazar el número de WhatsApp de ejemplo (`56900000000`) en
  `index.html` por el tuyo.
