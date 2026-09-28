import React from 'react';
import { X } from 'lucide-react';
import QuantumVideoPlayer from './QuantumVideoPlayer';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  title: string;
}

export default function VideoModal({ isOpen, onClose, videoUrl, title }: VideoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-quantum-card border border-quantum-border rounded-3xl p-4 md:p-8 max-w-4xl w-full shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-text-main text-base truncate">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <QuantumVideoPlayer videoUrl={videoUrl} title={title} />
      </div>
    </div>
  );
}
