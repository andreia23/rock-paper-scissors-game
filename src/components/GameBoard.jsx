import { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Grid, 
  Text, 
  VStack, 
  HStack,
  Select,
  Input,
  FormControl,
  FormLabel,
  Card,
  CardBody,
  Badge,
  Divider
} from '@chakra-ui/react';
import { createStandaloneToast } from '@chakra-ui/toast';

import { gameService, playerService } from '../services/api';

const { toast } = createStandaloneToast();

const GameBoard = () => {
  const [result, setResult] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await playerService.getAllPlayers();
      setPlayers(response.data);
    } catch (error) {
      console.error('Erro ao carregar jogadores:', error);
    }
  };

  const handlePlay = async (move) => {
    if (!selectedPlayer && !newPlayerName) {
      toast({
        title: 'Jogador obrigatório',
        description: 'Selecione um jogador ou digite um novo nome',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const playerName = selectedPlayer || newPlayerName;
      
      // Se for um novo jogador, criar primeiro
      if (!selectedPlayer && newPlayerName) {
        try {
          await playerService.createPlayer({ name: newPlayerName });
          await fetchPlayers();
        } catch (error) {
          // Se o jogador já existe, continua normalmente
          console.log('Jogador pode já existir, continuando...');
        }
      }

      const response = await gameService.play(move, playerName);
      setResult(response.data);
      setGameStarted(true);
      
      toast({
        title: 'Jogada realizada!',
        description: `${playerName} escolheu ${move}`,
        status: 'success',
        duration: 2000,
        isClosable: true,
        position: 'top'
      });
    } catch (error) {
      toast({
        title: 'Erro ao jogar',
        description: 'Não foi possível realizar a jogada',
        status: 'error',
        duration: 2000,
        isClosable: true,
        position: 'top'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayAgain = () => {
    setResult(null);
    setGameStarted(false);
  };

  const handleNewGame = () => {
    setResult(null);
    setGameStarted(false);
    setSelectedPlayer('');
    setNewPlayerName('');
  };

  return (
    <VStack spacing={6} p={4}>
      <Text fontSize="3xl" fontWeight="bold" textAlign="center">
        Pedra, Papel e Tesoura
      </Text>
      <Text fontSize="lg" color="gray.600" textAlign="center">
        Modo: Jogador vs Computador
      </Text>
      
      {!gameStarted && (
        <Card width="100%" maxW="500px">
          <CardBody>
            <VStack spacing={4}>
              <Text fontSize="lg" fontWeight="semibold">
                Selecione ou cadastre um jogador:
              </Text>
              
              <FormControl>
                <FormLabel>Jogador Existente</FormLabel>
                <Select
                  placeholder="Selecione um jogador"
                  value={selectedPlayer}
                  onChange={(e) => {
                    setSelectedPlayer(e.target.value);
                    setNewPlayerName('');
                  }}
                >
                  {players.map((player) => (
                    <option key={player.name} value={player.name}>
                      {player.name}
                    </option>
                  ))}
                </Select>
              </FormControl>

              <Box width="100%">
                <Divider />
                <Text textAlign="center" my={2} color="gray.500">
                  OU
                </Text>
                <Divider />
              </Box>

              <FormControl>
                <FormLabel>Novo Jogador</FormLabel>
                <Input
                  placeholder="Digite o nome do novo jogador"
                  value={newPlayerName}
                  onChange={(e) => {
                    setNewPlayerName(e.target.value);
                    setSelectedPlayer('');
                  }}
                />
              </FormControl>
            </VStack>
          </CardBody>
        </Card>
      )}

      {(gameStarted || selectedPlayer || newPlayerName) && (
        <Card width="100%" maxW="500px">
          <CardBody>
            <VStack spacing={4}>
              <Text fontSize="lg" fontWeight="semibold">
                Escolha sua jogada:
              </Text>
              
              <Grid templateColumns="repeat(3, 1fr)" gap={4} width="100%">
                <Button 
                  colorScheme="blue" 
                  onClick={() => handlePlay("PEDRA")}
                  isLoading={isLoading}
                  size="lg"
                  height="60px"
                >
                  🪨 Pedra
                </Button>
                <Button 
                  colorScheme="green" 
                  onClick={() => handlePlay("PAPEL")}
                  isLoading={isLoading}
                  size="lg"
                  height="60px"
                >
                  📄 Papel
                </Button>
                <Button 
                  colorScheme="red" 
                  onClick={() => handlePlay("TESOURA")}
                  isLoading={isLoading}
                  size="lg"
                  height="60px"
                >
                  ✂️ Tesoura
                </Button>
              </Grid>
            </VStack>
          </CardBody>
        </Card>
      )}

      {result && (
        <Card width="100%" maxW="500px">
          <CardBody>
            <VStack spacing={4} textAlign="center">
              <Text fontSize="xl" fontWeight="bold">
                Resultado da Jogada
              </Text>
              
              <HStack spacing={8} justify="center">
                <VStack>
                  <Text fontWeight="semibold">Você</Text>
                  <Text fontSize="lg">{result.playerMove}</Text>
                </VStack>
                
                <Text fontSize="2xl">VS</Text>
                
                <VStack>
                  <Text fontWeight="semibold">Computador</Text>
                  <Text fontSize="lg">{result.computerMove}</Text>
                </VStack>
              </HStack>

              <Badge 
                fontSize="lg" 
                p={2} 
                borderRadius="md"
                colorScheme={
                  result.result === 'VITÓRIA' ? 'green' : 
                  result.result === 'DERROTA' ? 'red' : 'gray'
                }
              >
                {result.result}
              </Badge>

              <HStack spacing={4} mt={4}>
                <Button 
                  colorScheme="blue" 
                  onClick={handlePlayAgain}
                  variant="outline"
                >
                  Jogar Novamente
                </Button>
                <Button 
                  colorScheme="gray" 
                  onClick={handleNewGame}
                  variant="outline"
                >
                  Novo Jogo
                </Button>
              </HStack>
            </VStack>
          </CardBody>
        </Card>
      )}
    </VStack>
  );
};

export default GameBoard;