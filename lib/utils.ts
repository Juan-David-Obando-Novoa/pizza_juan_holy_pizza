
import { CartItem } from '../types';

export const generateWhatsAppLink = (items: CartItem[], total: number) => {
  const phoneNumber = "5491122334455"; 
  const baseUrl = "https://wa.me/";
  
  let message = "🥖 *NUEVO PEDIDO - HOLYPIZZA* 🥖\n";
  message += "_Artesanía al horno de leña_\n\n";
  message += "*Detalle del pedido:*\n";
  message += "---------------------------\n";
  
  items.forEach((item) => {
    message += `🔸 ${item.quantity}x ${item.name.toUpperCase()} ($${item.price * item.quantity})\n`;
  });
  
  message += "---------------------------\n";
  message += `⭐ *TOTAL A PAGAR: $${total}*\n\n`;
  message += "📍 *DIRECCIÓN:* [Completar aquí]\n";
  message += "🪵 *HORA DE ENTREGA:* Lo antes posible";

  const encodedMessage = encodeURIComponent(message);
  return `${baseUrl}${phoneNumber}?text=${encodedMessage}`;
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
  }).format(amount);
};
