// netlify/functions/create-payment.js
//
// Crea una orden de pago en Flow (payment/create) y devuelve la URL
// de checkout a la que el navegador del cliente debe ser redirigido.
//
// Requiere las variables de entorno (configúralas en Netlify:
// Site settings > Environment variables):
//   FLOW_API_KEY     -> tu apiKey de Flow (sandbox o producción)
//   FLOW_SECRET_KEY  -> tu secretKey de Flow
//   FLOW_API_URL     -> https://sandbox.flow.cl/api  (pruebas)
//                       https://www.flow.cl/api      (producción)
//   SITE_URL         -> URL pública de tu sitio, ej: https://lasaro.netlify.app

const crypto = require('crypto');

function signParams(params, secretKey) {
  const keys = Object.keys(params).sort();
  const toSign = keys.map((k) => k + params[k]).join('');
  return crypto.createHmac('sha256', secretKey).update(toSign).digest('hex');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { amount, email, subject, order, address } = JSON.parse(event.body);

    if (!amount || !email) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Faltan datos (amount, email)' }) };
    }

    const { FLOW_API_KEY, FLOW_SECRET_KEY, FLOW_API_URL, SITE_URL } = process.env;
    if (!FLOW_API_KEY || !FLOW_SECRET_KEY || !FLOW_API_URL || !SITE_URL) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Faltan variables de entorno de Flow en el servidor.' }),
      };
    }

    // Guardamos el detalle del pedido junto al commerceOrder para poder
    // recuperarlo cuando llegue la confirmación (ver confirm-payment.js).
    // Para el MVP lo codificamos en el propio commerceOrder; en una v2
    // conviene guardar el pedido en una base de datos (Supabase) y usar
    // aquí solo un ID corto.
    const commerceOrder = `LASARO-${Date.now()}`;

    const params = {
      apiKey: FLOW_API_KEY,
      commerceOrder,
      subject: subject || 'Pedido LÁSARO',
      currency: 'CLP',
      amount: Math.round(amount),
      email,
      urlConfirmation: `${SITE_URL}/.netlify/functions/confirm-payment`,
      urlReturn: `${SITE_URL}/pago-resultado.html`,
    };
    params.s = signParams(params, FLOW_SECRET_KEY);

    const body = new URLSearchParams(params).toString();

    const flowRes = await fetch(`${FLOW_API_URL}/payment/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    const data = await flowRes.json();

    if (!flowRes.ok || !data.url || !data.token) {
      return { statusCode: 502, body: JSON.stringify({ error: data.message || 'Error creando el pago en Flow' }) };
    }

    // TODO (v2): guardar `order` (el detalle de personalización de cada joya)
    // y `address` (comuna, calle, número, tipo de vivienda, indicaciones)
    // en Supabase asociado a commerceOrder/flowOrder, para poder verlo en un
    // panel de administración una vez que el pago se confirme.

    return {
      statusCode: 200,
      body: JSON.stringify({ url: `${data.url}?token=${data.token}` }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Error interno creando el pago.' }) };
  }
};
