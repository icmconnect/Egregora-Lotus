import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  ShieldAlert, 
  Zap, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  History, 
  Plus, 
  X, 
  Eye, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Settings
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { requestNotificationPermission, sendEchoTestNotification } from '../lib/notifications';
import { useNavigate } from 'react-router-dom';

export function EchoTestAlert() {
  const { state, updateEchoTest, recordEchoTestResponse } = useAppContext();
  const navigate = useNavigate();

  const echoTest = state.latestEchoTest;
  const [showHistory, setShowHistory] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Form states for custom/editing Echo Test
  const [editEgoPattern, setEditEgoPattern] = useState('');
  const [editCounterCommand, setEditCounterCommand] = useState('');
  const [editTimes, setEditTimes] = useState('09:00, 14:00, 20:00');

  // Strategic Automated Notification Check Loop
  useEffect(() => {
    if (!echoTest || !echoTest.active) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      const times = echoTest.scheduledTimes || ['09:00', '14:00', '20:00'];
      if (times.includes(currentTime)) {
        // Prevent duplicate notifications in same minute
        const lastNotified = echoTest.lastNotifiedAt ? new Date(echoTest.lastNotifiedAt) : null;
        if (!lastNotified || (now.getTime() - lastNotified.getTime()) > 60000) {
          sendEchoTestNotification(echoTest.egoResistancePattern, echoTest.counterAttackCommand);
          updateEchoTest({ ...echoTest, lastNotifiedAt: now.toISOString() });
        }
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [echoTest, updateEchoTest]);

  const handleTestPush = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      const sent = sendEchoTestNotification(
        echoTest?.egoResistancePattern || "Exemplo: O ego tentará adiar suas tarefas importantes...",
        echoTest?.counterAttackCommand || "Exemplo: Faça 3 minutos de respiração e aja em 5 segundos."
      );
      if (sent) {
        setFeedbackMsg('🔔 Notificação Push enviada com sucesso para o seu dispositivo!');
      } else {
        setFeedbackMsg('⚠️ Não foi possível enviar a notificação. Verifique se estão permitidas.');
      }
    }
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleRecord = (status: 'countered' | 'observed' | 'relapsed') => {
    recordEchoTestResponse(status);
    if (status === 'countered') {
      setFeedbackMsg('⚡ Excelente! Você colapsou a resistência do ego e ancorou a Nova Identidade!');
    } else if (status === 'observed') {
      setFeedbackMsg('👁️ Consciência ativada. O simples fato de observar sem julgar destrói o automatismo.');
    } else {
      setFeedbackMsg('⚠️ Sem julgamento. O aprendizado está em recalibrar a frequência imediatamente.');
    }
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const timesArray = editTimes.split(',').map(t => t.trim()).filter(Boolean);
    updateEchoTest({
      egoResistancePattern: editEgoPattern.trim(),
      counterAttackCommand: editCounterCommand.trim(),
      scheduledTimes: timesArray.length > 0 ? timesArray : ['09:00', '14:00', '20:00'],
      active: true,
    });
    setShowConfigModal(false);
    setFeedbackMsg('✅ Teste do Eco atualizado com novos alertas estratégicos!');
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const openEditModal = () => {
    setEditEgoPattern(echoTest?.egoResistancePattern || '');
    setEditCounterCommand(echoTest?.counterAttackCommand || '');
    setEditTimes(echoTest?.scheduledTimes?.join(', ') || '09:00, 14:00, 20:00');
    setShowConfigModal(true);
  };

  if (!echoTest || !echoTest.active) {
    return (
      <div className="bg-quantum-card border border-amber-500/30 rounded-3xl p-6 relative overflow-hidden shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 mt-1 md:mt-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-display font-bold text-amber-200 flex items-center gap-2">
                Diagnóstico Provável da Crença Limitante
              </h3>
              <p className="text-xs md:text-sm text-text-muted mt-1 leading-relaxed">
                Consulte o Oráculo quântico para compreensão de qual crença determina sua realidade. Ou Cadastre no Manual.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
            <button
              onClick={() => navigate('/app/oraculo')}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-90 text-black font-semibold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Consultar Oráculo
            </button>
            <button
              onClick={openEditModal}
              className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white font-medium text-xs rounded-xl border border-white/10 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Criar Manual
            </button>
          </div>
        </div>

        {/* Modal for creating custom Echo Test */}
        {showConfigModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-quantum-card border border-amber-500/40 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
              <button 
                onClick={() => setShowConfigModal(false)}
                className="absolute top-4 right-4 text-text-muted hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-xl font-display font-bold text-amber-200 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
                Configurar Teste do Eco
              </h3>
              <p className="text-xs text-text-muted">
                Defina a resistência do ego prevista e o comando consciente de resposta.
              </p>

              <form onSubmit={handleSaveConfig} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">
                    Padrão de Autossabotagem/Resistência Previsto
                  </label>
                  <textarea
                    required
                    value={editEgoPattern}
                    onChange={(e) => setEditEgoPattern(e.target.value)}
                    placeholder="Ex: Vontade incontrolável de adiar a tarefa importante às 15h..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500 h-20 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">
                    Comando / Ação de Contra-Ataque Consciente
                  </label>
                  <textarea
                    required
                    value={editCounterCommand}
                    onChange={(e) => setEditCounterCommand(e.target.value)}
                    placeholder="Ex: Ler o Decreto da Nova Identidade em voz alta e fazer 5 segundos de ação imediata."
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500 h-20 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">
                    Horários Estratégicos dos Alertas (separados por vírgula)
                  </label>
                  <input
                    type="text"
                    value={editTimes}
                    onChange={(e) => setEditTimes(e.target.value)}
                    placeholder="09:00, 14:00, 20:00"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20"
                  >
                    Salvar Alerta
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-950/40 via-quantum-card to-amber-900/20 border border-amber-500/40 rounded-3xl p-5 md:p-6 relative overflow-hidden shadow-[0_0_35px_rgba(245,158,11,0.12)] space-y-4">
      {/* Background Subtle Wave */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Badge & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
          </span>
          <h3 className="text-sm font-mono tracking-wider uppercase font-bold text-amber-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Alerta de Teste do Eco (Vigilância do Ego)
          </h3>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleTestPush}
            title="Disparar notificação de teste no navegador"
            className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Testar Push</span>
          </button>
          <button
            onClick={openEditModal}
            title="Editar horários e comandos"
            className="p-1.5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Alert Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Ego Resistance Pattern */}
        <div className="bg-black/40 border border-red-500/20 rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>Resistência do Ego Prevista:</span>
          </div>
          <p className="text-xs md:text-sm text-red-200/90 leading-relaxed font-sans">
            {echoTest.egoResistancePattern}
          </p>
        </div>

        {/* Counter-Attack Command */}
        <div className="bg-black/40 border border-emerald-500/20 rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Comando de Contra-Ataque Consciente:</span>
          </div>
          <p className="text-xs md:text-sm text-emerald-200/90 leading-relaxed font-sans font-medium">
            {echoTest.counterAttackCommand}
          </p>
        </div>
      </div>

      {/* Feedback Toast Banner */}
      {feedbackMsg && (
        <div className="bg-amber-500/20 border border-amber-500/40 text-amber-200 p-3 rounded-xl text-xs font-medium flex items-center justify-between animate-in fade-in">
          <span>{feedbackMsg}</span>
          <button onClick={() => setFeedbackMsg(null)} className="text-amber-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Interactive Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] text-text-muted font-mono flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Alertas em:
          </span>
          {(echoTest.scheduledTimes || ['09:00', '14:00', '20:00']).map((time, idx) => (
            <span 
              key={idx}
              className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-amber-300"
            >
              {time}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => handleRecord('countered')}
            className="flex-1 sm:flex-none px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Colapsei a Resistência (+XP)</span>
          </button>

          <button
            onClick={() => handleRecord('observed')}
            className="flex-1 sm:flex-none px-3 py-2 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-300" />
            <span>Observei o Padrão</span>
          </button>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className="px-2.5 py-2 bg-white/5 hover:bg-white/10 text-text-muted hover:text-white text-xs rounded-xl border border-white/10 transition-colors flex items-center gap-1 cursor-pointer"
            title="Ver Histórico de Reações"
          >
            <History className="w-3.5 h-3.5" />
            {showHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Response History List */}
      {showHistory && (
        <div className="pt-3 border-t border-amber-500/20 space-y-2 animate-in fade-in">
          <h4 className="text-xs font-mono uppercase font-bold text-amber-400 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            Histórico de Reações ao Teste do Eco ({echoTest.history?.length || 0})
          </h4>
          {(!echoTest.history || echoTest.history.length === 0) ? (
            <p className="text-xs text-text-muted italic">Nenhuma resposta registrada ainda hoje.</p>
          ) : (
            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
              {echoTest.history.map((log) => (
                <div key={log.id} className="bg-black/30 border border-white/5 p-2 rounded-xl text-xs flex items-center justify-between">
                  <span className="text-text-muted font-mono text-[10px]">
                    {new Date(log.timestamp).toLocaleString('pt-BR')}
                  </span>
                  <span className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                    log.status === 'countered' 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                      : log.status === 'observed'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-red-500/20 text-red-300 border border-red-500/30'
                  }`}>
                    {log.status === 'countered' && '⚡ Contra-Ataque Efetuado'}
                    {log.status === 'observed' && '👁️ Padrão Observado'}
                    {log.status === 'relapsed' && '⚠️ Recaída no Hábito'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Config Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-quantum-card border border-amber-500/40 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowConfigModal(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-display font-bold text-amber-200 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Editar Teste do Eco
            </h3>

            <form onSubmit={handleSaveConfig} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  Padrão de Autossabotagem/Resistência Previsto
                </label>
                <textarea
                  required
                  value={editEgoPattern}
                  onChange={(e) => setEditEgoPattern(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500 h-20 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  Comando / Ação de Contra-Ataque Consciente
                </label>
                <textarea
                  required
                  value={editCounterCommand}
                  onChange={(e) => setEditCounterCommand(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500 h-20 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">
                  Horários Estratégicos dos Alertas (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={editTimes}
                  onChange={(e) => setEditTimes(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-xs rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20"
                >
                  Atualizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
