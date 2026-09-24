import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Target, Brain, Zap } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function ModulesHub() {
  const navigate = useNavigate();
  const { user } = useAppContext();

  const modules = [
    { id: 1, title: 'Módulo 1: O Oráculo', description: 'Diagnóstico e fundações.', icon: Target, status: 'liberado' },
    { id: 2, title: 'Módulo 2: Metacognição', description: 'Desarmando padrões.', icon: Brain, status: 'bloqueado' },
    { id: 3, title: 'Módulo 3: Identidade', description: 'Mapeando o Novo Eu.', icon: BookOpen, status: 'bloqueado' },
    { id: 4, title: 'Módulo 4: Meditações', description: 'Ancoragem Frequencial.', icon: Zap, status: 'bloqueado' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">Módulos de Transformação</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((mod) => (
          <div key={mod.id} className="bg-quantum-card p-6 rounded-2xl border border-quantum-border">
            <mod.icon className="w-8 h-8 text-gold-amber mb-4" />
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
