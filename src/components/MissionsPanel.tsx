import React from 'react';
import { useMissions } from '../context/MissionsContext';
import { CheckCircle, Circle, Star, Zap } from 'lucide-react';

export default function MissionsPanel() {
  const { missions, completeMission } = useMissions();

  const completedCount = missions.filter(m => m.completed).length;
  const total = missions.length;
  const progress = total > 0 ? (completedCount / total) * 100 : 0;

  return (
    <div className="bg-white/5 backdrop-blur-lg rounded-3xl p-6 border border-white/10 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-text-main flex items-center gap-2">
          <Zap className="text-gold-amber" size={24} />
          Missões do Dia
        </h2>
        <span className="text-sm text-text-muted">{completedCount}/{total} concluídas</span>
      </div>

      {/* Barra de progresso */}
      <div className="w-full bg-overlay-medium rounded-full h-2 mb-4">
        <div
          className="bg-gradient-to-r from-terracotta to-gold-amber h-2 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="space-y-3 flex-1 overflow-y-auto max-h-[300px] pr-2">
        {missions.map((mission) => (
          <li
            key={mission.id}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
              mission.completed
                ? 'bg-green-500/10 border border-green-500/20'
                : 'bg-white/5 hover:bg-white/10 border border-transparent'
            }`}
            onClick={() => completeMission(mission.id)}
          >
            {mission.completed ? (
              <CheckCircle className="text-green-400 shrink-0" size={24} />
            ) : (
              <Circle className="text-gray-500 shrink-0" size={24} />
            )}
            <div className="flex-1">
              <p className={`text-sm font-medium ${mission.completed ? 'text-green-300' : 'text-white'}`}>
                {mission.title}
              </p>
              <p className="text-xs text-gray-500">{mission.description}</p>
            </div>
            {!mission.completed && (
              <span className="flex items-center gap-1 text-xs text-gold-amber">
                <Star size={12} /> +{mission.xpReward}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
