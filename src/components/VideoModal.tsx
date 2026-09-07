import React from 'react';
import { X, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  title: string;
}

export default function VideoModal({ isOpen, onClose, videoUrl, title }: VideoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-quantum-card border border-quantum-border rounded-3xl w-full max-w-4xl overflow-hidden flex flex-col shadow-2xl relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/50">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-neon-cyan" />
                <h3 className="text-sm font-bold text-white">{title}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Video Container (16:9 Aspect Ratio) */}
            <div 
              className="relative w-full pt-[56.25%] bg-black select-none"
              onContextMenu={(e) => e.preventDefault()}
            >
              {videoUrl ? (
                <>
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={`${videoUrl}${videoUrl.includes('?') ? '&' : '?'}rel=0&modestbranding=1&fs=1&iv_load_policy=3&playsinline=1`}
                    title={title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                  {/* Protective Shields to block YouTube external links and Share button while preserving center click and bottom fullscreen */}
                  <div 
                    className="absolute top-0 right-0 w-28 h-14 z-10 cursor-default"
                    onClick={(e) => e.stopPropagation()}
                    aria-hidden="true"
                  />
                  <div 
                    className="absolute top-0 left-0 w-52 h-14 z-10 cursor-default"
                    onClick={(e) => e.stopPropagation()}
                    aria-hidden="true"
                  />
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-white">
                  Carregando vídeo...
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
