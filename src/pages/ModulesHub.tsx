import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Target, Brain, Zap } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function ModulesHub() {
  const navigate = useNavigate();
  const { user } = useAppContext();

  const modules = [
    { id: 1, title: 'Módulo 1: O Oráculo', description: 'Diagnóstico e fundações.', iconUrl: 'https://i.ibb.co/xqQLx35W/A-minimalist-line-art-illustration-of-a-human-brain-with-gol.jpg', FallbackIcon: Target, status: 'liberado' },
    { id: 2, title: 'Módulo 2: Metacognição', description: 'Desarmando padrões.', iconUrl: 'https://i.ibb.co/qLSztXkr/A-minimalist-sacred-geometry-illustration-of-concentric-toro.jpg', FallbackIcon: Brain, status: 'bloqueado' },
    { id: 3, title: 'Módulo 3: Identidade', description: 'Mapeando o Novo Eu.', iconUrl: 'https://i.ibb.co/0RWHsYdP/A-minimalist-line-art-illustration-of-a-human-silhouette-in.jpg', FallbackIcon: BookOpen, status: 'bloqueado' },
    { id: 4, title: 'Módulo 4: Meditações', description: 'Ancoragem Frequencial.', iconUrl: 'https://i.ibb.co/sp9N0JxT/A-minimalist-line-art-illustration-of-a-seated-meditating-fi.jpg', FallbackIcon: Zap, status: 'bloqueado' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">Módulos de Transformação</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((mod) => (
          <div key={mod.id} className="bg-quantum-card p-6 rounded-2xl border border-quantum-border">
            <div className="w-12 h-12 rounded-xl overflow-hidden mb-4 flex items-center justify-center bg-quantum-elevated border border-quantum-border">
              <img 
                src={mod.iconUrl} 
                alt={mod.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                  const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
              <mod.FallbackIcon className="w-6 h-6 text-gold-amber hidden" />
            </div>
            <h2 className="text-xl font-bold mb-2">{mod.title}</h2>
            <p className="text-text-muted mb-4">{mod.description}</p>
            <button
              onClick={() => navigate(`/app/modulo-${mod.id}`)}
              disabled={mod.status === 'bloqueado' && !user?.isAdmin}
              className={`w-full py-2 rounded-lg ${mod.status === 'bloqueado' && !user?.isAdmin ? 'bg-gray-500' : 'bg-gold-amber'} text-white`}
            >
              {mod.status === 'bloqueado' && !user?.isAdmin ? 'Bloqueado' : 'Acessar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
