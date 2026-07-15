// netlify/functions/confirm-payment.js
//
// Flow llama a esta URL por POST cuando el pago se confirma (parámetro
// urlConfirmation en create-payment.js). Aquí se consulta el estado real
// del pago con payment/getStatus (nunca confiar solo en el aviso).
//
// Requiere las mismas variables de entorno que create-payment.js.

const crypto = require('crypto');

function signParams(params, secretKey) {
  const keys = Object.keys(params).sort();
  const toSign = keys.map((k) => k + params[k]).join('');
  return crypto.createHmac('sha256', secretKey).update(toSign).digest('hex');
}

exports.handler = async (event) => {
  try {
    const body = new URLSearchParams(event.body);
    const token = body.get('token');
    if (!token) return { statusCode: 400, body: 'Falta token' };

    const { FLOW_API_KEY, FLOW_SECRET_KEY, FLOW_API_URL } = process.env;

    const params = { apiKey: FLOW_API_KEY, token };
    params.s = signParams(params, FLOW_SECRET_KEY);

    const statusRes = await fetch(
      `${FLOW_API_URL}/payment/getStatus?${new URLSearchParams(params).toString()}`
    );
    const status = await statusRes.json();

    // status.status: 1 pendiente, 2 pagada, 3 rechazada, 4 anulada
    if (status.status === 2) {
      // TODO (v2): marcar el pedido como pagado en Supabase usando
      // status.commerceOrder / status.flowOrder, y disparar notificación
      // (correo o WhatsApp) al dueño de LÁSARO con el detalle del pedido.
      console.log('Pago confirmado:', status.commerceOrder);
    }

    return { statusCode: 200, body: 'OK' };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: 'Error' };
  }
};
