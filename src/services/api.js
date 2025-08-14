import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080'
});

export const gameService = {
  // Fazer uma jogada contra o computador
  play: (move, playerName) => api.post('/game/play', { move, playerName }),
  
  // Fazer uma jogada PvP (Jogador vs Jogador)
  playPvP: (player1Name, player1Move, player2Name, player2Move) => 
    api.post('/game/play-pvp', { player1Name, player1Move, player2Name, player2Move }),
  
  // Obter histórico de jogadas vs computador
  getHistory: () => api.get('/game/history'),
  
  // Obter histórico de jogadas PvP
  getPvPHistory: () => api.get('/game/pvp-history')
};

export const playerService = {
  // Criar jogador
  createPlayer: (playerData) => api.post('/api/players', playerData),
  
  // Obter jogador específico
  getPlayer: (name) => api.get(`/api/players/${name}`),
  
  // Obter todos os jogadores
  getAllPlayers: () => api.get('/api/players'),
  
  // Deletar jogador
  deletePlayer: (name) => api.delete(`/api/players/${name}`)
};

export const statisticsService = {
  // Estatísticas de jogador específico
  getPlayerStatistics: (playerName) => api.get(`/api/statistics/players/${playerName}`),
  
  // Estatísticas gerais
  getGeneralStatistics: () => api.get('/api/statistics/general'),
  
  // Top jogadores por vitórias
  getTopPlayersByWins: (limit = 10) => api.get(`/api/statistics/top-players/wins?limit=${limit}`),
  
  // Top jogadores por taxa de vitória
  getTopPlayersByWinRate: (limit = 10, minGames = 5) => 
    api.get(`/api/statistics/top-players/win-rate?limit=${limit}&minGames=${minGames}`),
  
  // Estatísticas por período
  getStatisticsByDateRange: (startDate, endDate) => 
    api.get(`/api/statistics/date-range?startDate=${startDate}&endDate=${endDate}`),
  
  // Comparação entre jogadores
  getHeadToHeadStatistics: (player1, player2) => 
    api.get(`/api/statistics/head-to-head?player1=${player1}&player2=${player2}`),
  
  // Atividade recente
  getRecentActivity: (days = 7) => api.get(`/api/statistics/recent?days=${days}`)
};

export default api;