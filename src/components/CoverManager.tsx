import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Image as ImageIcon, Upload, Check, AlertCircle, RefreshCw, Eye, Sparkles, Film } from 'lucide-react';
import { uploadImage } from '../lib/uploadImage';
import { updateVideoCover, subscribeVideoCovers } from '../lib/videoCovers';

interface CoverTarget {
  id: string;
  name: string;
  filename: string;
  description: string;
}

const TARGETS: CoverTarget[] = [
  { id: 'global', name: 'Capa Padrão (Global)', filename: 'capa-video.jpg', description: 'Usada como imagem principal para todas as aulas sem capa específica' },
  { id: 'aula1', name: 'Módulo 1 - Aula 1: O cérebro', filename: 'capa-aula-1.jpg', description: 'Capa específica para Módulo 1, Aula 1' },
  { id: 'aula2', name: 'Módulo 1 - Aula 2: Sistema Nervoso', filename: 'capa-aula-2.jpg', description: 'Capa específica para Módulo 1, Aula 2' },
  { id: 'aula3', name: 'Módulo 1 - Aula 3: Crenças Limitantes', filename: 'capa-aula-3.jpg', description: 'Capa específica para Módulo 1, Aula 3' },
  { id: 'aula4', name: 'Módulo 1 - Aula 4: Identidade e Emoção', filename: 'capa-aula-4.jpg', description: 'Capa específica para Módulo 1, Aula 4' },
  { id: 'aula5', name: 'Módulo 1 - Aula 5: Mente e Intenção', filename: 'capa-aula-5.jpg', description: 'Capa específica para Módulo 1, Aula 5' },
  { id: 'aula6', name: 'Módulo 1 - Aula 6: Lei da Atração', filename: 'capa-aula-6.jpg', description: 'Capa específica para Módulo 1, Aula 6' },
  { id: 'm2_aula1', name: 'Módulo 2 - Aula 1: Ressignificação e Matriz', filename: 'capa-aula-m2-1.jpg', description: 'Capa específica para Módulo 2, Aula 1' },
  { id: 'm2_aula2', name: 'Módulo 2 - Aula 2: Assinatura Eletromagnética', filename: 'capa-aula-m2-2.jpg', description: 'Capa específica para Módulo 2, Aula 2' },
  { id: 'm2_aula3', name: 'Módulo 2 - Aula 3: Ancoragem do Novo Eu', filename: 'capa-aula-m2-3.jpg', description: 'Capa específica para Módulo 2, Aula 3' },
  { id: 'med-1', name: 'Meditação 01: Limpeza dos Chakras', filename: 'capa-med-1.jpg', description: 'Capa específica para Meditação 1' },
  { id: 'med-2', name: 'Meditação 02: Desprogramação Celular', filename: 'capa-med-2.jpg', description: 'Capa específica para Meditação 2' },
  { id: 'med-3', name: 'Meditação 03: Campo Possibilidades', filename: 'capa-med-3.jpg', description: 'Capa específica para Meditação 3' },
  { id: 'med-4', name: 'Meditação 04: Recondicionar Mente', filename: 'capa-med-4.jpg', description: 'Capa específica para Meditação 4' },
  { id: 'med-5', name: 'Meditação 05: Centros de Energia', filename: 'capa-med-5.jpg', description: 'Capa específica para Meditação 5' },
  { id: 'med-6', name: 'Meditação 06: Acessando o Quantum', filename: 'capa-med-6.jpg', description: 'Capa específica para Meditação 6' },
];

export function CoverManager() {
  const [selectedTarget, setSelectedTarget] = useState<string>('global');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [refreshKey, setRefreshKey] = useState(Date.now());
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeVideoCovers((covers) => {
      setCustomCovers(covers);
    });
    return () => unsubscribe();
  }, []);

  const activeTarget = TARGETS.find(t => t.id === selectedTarget) || TARGETS[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Por favor, selecione um arquivo de imagem válido (JPG, PNG, WEBP).' });
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setBase64Data(result);
      setPreviewUrl(result);
      setMessage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Selecione ou tire uma foto antes de fazer o upload.' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const url = await uploadImage(selectedFile, {
        folder: 'video-covers',
        filename: `video-${activeTarget.id}`,
      });
      
      await setDoc(doc(db, 'app_config', 'video_covers'), {
        [activeTarget.filename]: url,
      }, { merge: true });

      await updateVideoCover(activeTarget.filename, url);
      if (activeTarget.id === 'global') {
        await updateVideoCover('capa-video.jpg', url);
      }

      setMessage({ type: 'success', text: `Capa salva e sincronizada na nuvem com sucesso para: ${activeTarget.name}! ✨` });
      setSelectedFile(null);
      setBase64Data(null);
      setPreviewUrl(null);
      setRefreshKey(Date.now());
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: any) {
      console.error('Erro no upload de capa:', err);
      setMessage({ type: 'error', text: err.message || 'Erro ao enviar imagem. Verifique sua conexão.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-quantum-card border border-quantum-border rounded-2xl p-5 md:p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-quantum-border pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-amber/10 border border-gold-amber/30 flex items-center justify-center text-gold-amber">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-text-main flex items-center gap-2">
                Gerenciador de Capas dos Vídeos
                <span className="text-xs bg-gold-amber/20 text-gold-amber px-2 py-0.5 rounded-full font-mono">Admin Móvel</span>
              </h2>
              <p className="text-xs md:text-sm text-text-muted">
                Envie fotos e ilustrações direto da galeria do seu celular para aplicar nos vídeos das aulas.
              </p>
            </div>
          </div>
          <button
            onClick={() => setRefreshKey(Date.now())}
            className="p-2 text-text-muted hover:text-gold-amber transition-colors rounded-lg bg-quantum-bg border border-quantum-border cursor-pointer"
            title="Atualizar miniaturas"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Target Selector */}
        <div className="space-y-2 mb-6">
          <label className="text-xs font-semibold uppercase tracking-wider text-gold-amber flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5" /> Escolha o destino da capa:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {TARGETS.map(t => {
              const isSelected = selectedTarget === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTarget(t.id);
                    setMessage(null);
                  }}
                  className={`text-left p-3 rounded-xl border text-xs transition-all flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-gold-amber/15 border-gold-amber text-text-main shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                      : 'bg-quantum-elevated border-quantum-border text-text-muted hover:border-text-muted/50 hover:text-text-main'
                  }`}
                >
                  <span className="font-bold flex items-center justify-between">
                    {t.name}
                    {isSelected && <Check className="w-3.5 h-3.5 text-gold-amber" />}
                  </span>
                  <span className="text-[11px] opacity-70 mt-1">{t.filename}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload & Preview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Action Box */}
          <div className="space-y-4">
            <div className="p-4 bg-quantum-elevated border border-quantum-border rounded-xl space-y-3">
              <h3 className="text-sm font-bold text-text-main flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold-amber" />
                Upload para: <span className="text-gold-amber">{activeTarget.name}</span>
              </h3>
              <p className="text-xs text-text-muted">
                {activeTarget.description}. O arquivo será salvo como <code className="text-gold-amber bg-overlay-soft px-1 py-0.5 rounded">{activeTarget.filename}</code>.
              </p>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="mobile-cover-upload"
              />

              <label
                htmlFor="mobile-cover-upload"
                className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-quantum-border hover:border-gold-amber/60 rounded-xl cursor-pointer bg-overlay-soft hover:bg-overlay-medium transition-all text-center group"
              >
                <Upload className="w-8 h-8 text-text-muted group-hover:text-gold-amber transition-colors mb-2" />
                <span className="text-sm font-bold text-text-main">Toque aqui para escolher foto</span>
                <span className="text-xs text-text-muted mt-1">Abra a galeria ou tire uma foto no celular</span>
                {selectedFile && (
                  <span className="text-xs text-gold-amber font-mono mt-2 bg-gold-amber/10 px-2 py-0.5 rounded border border-gold-amber/30">
                    Selecionado: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
                  </span>
                )}
              </label>

              <button
                onClick={handleUpload}
                disabled={uploading || !base64Data}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                  uploading || !base64Data
                    ? 'bg-quantum-border/50 text-text-muted cursor-not-allowed'
                    : 'bg-gold-amber text-quantum-bg hover:bg-gold-amber/90 cursor-pointer shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                }`}
              >
                {uploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Enviando imagem...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Salvar e Aplicar Capa
                  </>
                )}
              </button>
            </div>

            {/* Alert / Feedback message */}
            {message && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 animate-fadeIn ${
                  message.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}
              >
                {message.type === 'success' ? (
                  <Check className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}
          </div>

          {/* Live Preview Box */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-gold-amber" />
                {previewUrl ? 'Pré-visualização da Nova Imagem' : 'Capa Atualmente em Uso'}
              </span>
              <span className="text-[11px] text-text-muted font-mono">{activeTarget.filename}</span>
            </div>

            <div className="relative aspect-[3/4] max-h-[380px] w-full rounded-2xl overflow-hidden border border-quantum-border bg-overlay-soft flex items-center justify-center shadow-inner">
              <img
                src={previewUrl || customCovers[activeTarget.filename] || `/${activeTarget.filename}?t=${refreshKey}`}
                alt="Prévia da Capa"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // If specific target file not found, fallback to capa-video.jpg
                  const target = e.target as HTMLImageElement;
                  if (!target.src.includes('capa-video.jpg')) {
                    target.src = customCovers['capa-video.jpg'] || `/capa-video.jpg?t=${refreshKey}`;
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 text-white pointer-events-none">
                <p className="text-xs font-bold text-gold-amber drop-shadow">{activeTarget.name}</p>
                <p className="text-[11px] text-white/80 drop-shadow">Como os alunos verão nos cards</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
