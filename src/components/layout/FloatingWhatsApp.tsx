import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../services/whatsappService';

export const FloatingWhatsApp: React.FC = () => {
  const { settings } = useStore();

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `¡Hola! Estoy visitando ${settings.storeName} y me gustaría recibir asesoría personalizada sobre los productos Natura.`
  );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Atención personalizada por WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5a] text-white pl-3.5 pr-4 py-3 rounded-full shadow-soft-lg transition-all hover:scale-105"
    >
      <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
        <MessageCircle className="w-5 h-5 fill-current" />
      </div>
      <div className="flex flex-col text-left leading-tight">
        <span className="text-[10px] uppercase tracking-wider font-semibold opacity-90">
          Asesoría Natura
        </span>
        <span className="text-xs font-bold">Escríbenos por WhatsApp</span>
      </div>
    </a>
  );
};
