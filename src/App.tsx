import React, { useState, useMemo, useEffect } from 'react';
import { BarChart3, Users, Trophy, Globe, Calendar, Filter, SortDesc } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import axios from 'axios'; 
import { StatCard } from './StatCard';
import { CHART_COLORS, languageNames } from './data';
import { formatDate, getScoreColor } from './util';


function App() {
  const [players, setPlayers] = useState([]);
  const [languageFilter, setLanguageFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

 
  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const res = await axios.get('https://contagemapi-sable.vercel.app/historico');
        setPlayers(res.data);
      } catch (err) {
        console.error('Erro ao buscar jogadores:', err);
      }
    };

    fetchPlayers();
    const interval = setInterval(fetchPlayers, 5000);
    return () => clearInterval(interval);
  }, []);

 
  const stats = useMemo(() => {
    const totalPlayers = players.length;
    const totalScore = players.reduce((sum, player) => sum + Number(player.rank || 0), 0);
    const averageScore = totalPlayers ? Math.round(totalScore / totalPlayers) : 0;

    const languageDistribution = players.reduce((acc, player) => {
      acc[player.lingua] = (acc[player.lingua] || 0) + 1;
      return acc;
    }, {});

    const topLanguage = Object.keys(languageDistribution).reduce(
      (a, b) => (languageDistribution[a] > languageDistribution[b] ? a : b),
      Object.keys(languageDistribution)[0]
    );

    const highestScore = Math.max(...players.map(p => Number(p.rank || 0)));
    return {
      totalPlayers,
      averageScore,
      languageDistribution,
      topLanguage,
      highestScore ,
      chartData: Object.entries(languageDistribution).map(([lang, count]) => ({
        name: languageNames[lang],
        value: count,
        percentage: ((count / totalPlayers) * 100).toFixed(1)
      }))
    };
  }, [players]);

  // Filtros e ordenação
  const filteredAndSortedPlayers = useMemo(() => {
    let filtered = players;
    if (languageFilter !== 'all') {
      filtered = filtered.filter(player => player.lingua === languageFilter);
    }

    return filtered.sort((a, b) => {
      let aValue, bValue;
      switch (sortBy) {
        case 'score':
          aValue = a.rank;
          bValue = b.rank;
          break;
        case 'date':
        default:
          aValue = new Date(a.data);
          bValue = new Date(b.data);
          break;
      }
      if (sortOrder === 'asc') return aValue > bValue ? 1 : -1;
      return aValue < bValue ? 1 : -1;
    });
  }, [players, languageFilter, sortBy, sortOrder]);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.payload.name}</p>
          <p className="text-sm text-gray-600">
            {data.value} jogadores ({data.payload.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-red-600 shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Quiz Dashboard</h1>
            <p className="text-white mt-1">Histórico e estatísticas dos jogadores</p>
          </div>
          <div className="hidden md:flex items-center space-x-4 text-sm text-white">
            <Calendar className="h-4 w-4 mr-2" />
            Última atualização: {formatDate(new Date())}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total de Jogadores"
            value={stats.totalPlayers}
            subtitle="Jogos finalizados"
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Pontuação Média"
            value={stats.averageScore}
            subtitle="pontos por jogador"
            icon={BarChart3}
            color="green"
          />
          <StatCard
            title="Maior Pontuação"
            value={stats.highestScore}
            subtitle="recorde atual"
            icon={Trophy}
            color="orange"
          />
          <StatCard
            title="Idioma Favorito"
            value={languageNames[stats.topLanguage]}
            subtitle={`${stats.languageDistribution[stats.topLanguage]} jogadores`}
            icon={Globe}
            color="purple"
          />
        </div>

        {/* Distribuição por Idioma */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Gráfico de Pizza */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-blue-500" />
              Distribuição por Idioma
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {stats.chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value, entry) => (
                      <span style={{ color: entry.color, fontSize: '12px' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cards de Estatísticas por Idioma */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Globe className="h-5 w-5 mr-2 text-blue-500" />
              Detalhes por Idioma
            </h3>
            <div className="space-y-3">
              {stats.chartData.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center">
                    <div
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                    ></div>
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{item.value}</div>
                    <div className="text-sm text-gray-500">{item.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filtros e Controles */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Filter className="h-5 w-5 mr-2 text-blue-500" />
              Histórico de Jogadores
            </h3>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Filtro por Idioma */}
              <select
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">Todos os idiomas</option>
                {Object.entries(languageNames).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>

              {/* Ordenação */}
              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="date">Data</option>
                  <option value="score">Pontuação</option>
                  <option value="name">Nome</option>
                </select>

                <button
                  onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                >
                  <SortDesc
                    className={`h-4 w-4 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabela de Jogadores */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pontuação
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Idioma
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAndSortedPlayers.map((player) => (
                  <tr key={player.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(player.score)}`}>
                        {player.rank} pts
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(player.data)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        {languageNames[player.lingua]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredAndSortedPlayers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhum jogador encontrado com os filtros selecionados.</p>
            </div>
          )}
        </div>

        {languageFilter !== 'all' && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm">
              Exibindo {filteredAndSortedPlayers.length} jogador(es) que jogaram em {languageNames[languageFilter]}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
