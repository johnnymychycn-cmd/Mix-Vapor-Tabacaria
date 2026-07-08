import React, { useState } from "react";
import { X, Send, CreditCard, QrCode, Sparkles, CheckCircle } from "lucide-react";
import { Product, OrderItem } from "../types";
import { motion } from "motion/react";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: { product: Product; selectedFlavor: string; quantity: number }[];
  clearCart: () => void;
  couponDiscount: { code: string; type: 'percentage' | 'fixed'; value: number } | null;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  clearCart,
  couponDiscount
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'mercadopago' | 'card'>("pix");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState<any | null>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  let discount = 0;
  if (couponDiscount) {
    if (couponDiscount.type === 'percentage') {
      discount = (subtotal * couponDiscount.value) / 100;
    } else {
      discount = couponDiscount.value;
    }
  }
  const total = Math.max(0, subtotal - discount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone || !address) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    setIsSubmitting(true);

    const items: OrderItem[] = cartItems.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      brand: item.product.brand,
      flavor: item.selectedFlavor,
      quantity: item.quantity,
      price: item.product.price
    }));

    const orderData = {
      customerName,
      phone,
      address,
      items,
      total,
      paymentMethod
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
      });
      
      if (response.ok) {
        const order = await response.json();
        setOrderCompleted(order);
        clearCart();
        
        // Formulate WhatsApp Message
        const shopPhone = "5566997161155"; // (66) 99716-1155 in international format
        let messageText = `*NOVO PEDIDO - MIX VAPOR TABACARIA*\n\n`;
        messageText += `*Cliente:* ${customerName}\n`;
        messageText += `*Telefone:* ${phone}\n`;
        messageText += `*Endereço:* ${address}\n\n`;
        messageText += `*ITENS DO PEDIDO:*\n`;
        
        items.forEach(item => {
          messageText += `• ${item.name} (${item.brand}) - Sabor: *${item.flavor}* x${item.quantity} (R$ ${item.price.toFixed(2)}/un)\n`;
        });
        
        messageText += `\n*Subtotal:* R$ ${subtotal.toFixed(2)}\n`;
        if (discount > 0) {
          messageText += `*Desconto:* R$ ${discount.toFixed(2)} (${couponDiscount?.code})\n`;
        }
        messageText += `*TOTAL:* R$ ${total.toFixed(2)}\n`;
        messageText += `*Forma de Pagamento:* ${paymentMethod.toUpperCase()}\n\n`;
        messageText += `_Olá, acabei de realizar o meu pedido pelo site e gostaria de combinar a entrega/pagamento!_`;

        const encodedMessage = encodeURIComponent(messageText);
        const whatsappUrl = `https://wa.me/${shopPhone}?text=${encodedMessage}`;
        
        // Open WhatsApp link
        setTimeout(() => {
          window.open(whatsappUrl, "_blank");
        }, 1500);

      } else {
        alert("Ocorreu um erro ao processar o seu pedido.");
      }
    } catch (error) {
      console.error("Checkout submit error:", error);
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate a random Pix key simulation
  const randomPixKey = "00020101021126580014br.gov.bcb.pix0136mixvapor669971611555204000053039865802BR5915MIX_VAPOR_TABAC6005SINOP62070503***6304" + Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-neutral-900 border border-amber-500/20 rounded-xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] gold-glow"
      >
        <div className="flex justify-between items-center p-4 border-b border-neutral-800">
          <h2 className="text-xl font-display font-bold text-amber-500 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Finalizar Compra
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderCompleted ? (
          <div className="p-8 text-center flex-1 overflow-y-auto">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-400">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-display font-bold text-white mb-2">Pedido Recebido!</h3>
            <p className="text-amber-500 font-mono text-sm mb-4">Código: {orderCompleted.id}</p>
            <p className="text-neutral-300 text-sm mb-6 leading-relaxed">
              O seu pedido foi enviado para o nosso painel. Estamos te redirecionando para o WhatsApp do suporte 
              <span className="text-amber-400 font-medium"> (66) 99716-1155 </span> para confirmar sua entrega e concluir o pagamento.
            </p>

            {paymentMethod === 'pix' && (
              <div className="bg-neutral-950 p-4 border border-amber-500/10 rounded-lg mb-6 max-w-sm mx-auto text-left">
                <div className="flex items-center gap-2 mb-2">
                  <QrCode className="w-5 h-5 text-amber-500" />
                  <span className="text-white text-xs font-bold uppercase tracking-wider">Simulador de Pix Copia e Cola</span>
                </div>
                <p className="text-neutral-400 text-xs mb-3">Escaneie o QR Code ou copie o código Pix abaixo para pagar:</p>
                
                <div className="w-36 h-36 bg-white p-2 rounded mx-auto mb-4 flex items-center justify-center">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(randomPixKey)}`} 
                    alt="Pix QR Code" 
                    className="w-full h-full"
                  />
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-2 rounded flex items-center justify-between text-xs font-mono select-all overflow-hidden whitespace-nowrap text-amber-300">
                  <span className="truncate mr-2">{randomPixKey}</span>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(randomPixKey);
                      alert("Chave Pix Copia e Cola copiada para a área de transferência!");
                    }}
                    className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-sans font-bold rounded text-[10px] uppercase transition-colors"
                  >
                    Copiar
                  </button>
                </div>
                <div className="text-center mt-3">
                  <p className="text-[11px] text-neutral-500">Valor do Pix: <span className="text-white font-bold">R$ {total.toFixed(2)}</span></p>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                const shopPhone = "5566997161155";
                let messageText = `*Olá! Gostaria de falar sobre o meu Pedido ${orderCompleted.id}*`;
                window.open(`https://wa.me/${shopPhone}?text=${encodeURIComponent(messageText)}`, "_blank");
              }}
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 mx-auto w-full"
            >
              <Send className="w-5 h-5" />
              Abrir WhatsApp Manualmente
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="bg-neutral-950/40 border border-neutral-800 p-3 rounded-lg">
              <span className="text-neutral-400 text-xs uppercase tracking-wider font-bold">Resumo do Pedido</span>
              <div className="mt-2 space-y-1.5 text-xs">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-neutral-300">
                    <span>{item.product.name} ({item.selectedFlavor}) x{item.quantity}</span>
                    <span className="text-white">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <hr className="border-neutral-800 my-2" />
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-medium">
                    <span>Desconto ({couponDiscount?.code})</span>
                    <span>- R$ {discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-amber-500 font-bold pt-1">
                  <span>Total</span>
                  <span>R$ {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Seu Nome *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">WhatsApp Telefone *</label>
                <input
                  type="tel"
                  required
                  placeholder="Ex: (66) 99716-1155"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">Endereço de Entrega (Sinop - MT) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Rua, número, bairro, complemento e pontos de referência"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">Forma de Pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("pix")}
                    className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === "pix"
                        ? "border-amber-500 bg-amber-500/10 text-amber-500"
                        : "border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700 hover:text-white"
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    Pix (Desconto)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("mercadopago")}
                    className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === "mercadopago"
                        ? "border-amber-500 bg-amber-500/10 text-amber-500"
                        : "border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700 hover:text-white"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    Mercado Pago
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === "card"
                        ? "border-amber-500 bg-amber-500/10 text-amber-500"
                        : "border-neutral-800 bg-neutral-950 text-neutral-400 hover:border-neutral-700 hover:text-white"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    Cartão Débito/Crédito
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 mt-2 bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 hover:from-amber-600 hover:to-amber-700 font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm"
            >
              {isSubmitting ? "Processando Pedido..." : "Finalizar Pedido via WhatsApp"}
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
