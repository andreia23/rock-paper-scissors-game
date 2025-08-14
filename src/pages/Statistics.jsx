import { useEffect, useState } from 'react';
import {
  Container,
  VStack,
  HStack,
  Text,
  Box,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Grid,
  GridItem,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Button,
  Select,
  Input,
  FormControl,
  FormLabel,
  Card,
  CardHeader,
  CardBody,
  Divider,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel
} from '@chakra-ui/react';
import { createStandaloneToast } from '@chakra-ui/toast';
import { statisticsService } from '../services/api';

const { toast } = createStandaloneToast();

const Statistics = () => {
  const [generalStats, setGeneralStats] = useState(null);
  const [topWinners, setTopWinners] = useState([]);
  const [topWinRate, setTopWinRate] = useState([]);
  const [recentActivity, setRecentActivity] = useState(null);
  const [dateRangeStats, setDateRangeStats] = useState(null);
  const [headToHeadStats, setHeadToHeadStats] = useState(null);
  
  // Filtros
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [player1, setPlayer1] = useState('');
  const [player2, setPlayer2] = useState('');
  const [recentDays, setRecentDays] = useState(7);

  useEffect(() => {
    fetchGeneralStatistics();
    fetchTopPlayers();
    fetchRecentActivity();
  }, []);

  const fetchGeneralStatistics = async () => {
    try {
      const response = await statisticsService.getGeneralStatistics();
      setGeneralStats(response.data);
    } catch (error) {
      toast({
        title: 'Erro ao carregar estatísticas gerais',
        description: 'Não foi possível carregar as estatísticas gerais',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const fetchTopPlayers = async () => {
    try {
      const [winsResponse, winRateResponse] = await Promise.all([
        statisticsService.getTopPlayersByWins(10),
        statisticsService.getTopPlayersByWinRate(10, 5)
      ]);
      
      setTopWinners(winsResponse.data);
      setTopWinRate(winRateResponse.data);
    } catch (error) {
      toast({
        title: 'Erro ao carregar rankings',
        description: 'Não foi possível carregar os rankings de jogadores',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const response = await statisticsService.getRecentActivity(recentDays);
      setRecentActivity(response.data);
    } catch (error) {
      toast({
        title: 'Erro ao carregar atividade recente',
        description: 'Não foi possível carregar a atividade recente',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const fetchDateRangeStats = async () => {
    if (!startDate || !endDate) {
      toast({
        title: 'Datas obrigatórias',
        description: 'Por favor, informe ambas as datas',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      return;
    }

    try {
      const response = await statisticsService.getStatisticsByDateRange(startDate, endDate);
      setDateRangeStats(response.data);
    } catch (error) {
      toast({
        title: 'Erro ao carregar estatísticas por período',
        description: 'Não foi possível carregar as estatísticas para o período informado',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const fetchHeadToHeadStats = async () => {
    if (!player1 || !player2) {
      toast({
        title: 'Jogadores obrigatórios',
        description: 'Por favor, informe ambos os jogadores',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      return;
    }

    try {
      const response = await statisticsService.getHeadToHeadStatistics(player1, player2);
      setHeadToHeadStats(response.data);
    } catch (error) {
      toast({
        title: 'Erro ao carregar comparação',
        description: 'Não foi possível carregar a comparação entre os jogadores',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const handleRecentDaysChange = (newDays) => {
    setRecentDays(newDays);
    // A atividade recente será recarregada automaticamente
    fetchRecentActivity();
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Text fontSize="3xl" fontWeight="bold" textAlign="center">
          Estatísticas do Jogo
        </Text>

        <Tabs>
          <TabList>
            <Tab>Visão Geral</Tab>
            <Tab>Rankings</Tab>
            <Tab>Por Período</Tab>
            <Tab>Comparação</Tab>
            <Tab>Atividade Recente</Tab>
          </TabList>

          <TabPanels>
            {/* Tab: Visão Geral */}
            <TabPanel>
              {generalStats && (
                <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
                  <Card>
                    <CardBody>
                      <Stat>
                        <StatLabel>Total de Jogos</StatLabel>
                        <StatNumber>{generalStats.totalGames}</StatNumber>
                      </Stat>
                    </CardBody>
                  </Card>
                  
                  <Card>
                    <CardBody>
                      <Stat>
                        <StatLabel>Total de Jogadores</StatLabel>
                        <StatNumber>{generalStats.totalPlayers}</StatNumber>
                      </Stat>
                    </CardBody>
                  </Card>
                  
                  <Card>
                    <CardBody>
                      <Stat>
                        <StatLabel>Vitórias de Jogadores</StatLabel>
                        <StatNumber color="green.500">{generalStats.playerWins}</StatNumber>
                        <StatHelpText>{((generalStats.playerWins / generalStats.totalGames) * 100).toFixed(1)}%</StatHelpText>
                      </Stat>
                    </CardBody>
                  </Card>
                  
                  <Card>
                    <CardBody>
                      <Stat>
                        <StatLabel>Vitórias do Computador</StatLabel>
                        <StatNumber color="red.500">{generalStats.computerWins}</StatNumber>
                        <StatHelpText>{((generalStats.computerWins / generalStats.totalGames) * 100).toFixed(1)}%</StatHelpText>
                      </Stat>
                    </CardBody>
                  </Card>
                  
                  <Card>
                    <CardBody>
                      <Stat>
                        <StatLabel>Empates</StatLabel>
                        <StatNumber color="gray.500">{generalStats.draws}</StatNumber>
                        <StatHelpText>{((generalStats.draws / generalStats.totalGames) * 100).toFixed(1)}%</StatHelpText>
                      </Stat>
                    </CardBody>
                  </Card>
                </Grid>
              )}
            </TabPanel>

            {/* Tab: Rankings */}
            <TabPanel>
              <Grid templateColumns="repeat(auto-fit, minmax(400px, 1fr))" gap={8}>
                <Card>
                  <CardHeader>
                    <Text fontSize="xl" fontWeight="bold">Top Jogadores por Vitórias</Text>
                  </CardHeader>
                  <CardBody>
                    <Table size="sm">
                      <Thead>
                        <Tr>
                          <Th>Posição</Th>
                          <Th>Jogador</Th>
                          <Th>Vitórias</Th>
                          <Th>Total</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {topWinners.map((player, index) => (
                          <Tr key={player.name}>
                            <Td>
                              <Badge colorScheme={index < 3 ? 'gold' : 'gray'}>
                                {index + 1}º
                              </Badge>
                            </Td>
                            <Td fontWeight="medium">{player.name}</Td>
                            <Td>
                              <Badge colorScheme="green">{player.wins}</Badge>
                            </Td>
                            <Td>{player.totalGames}</Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </CardBody>
                </Card>

                <Card>
                  <CardHeader>
                    <Text fontSize="xl" fontWeight="bold">Top Taxa de Vitória</Text>
                    <Text fontSize="sm" color="gray.500">(Mínimo 5 jogos)</Text>
                  </CardHeader>
                  <CardBody>
                    <Table size="sm">
                      <Thead>
                        <Tr>
                          <Th>Posição</Th>
                          <Th>Jogador</Th>
                          <Th>Taxa</Th>
                          <Th>Jogos</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {topWinRate.map((player, index) => (
                          <Tr key={player.name}>
                            <Td>
                              <Badge colorScheme={index < 3 ? 'gold' : 'gray'}>
                                {index + 1}º
                              </Badge>
                            </Td>
                            <Td fontWeight="medium">{player.name}</Td>
                            <Td>
                              <Badge colorScheme="blue">{player.winRate}%</Badge>
                            </Td>
                            <Td>{player.totalGames}</Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </CardBody>
                </Card>
              </Grid>
            </TabPanel>

            {/* Tab: Por Período */}
            <TabPanel>
              <VStack spacing={6} align="stretch">
                <Card>
                  <CardHeader>
                    <Text fontSize="xl" fontWeight="bold">Filtrar por Período</Text>
                  </CardHeader>
                  <CardBody>
                    <HStack spacing={4}>
                      <FormControl>
                        <FormLabel>Data Inicial</FormLabel>
                        <Input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </FormControl>
                      <FormControl>
                        <FormLabel>Data Final</FormLabel>
                        <Input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                        />
                      </FormControl>
                      <Button colorScheme="blue" onClick={fetchDateRangeStats}>
                        Buscar
                      </Button>
                    </HStack>
                  </CardBody>
                </Card>

                {dateRangeStats && (
                  <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
                    <Card>
                      <CardBody>
                        <Stat>
                          <StatLabel>Jogos no Período</StatLabel>
                          <StatNumber>{dateRangeStats.totalGames}</StatNumber>
                        </Stat>
                      </CardBody>
                    </Card>
                    <Card>
                      <CardBody>
                        <Stat>
                          <StatLabel>Vitórias de Jogadores</StatLabel>
                          <StatNumber color="green.500">{dateRangeStats.playerWins}</StatNumber>
                        </Stat>
                      </CardBody>
                    </Card>
                    <Card>
                      <CardBody>
                        <Stat>
                          <StatLabel>Empates</StatLabel>
                          <StatNumber color="gray.500">{dateRangeStats.draws}</StatNumber>
                        </Stat>
                      </CardBody>
                    </Card>
                  </Grid>
                )}
              </VStack>
            </TabPanel>

            {/* Tab: Comparação */}
            <TabPanel>
              <VStack spacing={6} align="stretch">
                <Card>
                  <CardHeader>
                    <Text fontSize="xl" fontWeight="bold">Comparação entre Jogadores</Text>
                  </CardHeader>
                  <CardBody>
                    <HStack spacing={4}>
                      <FormControl>
                        <FormLabel>Jogador 1</FormLabel>
                        <Input
                          placeholder="Nome do jogador 1"
                          value={player1}
                          onChange={(e) => setPlayer1(e.target.value)}
                        />
                      </FormControl>
                      <FormControl>
                        <FormLabel>Jogador 2</FormLabel>
                        <Input
                          placeholder="Nome do jogador 2"
                          value={player2}
                          onChange={(e) => setPlayer2(e.target.value)}
                        />
                      </FormControl>
                      <Button colorScheme="blue" onClick={fetchHeadToHeadStats}>
                        Comparar
                      </Button>
                    </HStack>
                  </CardBody>
                </Card>

                {headToHeadStats && (
                  <Card>
                    <CardBody>
                      <VStack spacing={4}>
                        <Text fontSize="lg" fontWeight="bold">
                          {player1} vs {player2}
                        </Text>
                        <Grid templateColumns="repeat(3, 1fr)" gap={6}>
                          <Stat textAlign="center">
                            <StatLabel>{player1} Vitórias</StatLabel>
                            <StatNumber color="green.500">
                              {headToHeadStats.player1Wins}
                            </StatNumber>
                          </Stat>
                          <Stat textAlign="center">
                            <StatLabel>Empates</StatLabel>
                            <StatNumber color="gray.500">
                              {headToHeadStats.draws}
                            </StatNumber>
                          </Stat>
                          <Stat textAlign="center">
                            <StatLabel>{player2} Vitórias</StatLabel>
                            <StatNumber color="blue.500">
                              {headToHeadStats.player2Wins}
                            </StatNumber>
                          </Stat>
                        </Grid>
                      </VStack>
                    </CardBody>
                  </Card>
                )}
              </VStack>
            </TabPanel>

            {/* Tab: Atividade Recente */}
            <TabPanel>
              <VStack spacing={6} align="stretch">
                <Card>
                  <CardHeader>
                    <HStack justify="space-between">
                      <Text fontSize="xl" fontWeight="bold">Atividade Recente</Text>
                      <Select
                        value={recentDays}
                        onChange={(e) => handleRecentDaysChange(Number(e.target.value))}
                        width="auto"
                      >
                        <option value={7}>Últimos 7 dias</option>
                        <option value={14}>Últimos 14 dias</option>
                        <option value={30}>Últimos 30 dias</option>
                      </Select>
                    </HStack>
                  </CardHeader>
                  <CardBody>
                    {recentActivity && (
                      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
                        <Stat>
                          <StatLabel>Jogos Recentes</StatLabel>
                          <StatNumber>{recentActivity.recentGames}</StatNumber>
                        </Stat>
                        <Stat>
                          <StatLabel>Jogadores Ativos</StatLabel>
                          <StatNumber>{recentActivity.activePlayers}</StatNumber>
                        </Stat>
                        <Stat>
                          <StatLabel>Média por Dia</StatLabel>
                          <StatNumber>
                            {(recentActivity.recentGames / recentDays).toFixed(1)}
                          </StatNumber>
                        </Stat>
                      </Grid>
                    )}
                  </CardBody>
                </Card>
              </VStack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>
    </Container>
  );
};

export default Statistics;
