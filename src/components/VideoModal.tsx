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
        <QuantumVideoPlayer videoUrl={videoUrl} title={title} onClose={onClose} />
      </div>
    </div>
  );
}
