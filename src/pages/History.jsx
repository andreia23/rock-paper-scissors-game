import { useEffect, useState } from 'react';
import {
  Container,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  Box,
  VStack,
  HStack,
  Input,
  Select,
  Button,
  FormControl,
  FormLabel,
  Card,
  CardBody,
  Badge
} from '@chakra-ui/react';
import { createStandaloneToast } from '@chakra-ui/toast';
import { gameService, playerService } from '../services/api';

const { toast } = createStandaloneToast();

const History = () => {
  const [history, setHistory] = useState([]);
  const [pvpHistory, setPvpHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [gameMode, setGameMode] = useState('all'); // all, vs-computer, vs-player

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyResponse, pvpHistoryResponse, playersResponse] = await Promise.all([
          gameService.getHistory(),
          gameService.getPvPHistory(),
          playerService.getAllPlayers()
        ]);
        
        setHistory(historyResponse.data);
        setPvpHistory(pvpHistoryResponse.data);
        setPlayers(playersResponse.data);
      } catch (error) {
        toast({
          title: 'Erro ao carregar dados',
          description: 'Não foi possível carregar o histórico e jogadores',
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top'
        });
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [history, pvpHistory, selectedPlayer, startDate, endDate, gameMode]);

  const applyFilters = () => {
    let allGames = [];

    // Combinar históricos baseado no modo selecionado
    if (gameMode === 'all' || gameMode === 'vs-computer') {
      const computerGames = history.map(game => ({
        ...game,
        gameType: 'vs-computer',
        opponent: 'Computador'
      }));
      allGames = [...allGames, ...computerGames];
    }

    if (gameMode === 'all' || gameMode === 'vs-player') {
      const playerGames = pvpHistory.map(game => ({
        ...game,
        gameType: 'vs-player',
        playerName: `${game.player1Name} vs ${game.player2Name}`,
        playerMove: game.player1Move,
        computerMove: game.player2Move,
        result: game.result === 'EMPATE' ? 'EMPATE' : 
                game.result === 'PLAYER1_WIN' ? `${game.player1Name} venceu` : 
                `${game.player2Name} venceu`
      }));
      allGames = [...allGames, ...playerGames];
    }

    // Ordenar por data (mais recente primeiro)
    allGames.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Filtro por jogador
    if (selectedPlayer) {
      allGames = allGames.filter(game => {
        if (game.gameType === 'vs-computer') {
          return game.playerName && game.playerName.includes(selectedPlayer);
        } else {
          return (game.player1Name && game.player1Name.includes(selectedPlayer)) ||
                 (game.player2Name && game.player2Name.includes(selectedPlayer));
        }
      });
    }

    // Filtro por data
    if (startDate && endDate) {
      allGames = allGames.filter(game => {
        const gameDate = new Date(game.timestamp);
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // Incluir o dia inteiro
        
        return gameDate >= start && gameDate <= end;
      });
    }

    setFilteredHistory(allGames);
  };

  const clearFilters = () => {
    setSelectedPlayer('');
    setStartDate('');
    setEndDate('');
    setGameMode('all');
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        throw new Error('Data inválida');
      }
      
      return new Intl.DateTimeFormat('pt-BR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'America/Sao_Paulo'
      }).format(date);
    } catch (error) {
      console.error('Erro ao formatar data:', error, dateString);
      return 'Data inválida';
    }
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={6} align="stretch">
        <Text fontSize="3xl" fontWeight="bold" textAlign="center">
          Histórico de Jogadas
        </Text>

        {/* Filtros */}
        <Card>
          <CardBody>
            <VStack spacing={4}>
              <Text fontSize="lg" fontWeight="semibold">Filtros</Text>
              
              <HStack spacing={4} wrap="wrap">
                <FormControl minW="180px">
                  <FormLabel>Modo de Jogo</FormLabel>
                  <Select
                    value={gameMode}
                    onChange={(e) => setGameMode(e.target.value)}
                  >
                    <option value="all">Todos os jogos</option>
                    <option value="vs-computer">vs Computador</option>
                    <option value="vs-player">vs Jogador</option>
                  </Select>
                </FormControl>

                <FormControl minW="200px">
                  <FormLabel>Jogador</FormLabel>
                  <Select
                    placeholder="Todos os jogadores"
                    value={selectedPlayer}
                    onChange={(e) => setSelectedPlayer(e.target.value)}
                  >
                    {players.map((player) => (
                      <option key={player.name} value={player.name}>
                        {player.name}
                      </option>
                    ))}
                  </Select>
                </FormControl>

                <FormControl minW="150px">
                  <FormLabel>Data Inicial</FormLabel>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </FormControl>

                <FormControl minW="150px">
                  <FormLabel>Data Final</FormLabel>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </FormControl>

                <Button 
                  colorScheme="gray" 
                  onClick={clearFilters}
                  alignSelf="end"
                >
                  Limpar Filtros
                </Button>
              </HStack>

              <Text fontSize="sm" color="gray.600">
                Mostrando {filteredHistory.length} de {history.length + pvpHistory.length} jogadas
              </Text>
            </VStack>
          </CardBody>
        </Card>

        {/* Tabela de histórico */}
        <Box overflowX="auto">
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Modo</Th>
                <Th>Jogadores</Th>
                <Th>Jogada 1</Th>
                <Th>Jogada 2</Th>
                <Th>Resultado</Th>
                <Th>Data</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filteredHistory.map((game, index) => (
                <Tr key={index}>
                  <Td>
                    <Badge colorScheme={game.gameType === 'vs-computer' ? 'blue' : 'purple'}>
                      {game.gameType === 'vs-computer' ? 'vs Computador' : 'vs Jogador'}
                    </Badge>
                  </Td>
                  <Td fontWeight="medium">
                    {game.gameType === 'vs-computer' 
                      ? `${game.playerName || 'Anônimo'} vs Computador`
                      : `${game.player1Name} vs ${game.player2Name}`
                    }
                  </Td>
                  <Td>{game.playerMove}</Td>
                  <Td>{game.computerMove}</Td>
                  <Td>
                    <Badge 
                      colorScheme={
                        game.result.includes('venceu') ? 'green' :
                        game.result === 'VITÓRIA' ? 'green' : 
                        game.result === 'DERROTA' ? 'red' : 'gray'
                      }
                    >
                      {game.result}
                    </Badge>
                  </Td>
                  <Td>{formatDate(game.timestamp)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>

          {filteredHistory.length === 0 && (
            <Box textAlign="center" py={8}>
              <Text color="gray.500">
                {history.length === 0 ? 
                  'Nenhuma jogada encontrada' : 
                  'Nenhuma jogada corresponde aos filtros aplicados'
                }
              </Text>
            </Box>
          )}
        </Box>
      </VStack>
    </Container>
  );
};

export default History;