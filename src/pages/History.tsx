import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { format, parseISO, subDays, isAfter } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Calendar, 
  Download, 
  FileSpreadsheet, 
  TrendingUp, 
  Activity, 
  Sparkles, 
  Search, 
  BarChart3, 
  Layers,
  Zap,
  Filter
} from 'lucide-react';
import BeliefMatrixGraph from '../components/BeliefMatrixGraph';
import BackButton from '../components/BackButton';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine, 
  CartesianGrid,
  Legend
} from 'recharts';

type TimeRange = '7d' | '30d' | '90d' | 'all';
type ChartType = 'coherence' | 'triad' | 'distribution';

export default function History() {
  const { state } = useAppContext();
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [chartType, setChartType] = useState<ChartType>('coherence');
  const [searchQuery, setSearchQuery] = useState('');

  // Sort check-ins chronologically (ascending for charts)
  const chronologicalCheckIns = useMemo(() => {
    return [...state.checkIns].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [state.checkIns]);

  // Filter check-ins by selected time range
  const filteredChronological = useMemo(() => {
    if (timeRange === 'all') return chronologicalCheckIns;
    
    const daysMap = { '7d': 7, '30d': 30, '90d': 90 };
    const cutoffDate = subDays(new Date(), daysMap[timeRange]);
    
    return chronologicalCheckIns.filter(c => {
      try {
        return isAfter(parseISO(c.date), cutoffDate);
      } catch {
        return true;
      }
    });
  }, [chronologicalCheckIns, timeRange]);

  // Descending list for timeline cards and search
  const sortedCheckInsDesc = useMemo(() => {
    return [...filteredChronological].reverse().filter(c => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        c.decision?.toLowerCase().includes(query) ||
        c.gratitude?.toLowerCase().includes(query) ||
        c.intentions?.toLowerCase().includes(query) ||
        c.coherence.toString().includes(query)
      );
    });
  }, [filteredChronological, searchQuery]);

  // Calculate Summary Statistics
  const stats = useMemo(() => {
    if (filteredChronological.length === 0) {
      return {
        avgCoherence: 0,
        peakCoherence: 0,
        avgP: 0,
        avgC: 0,
        avgS: 0,
        total: 0
      };
    }

    const totalCoherence = filteredChronological.reduce((sum, c) => sum + c.coherence, 0);
    const totalP = filteredChronological.reduce((sum, c) => sum + c.scoreP, 0);
    const totalC = filteredChronological.reduce((sum, c) => sum + c.scoreC, 0);
    const totalS = filteredChronological.reduce((sum, c) => sum + c.scoreS, 0);
    const peak = Math.max(...filteredChronological.map(c => c.coherence));

    return {
      avgCoherence: Math.round(totalCoherence / filteredChronological.length),
      peakCoherence: peak,
      avgP: (totalP / filteredChronological.length).toFixed(1),
      avgC: (totalC / filteredChronological.length).toFixed(1),
      avgS: (totalS / filteredChronological.length).toFixed(1),
      total: filteredChronological.length
    };
  }, [filteredChronological]);

  // Prepare Recharts formatted data
  const chartData = useMemo(() => {
    return filteredChronological.map((c) => {
      let dateLabel = '';
      try {
        dateLabel = format(parseISO(c.date), 'dd/MM', { locale: ptBR });
      } catch {
        dateLabel = 'Hoje';
      }

      return {
        id: c.id,
        rawDate: c.date,
        dateFormatted: dateLabel,
        coherence: c.coherence,
        scoreP: c.scoreP,
        scoreC: c.scoreC,
        scoreS: c.scoreS,
        decision: c.decision || '',
        gratitude: c.gratitude || '',
        intentions: c.intentions || ''
      };
    });
  }, [filteredChronological]);

  // Coherence Zone Distribution Data
  const distributionData = useMemo(() => {
    let low = 0; // 0 - 35%
    let mid = 0; // 36 - 70%
    let high = 0; // 71 - 100%

    filteredChronological.forEach(c => {
      if (c.coherence <= 35) low++;
      else if (c.coherence <= 70) mid++;
      else high++;
    });

    return [
      { name: 'Persona A (0-35%)', total: low, fill: 'var(--color-danger-red)' },
      { name: 'Transição (36-70%)', total: mid, fill: 'var(--color-terracotta)' },
      { name: 'Persona B (71-100%)', total: high, fill: 'var(--color-cyan-soft)' }
    ];
  }, [filteredChronological]);

  // Export to CSV
  const exportToCSV = () => {
    if (state.checkIns.length === 0) return;

    const headers = ['Data', 'Coerencia (%)', 'Pensamento (P)', 'Sentimento (C)', 'Sabedoria (S)', 'Acao Alinhada', 'Gratidao', 'Intencao'];
    const rows = state.checkIns.map(c => [
      `"${c.date}"`,
      c.coherence,
      c.scoreP,
      c.scoreC,
      c.scoreS,
      `"${(c.decision || '').replace(/"/g, '""')}"`,
      `"${(c.gratitude || '').replace(/"/g, '""')}"`,
      `"${(c.intentions || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `relatorio_frequencial_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export JSON Backup
  const exportToJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.checkIns, null, 2));
    const link = document.createElement('a');
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `backup_checkins_${format(new Date(), 'yyyy-MM-dd')}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto px-4 pb-16">
      <BackButton />
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-quantum-border pb-6">
        <div>
          <h1 className="text-2xl md:text-4xl font-display font-bold tracking-tight mb-2 text-text-main">
            Histórico & Evolução Frequencial
          </h1>
          <p className="text-text-muted text-sm md:text-base">
            Mapeie a evolução dos seus níveis de consciência, coerência quântica e a tríade P+C+S ao longo do tempo.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap print:hidden">
          <button 
            onClick={exportToCSV}
            className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Exportar dados para Excel/CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>CSV (Excel)</span>
          </button>

          <button 
            onClick={exportToJSON}
            className="px-4 py-2 bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-xl transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Download de Backup em JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button 
            onClick={() => window.print()}
            className="px-4 py-2 bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border rounded-xl transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-gold-amber" />
            <span>Imprimir PDF</span>
          </button>
        </div>
      </header>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 flex flex-col items-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-text-muted mb-1 font-semibold">Coerência Média</span>
          <div className="text-2xl font-display font-bold text-gold-amber">{stats.avgCoherence}%</div>
          <span className="text-[10px] text-text-muted mt-1">Geral no período</span>
        </div>

        <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 flex flex-col items-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-text-muted mb-1 font-semibold">Pico Frequencial</span>
          <div className="text-2xl font-display font-bold text-emerald-400">{stats.peakCoherence}%</div>
          <span className="text-[10px] text-emerald-300/60 mt-1">Recorde absoluto</span>
        </div>

        <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 flex flex-col items-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-cyan-soft mb-1 font-semibold">Pensamento (P)</span>
          <div className="text-2xl font-display font-bold text-cyan-soft">{stats.avgP}</div>
          <span className="text-[10px] text-text-muted mt-1">Média / 10</span>
        </div>

        <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 flex flex-col items-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-terracotta mb-1 font-semibold">Sentimento (C)</span>
          <div className="text-2xl font-display font-bold text-terracotta">{stats.avgC}</div>
          <span className="text-[10px] text-text-muted mt-1">Média / 10</span>
        </div>

        <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 flex flex-col items-center text-center">
          <span className="text-[10px] uppercase tracking-wider text-gold-amber mb-1 font-semibold">Sabedoria (S)</span>
          <div className="text-2xl font-display font-bold text-gold-amber">{stats.avgS}</div>
          <span className="text-[10px] text-text-muted mt-1">Média / 10</span>
        </div>

        <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 flex flex-col items-center text-center col-span-2 sm:col-span-1">
          <span className="text-[10px] uppercase tracking-wider text-text-muted mb-1 font-semibold">Check-ins</span>
          <div className="text-2xl font-display font-bold text-gold-amber">{stats.total}</div>
          <span className="text-[10px] text-text-muted mt-1">Registros no período</span>
        </div>
      </div>

      {/* Belief Matrix Nodes Graph */}
      <BeliefMatrixGraph />

      {/* Main Interactive Recharts Chart Panel */}
      <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 md:p-6 space-y-5">
        {/* Chart Controls Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-quantum-border pb-4">
          {/* Chart Type Selector */}
          <div className="flex p-1 bg-overlay-soft rounded-2xl border border-quantum-border w-full md:w-auto">
            <button
              onClick={() => setChartType('coherence')}
              className={`flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                chartType === 'coherence'
                  ? 'bg-overlay-medium text-text-main shadow-sm border border-quantum-border'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-cyan-soft" />
              <span>Evolução de Coerência</span>
            </button>

            <button
              onClick={() => setChartType('triad')}
              className={`flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                chartType === 'triad'
                  ? 'bg-overlay-medium text-text-main shadow-sm border border-quantum-border'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-terracotta" />
              <span>Tríade P+C+S</span>
            </button>

            <button
              onClick={() => setChartType('distribution')}
              className={`flex-1 md:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                chartType === 'distribution'
                  ? 'bg-overlay-medium text-text-main shadow-sm border border-quantum-border'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-gold-amber" />
              <span>Zonas de Consciência</span>
            </button>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-1.5 self-end md:self-auto bg-overlay-soft p-1 rounded-xl border border-quantum-border">
            <Filter className="w-3.5 h-3.5 text-text-muted ml-2 mr-1 hidden sm:inline" />
            {(['7d', '30d', '90d', 'all'] as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  timeRange === range
                    ? 'bg-gold-amber/20 text-gold-amber border border-gold-amber/40'
                    : 'text-text-muted hover:text-text-main'
                }`}
              >
                {range === 'all' ? 'Tudo' : range}
              </button>
            ))}
          </div>
        </div>

        {/* Recharts Canvas */}
        {chartData.length === 0 ? (
          <div className="py-16 text-center text-xs text-text-muted bg-overlay-soft rounded-2xl border border-quantum-border space-y-2">
            <Activity className="w-8 h-8 text-text-muted mx-auto" />
            <p className="font-semibold text-text-main">Nenhum registro encontrado para este período.</p>
            <p className="text-[11px] text-text-muted max-w-sm mx-auto">
              Realize check-ins diários na aba P+C+S para alimentar seu gráfico de evolução frequencial.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'coherence' ? (
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="coherenceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-cyan-soft)" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="var(--color-terracotta)" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-quantum-border)" />
                  <XAxis dataKey="dateFormatted" stroke="currentColor" className="text-text-muted/60" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="currentColor" className="text-text-muted/60" fontSize={11} tickLine={false} unit="%" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-quantum-card border border-quantum-border p-3.5 rounded-2xl text-xs space-y-1.5 shadow-2xl backdrop-blur-md">
                            <p className="font-bold text-text-main border-b border-quantum-border pb-1 flex items-center justify-between gap-4">
                              <span>{data.dateFormatted}</span>
                              <span className="text-cyan-soft">{data.coherence}% Coerência</span>
                            </p>
                            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-mono">
                              <span className="text-cyan-soft">P: {data.scoreP}/10</span>
                              <span className="text-terracotta">C: {data.scoreC}/10</span>
                              <span className="text-gold-amber">S: {data.scoreS}/10</span>
                            </div>
                            {data.decision && (
                              <p className="text-text-main text-[11px] italic pt-1 border-t border-quantum-border">
                                "{data.decision}"
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={35} stroke="var(--color-danger-red)" strokeDasharray="3 3" label={{ value: 'Zona A (0-35%)', fill: 'var(--color-danger-red)', fontSize: 10, position: 'insideBottomLeft' }} />
                  <ReferenceLine y={70} stroke="var(--color-success-green)" strokeDasharray="3 3" label={{ value: 'Zona B (70%+)', fill: 'var(--color-success-green)', fontSize: 10, position: 'insideTopLeft' }} />
                  <Area
                    type="monotone"
                    dataKey="coherence"
                    name="Coerência Quântica"
                    stroke="var(--color-cyan-soft)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#coherenceGrad)"
                  />
                </AreaChart>
              ) : chartType === 'triad' ? (
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-quantum-border)" />
                  <XAxis dataKey="dateFormatted" stroke="currentColor" className="text-text-muted/60" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 10]} stroke="currentColor" className="text-text-muted/60" fontSize={11} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-quantum-card border border-quantum-border p-3 rounded-xl text-xs space-y-1 shadow-xl">
                            <p className="font-bold text-text-main border-b border-quantum-border pb-1">{data.dateFormatted}</p>
                            <p className="text-cyan-soft">🧠 Pensamento (P): <strong>{data.scoreP}/10</strong></p>
                            <p className="text-terracotta">❤️ Sentimento (C): <strong>{data.scoreC}/10</strong></p>
                            <p className="text-gold-amber">⚡ Sabedoria (S): <strong>{data.scoreS}/10</strong></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                  <Bar dataKey="scoreP" name="Pensamento (P)" fill="var(--color-cyan-soft)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="scoreC" name="Sentimento (C)" fill="var(--color-terracotta)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="scoreS" name="Sabedoria (S)" fill="var(--color-gold-amber)" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart data={distributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--quantum-border)" />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-quantum-card border border-quantum-border p-3 rounded-xl text-xs font-bold text-text-main">
                            {data.name}: {data.total} check-in(s)
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="total" name="Total de Registros" radius={[6, 6, 0, 0]}>
                    {distributionData.map((entry, index) => (
                      <Bar key={`cell-${index}`} dataKey="total" fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Check-In Timeline List & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-display font-bold text-text-main flex items-center gap-2">
            <Zap className="w-5 h-5 text-gold-amber" />
            <span>Diário Temporal de Check-ins</span>
          </h2>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar intenções ou palavras..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-quantum-bg border border-quantum-border rounded-xl pl-9 pr-3 py-2 text-xs text-text-main focus:outline-none focus:border-gold-amber/50"
            />
          </div>
        </div>

        <div className="space-y-4">
          {sortedCheckInsDesc.length === 0 ? (
            <div className="text-center p-12 bg-overlay-soft border border-quantum-border rounded-3xl text-text-muted">
              <Calendar className="w-10 h-10 mx-auto mb-3 text-text-muted" />
              <p className="text-sm text-text-main">Nenhum registro encontrado para o filtro selecionado.</p>
            </div>
          ) : (
            sortedCheckInsDesc.map((checkin) => {
              let formattedDate = 'Data recente';
              try {
                formattedDate = format(parseISO(checkin.date), "dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR });
              } catch {
                formattedDate = 'Hoje';
              }

              return (
                <div 
                  key={checkin.id} 
                  className="bg-quantum-card border border-quantum-border hover:border-gold-amber/40 transition-all rounded-3xl p-5 md:p-6 flex flex-col md:flex-row gap-5 relative overflow-hidden"
                >
                  {/* Coherence & Triad Badge */}
                  <div className="flex-shrink-0 flex flex-col items-center justify-center w-full md:w-32 bg-overlay-soft rounded-2xl p-4 border border-quantum-border">
                    <div className="text-3xl font-display font-bold text-gold-amber mb-0.5">{checkin.coherence}%</div>
                    <div className="text-[10px] uppercase tracking-widest text-text-muted text-center font-semibold">Coerência</div>
                    
                    <div className="flex gap-2 mt-3 text-xs font-bold font-mono">
                      <span className="text-cyan-soft">P:{checkin.scoreP}</span>
                      <span className="text-terracotta">C:{checkin.scoreC}</span>
                      <span className="text-gold-amber">S:{checkin.scoreS}</span>
                    </div>
                  </div>

                  {/* Content Body */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-amber/70" />
                        <span>{formattedDate}</span>
                      </span>
                    </div>
                    
                    {checkin.decision && (
                      <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-terracotta mb-1">Ação Alinhada</h4>
                        <p className="text-text-main text-sm leading-relaxed">{checkin.decision}</p>
                      </div>
                    )}
                    
                    {checkin.gratitude && (
                      <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-gold-amber mb-1">Gratidão do Dia</h4>
                        <p className="text-text-main text-sm leading-relaxed">{checkin.gratitude}</p>
                      </div>
                    )}
                    
                    {checkin.intentions && (
                      <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-cyan-soft mb-1">Intenção</h4>
                        <p className="text-text-main text-sm leading-relaxed">{checkin.intentions}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
