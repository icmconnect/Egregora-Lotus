import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Download, 
  Share2, 
  Copy, 
  X, 
  Sparkles, 
  Check, 
  Palette, 
  Image as ImageIcon 
} from 'lucide-react';

interface Props {
  decreeText?: string;
  coherenceScore?: number;
  isOpen: boolean;
  onClose: () => void;
  personaB?: any;
}

export default function DecreeCardModal({ decreeText, coherenceScore, isOpen, onClose }: Props) {
  const { user, state } = useAppContext();
  const [copied, setCopied] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<'nebula' | 'gold' | 'cyan' | 'minimal'>('nebula');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeDecree = decreeText || state.personaB?.thoughts[0] || 'Eu sou o criador consciente e seguro da minha realidade de abundância.';
  const activeCoherence = coherenceScore || 85;
  const userName = user?.displayName || user?.email?.split('@')[0] || 'Praticante Quântico';
  const formattedDate = format(new Date(), "dd 'de' MMMM, yyyy", { locale: ptBR });

  // Draw the high-resolution decree card onto the canvas
  const drawCardOnCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas size (1080x1350 - Instagram story / portrait standard)
    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;

    // Theme Color Palettes
    let bgGradient: [string, string, string];
    let textColor = '#ffffff';
    let accentColor = '#00f2ff';
    let cardBorder = '#ffffff20';

    if (selectedTheme === 'nebula') {
      bgGradient = ['#0f051d', '#1d0b3a', '#05192d'];
      accentColor = '#00f2ff';
    } else if (selectedTheme === 'gold') {
      bgGradient = ['#1a1202', '#2a1f05', '#0f0a00'];
      accentColor = '#facc15';
    } else if (selectedTheme === 'cyan') {
      bgGradient = ['#021820', '#062d3a', '#010c12'];
      accentColor = '#38bdf8';
    } else {
      bgGradient = ['#0a0a0a', '#171717', '#050505'];
      accentColor = '#e2e8f0';
    }

    // 1. Draw Background Gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, bgGradient[0]);
    grad.addColorStop(0.5, bgGradient[1]);
    grad.addColorStop(1, bgGradient[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Subtle Quantum Circles/Glows
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, height / 2 - 100, 350, 0, Math.PI * 2);
    ctx.fillStyle = `${accentColor}10`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(width / 2, height / 2 - 100, 280, 0, Math.PI * 2);
    ctx.strokeStyle = `${accentColor}30`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // 3. Header Watermark
    ctx.fillStyle = `${textColor}80`;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Egrégora Lotus', width / 2, 120);

    ctx.fillStyle = accentColor;
    ctx.font = '22px sans-serif';
    ctx.fillText('MATRIZ DE RECODIFICAÇÃO QUÂNTICA', width / 2, 160);

    // 4. Coherence Badge
    const badgeY = 240;
    ctx.fillStyle = `${accentColor}20`;
    ctx.beginPath();
    ctx.roundRect(width / 2 - 180, badgeY - 35, 360, 70, 35);
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(`⚡ COERÊNCIA: ${activeCoherence}%`, width / 2, badgeY + 10);

    // 5. Decree Box Area
    const boxY = 380;
    const boxWidth = 920;
    const boxHeight = 650;
    const boxX = (width - boxWidth) / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 30);
    ctx.fill();
    ctx.strokeStyle = `${accentColor}40`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Quote Mark
    ctx.fillStyle = `${accentColor}30`;
    ctx.font = 'bold 120px Georgia, serif';
    ctx.fillText('“', boxX + 60, boxY + 120);

    // Render Wrapped Decree Text
    ctx.fillStyle = textColor;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';

    const words = activeDecree.split(' ');
    let line = '';
    let lineY = boxY + 220;
    const maxLineWidth = boxWidth - 140;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxLineWidth && n > 0) {
        ctx.fillText(line, width / 2, lineY);
        line = words[n] + ' ';
        lineY += 60;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, width / 2, lineY);

    // 6. Footer Details
    ctx.fillStyle = `${textColor}70`;
    ctx.font = '26px sans-serif';
    ctx.fillText(`Ancorado por ${userName}`, width / 2, height - 160);

    ctx.fillStyle = `${accentColor}90`;
    ctx.font = '22px sans-serif';
    ctx.fillText(formattedDate, width / 2, height - 110);
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(drawCardOnCanvas, 100);
    }
  }, [isOpen, selectedTheme, activeDecree, activeCoherence]);

  if (!isOpen) return null;

  // Download Card as PNG
  const downloadCardImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `decreto_quantico_${format(new Date(), 'yyyyMMdd')}.png`;
    link.href = dataUrl;
    link.click();
  };

  // Copy Formatted Text for WhatsApp
  const copyTextForWhatsApp = () => {
    const message = `✨ *DECRETO DO EU QUÂNTICO* ✨\n\n"${activeDecree}"\n\n⚡ Coerência: ${activeCoherence}%\n📅 ${formattedDate}\n\n*Egrégora Lotus*`;
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 relative shadow-2xl animate-in zoom-in-95 my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-main cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center space-y-1">
          <h3 className="text-xl font-display font-bold text-text-main flex items-center justify-center gap-2">
            <ImageIcon className="w-5 h-5 text-gold-amber" />
            <span>Card do Decreto Diário</span>
          </h3>
          <p className="text-xs text-text-muted">
            Gere uma imagem personalizada para ancorar e compartilhar seu decreto.
          </p>
        </div>

        {/* Theme Selector */}
        <div className="flex items-center justify-center gap-2 bg-overlay-soft p-1.5 rounded-2xl border border-quantum-border">
          {[
            { id: 'nebula', label: 'Nébula', color: '#00f2ff' },
            { id: 'gold', label: 'Dourado', color: '#facc15' },
            { id: 'cyan', label: 'Ciano', color: '#38bdf8' },
            { id: 'minimal', label: 'Prata', color: '#e2e8f0' },
          ].map((theme) => (
            <button
              key={theme.id}
              onClick={() => setSelectedTheme(theme.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedTheme === theme.id 
                  ? 'bg-overlay-medium text-text-main border border-quantum-border shadow-sm' 
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full inline-block mr-1.5" style={{ backgroundColor: theme.color }} />
              {theme.label}
            </button>
          ))}
        </div>

        {/* Hidden Canvas & Live Preview */}
        <div className="flex justify-center bg-overlay-strong rounded-2xl p-2 border border-quantum-border overflow-hidden">
          <canvas ref={canvasRef} className="w-full max-w-[320px] rounded-xl shadow-2xl" />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={downloadCardImage}
            className="py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Imagem PNG</span>
          </button>

          <button
            onClick={copyTextForWhatsApp}
            className="py-3 bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-gold-amber" />}
            <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
