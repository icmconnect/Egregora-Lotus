import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, Save, Image as ImageIcon } from 'lucide-react';
import { uploadImage } from '../lib/uploadImage';

export interface Meditation {
  id: string;
  title: string;
  description: string;
  cover: string;
  embedUrl: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  meditation: Meditation | null;
  onSave: (med: Meditation) => Promise<void>;
}

export default function SpotifyMeditationModal({ isOpen, onClose, meditation, onSave }: Props) {
  const [form, setForm] = useState<Meditation>(
    meditation || {
      id: crypto.randomUUID(),
      title: '',
      description: '',
      cover: '',
      embedUrl: '',
    }
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (meditation) {
      setForm(meditation);
    } else {
      setForm({
        id: crypto.randomUUID(),
        title: '',
        description: '',
        cover: '',
        embedUrl: '',
      });
    }
  }, [meditation, isOpen]);

  const handleCoverUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione um arquivo de imagem válido (JPG, PNG, WEBP).');
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file, { folder: 'spotify-covers', filename: form.id });
      setForm((prev) => ({ ...prev, cover: url }));
    } catch (err: any) {
      console.error('Erro upload:', err);
      alert(err?.message || 'Falha ao subir a imagem. Verifique se o Firebase Storage está ativo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.title || !form.embedUrl) {
      alert('Preencha ao menos o Título e a URL do Spotify.');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err: any) {
      console.error('Erro ao salvar meditação:', err);
      alert(err?.message || 'Falha ao salvar a meditação.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 max-w-lg w-full shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-text-main text-base">
            {meditation ? 'Editar Meditação' : 'Nova Meditação'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-overlay-soft text-text-muted hover:text-text-main transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Título */}
        <label className="block text-xs font-bold uppercase text-text-muted mb-1">Título</label>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Ex: Alinhamento Quântico Matinal"
          className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main mb-3 focus:outline-none focus:border-gold-amber/50"
        />

        {/* Descrição */}
        <label className="block text-xs font-bold uppercase text-text-muted mb-1">Descrição</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          placeholder="Ex: Conecte-se com o campo unificado e acalme as ondas cerebrais..."
          className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main mb-3 focus:outline-none focus:border-gold-amber/50 resize-none"
        />

        {/* URL do Spotify */}
        <label className="block text-xs font-bold uppercase text-text-muted mb-1">
          URL do Spotify (embed do episódio)
        </label>
        <input
          value={form.embedUrl}
          onChange={(e) => setForm({ ...form, embedUrl: e.target.value })}
          placeholder="https://open.spotify.com/embed/episode/..."
          className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main mb-3 font-mono text-xs focus:outline-none focus:border-gold-amber/50"
        />

        {/* Capa — upload do PC ou URL */}
        <label className="block text-xs font-bold uppercase text-text-muted mb-1">Capa (imagem)</label>
        <div className="flex items-center gap-3 mb-3">
          <div className="relative w-24 h-16 rounded-xl overflow-hidden bg-quantum-bg border border-quantum-border shrink-0 flex items-center justify-center">
            {form.cover ? (
              <img src={form.cover} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-text-muted text-[10px] flex flex-col items-center gap-1">
                <ImageIcon className="w-4 h-4 opacity-40" />
                <span>Sem capa</span>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])}
          />
          <div className="flex flex-col gap-1.5 flex-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-3 py-2 bg-gold-amber/10 hover:bg-gold-amber/20 border border-gold-amber/30 text-gold-amber text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Enviando...' : 'Escolher do PC'}
            </button>
            <input
              type="url"
              value={form.cover}
              onChange={(e) => setForm({ ...form, cover: e.target.value })}
              placeholder="Ou cole a URL da imagem..."
              className="w-full bg-quantum-bg border border-quantum-border rounded-lg px-2.5 py-1.5 text-xs text-text-main focus:outline-none focus:border-gold-amber/50"
            />
          </div>
        </div>
        <p className="text-[10px] text-text-muted mb-4">
          Recomendado: 1280x720px. Se deixar vazio, um gradiente padrão será exibido no card.
        </p>

        {/* Botões */}
        <div className="flex justify-end gap-2 pt-3 border-t border-quantum-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-text-muted hover:text-text-main transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.title || !form.embedUrl}
            className="px-4 py-2 bg-gold-amber text-quantum-bg text-xs font-bold rounded-xl flex items-center gap-2 disabled:opacity-50 hover:bg-gold-amber/90 transition-all cursor-pointer shadow-lg"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
