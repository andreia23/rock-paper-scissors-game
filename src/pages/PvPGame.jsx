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
  Divider,
  Step,
  StepDescription,
  StepIcon,
  StepIndicator,
  StepNumber,
  StepSeparator,
  StepStatus,
  StepTitle,
  Stepper,
  useSteps
} from '@chakra-ui/react';
import { createStandaloneToast } from '@chakra-ui/toast';

import { gameService, playerService } from '../services/api';

const { toast } = createStandaloneToast();

const steps = [
  { title: 'Jogadores', description: 'Selecionar/adicionar jogadores' },
  { title: 'Jogador 1', description: 'Escolha do Jogador 1' },
  { title: 'Jogador 2', description: 'Escolha do Jogador 2' },
  { title: 'Resultado', description: 'Ver resultado da batalha' }
];

const PvPGame = () => {
  const [players, setPlayers] = useState([]);
  const [player1Name, setPlayer1Name] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [newPlayer1Name, setNewPlayer1Name] = useState('');
  const [newPlayer2Name, setNewPlayer2Name] = useState('');
  const [player1Move, setPlayer1Move] = useState('');
  const [player2Move, setPlayer2Move] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const { activeStep, setActiveStep } = useSteps({
    index: 0,
    count: steps.length,
  });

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

  const handlePlayersSelection = () => {
    if ((!player1Name && !newPlayer1Name) || (!player2Name && !newPlayer2Name)) {
      toast({
        title: 'Jogadores obrigatórios',
        description: 'Selecione ou digite o nome dos dois jogadores',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      return;
    }

    if ((player1Name || newPlayer1Name) === (player2Name || newPlayer2Name)) {
      toast({
        title: 'Jogadores diferentes',
        description: 'Os dois jogadores devem ter nomes diferentes',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      return;
    }

    setActiveStep(1);
  };

  const handlePlayer1Move = (move) => {
    setPlayer1Move(move);
    setActiveStep(2);
  };

  const handlePlayer2Move = async (move) => {
    setPlayer2Move(move);
    setIsLoading(true);
    
    try {
      const finalPlayer1Name = player1Name || newPlayer1Name;
      const finalPlayer2Name = player2Name || newPlayer2Name;
      
      // Criar novos jogadores se necessário
      if (!player1Name && newPlayer1Name) {
        try {
          await playerService.createPlayer({ name: newPlayer1Name });
        } catch (error) {
          console.log('Jogador 1 pode já existir, continuando...');
        }
      }
      
      if (!player2Name && newPlayer2Name) {
        try {
          await playerService.createPlayer({ name: newPlayer2Name });
        } catch (error) {
          console.log('Jogador 2 pode já existir, continuando...');
        }
      }

      // Fazer a jogada PvP
      const response = await gameService.playPvP(
        finalPlayer1Name, 
        player1Move, 
        finalPlayer2Name, 
        move
      );
      
      setResult(response.data);
      setActiveStep(3);
      await fetchPlayers();
      
      toast({
        title: 'Batalha realizada!',
        description: `${finalPlayer1Name} vs ${finalPlayer2Name}`,
        status: 'success',
        duration: 2000,
        isClosable: true,
        position: 'top'
      });
    } catch (error) {
      toast({
        title: 'Erro na batalha',
        description: 'Não foi possível realizar a batalha',
        status: 'error',
        duration: 2000,
        isClosable: true,
        position: 'top'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewGame = () => {
    setActiveStep(0);
    setPlayer1Name('');
    setPlayer2Name('');
    setNewPlayer1Name('');
    setNewPlayer2Name('');
    setPlayer1Move('');
    setPlayer2Move('');
    setResult(null);
  };

  const handlePlayAgain = () => {
    setActiveStep(1);
    setPlayer1Move('');
    setPlayer2Move('');
    setResult(null);
  };

  return (
    <VStack spacing={6} p={4} maxW="800px" mx="auto">
      <Text fontSize="3xl" fontWeight="bold" textAlign="center">
        Batalha: Jogador vs Jogador
      </Text>

      <Box width="100%">
        <Stepper index={activeStep}>
          {steps.map((step, index) => (
            <Step key={index}>
              <StepIndicator>
                <StepStatus
                  complete={<StepIcon />}
                  incomplete={<StepNumber />}
                  active={<StepNumber />}
                />
              </StepIndicator>

              <Box flexShrink='0'>
                <StepTitle>{step.title}</StepTitle>
                <StepDescription>{step.description}</StepDescription>
              </Box>

              <StepSeparator />
            </Step>
          ))}
        </Stepper>
      </Box>

      {/* Step 0: Seleção de Jogadores */}
      {activeStep === 0 && (
        <Card width="100%">
          <CardBody>
            <VStack spacing={6}>
              <Text fontSize="xl" fontWeight="semibold">
                Selecione os dois jogadores:
              </Text>
              
              <Grid templateColumns="repeat(2, 1fr)" gap={6} width="100%">
                {/* Jogador 1 */}
                <VStack spacing={4}>
                  <Text fontSize="lg" fontWeight="medium" color="blue.500">
                    Jogador 1
                  </Text>
                  
                  <FormControl>
                    <FormLabel>Jogador Existente</FormLabel>
                    <Select
                      placeholder="Selecionar jogador"
                      value={player1Name}
                      onChange={(e) => {
                        setPlayer1Name(e.target.value);
                        setNewPlayer1Name('');
                      }}
                    >
                      {players.map((player) => (
                        <option key={player.name} value={player.name}>
                          {player.name}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <Text textAlign="center" color="gray.500">OU</Text>

                  <FormControl>
                    <FormLabel>Novo Jogador</FormLabel>
                    <Input
                      placeholder="Nome do novo jogador"
                      value={newPlayer1Name}
                      onChange={(e) => {
                        setNewPlayer1Name(e.target.value);
                        setPlayer1Name('');
                      }}
                    />
                  </FormControl>
                </VStack>

                {/* Jogador 2 */}
                <VStack spacing={4}>
                  <Text fontSize="lg" fontWeight="medium" color="red.500">
                    Jogador 2
                  </Text>
                  
                  <FormControl>
                    <FormLabel>Jogador Existente</FormLabel>
                    <Select
                      placeholder="Selecionar jogador"
                      value={player2Name}
                      onChange={(e) => {
                        setPlayer2Name(e.target.value);
                        setNewPlayer2Name('');
                      }}
                    >
                      {players.map((player) => (
                        <option key={player.name} value={player.name}>
                          {player.name}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <Text textAlign="center" color="gray.500">OU</Text>

                  <FormControl>
                    <FormLabel>Novo Jogador</FormLabel>
                    <Input
                      placeholder="Nome do novo jogador"
                      value={newPlayer2Name}
                      onChange={(e) => {
                        setNewPlayer2Name(e.target.value);
                        setPlayer2Name('');
                      }}
                    />
                  </FormControl>
                </VStack>
              </Grid>

              <Button 
                colorScheme="blue" 
                size="lg" 
                onClick={handlePlayersSelection}
              >
                Confirmar Jogadores
              </Button>
            </VStack>
          </CardBody>
        </Card>
      )}

      {/* Step 1: Jogada do Jogador 1 */}
      {activeStep === 1 && (
        <Card width="100%">
          <CardBody>
            <VStack spacing={4}>
              <Text fontSize="xl" fontWeight="semibold" color="blue.500">
                {player1Name || newPlayer1Name}, escolha sua jogada:
              </Text>
              
              <Grid templateColumns="repeat(3, 1fr)" gap={4} width="100%">
                <Button 
                  colorScheme="blue" 
                  onClick={() => handlePlayer1Move("PEDRA")}
                  size="lg"
                  height="80px"
                >
                  🪨 Pedra
                </Button>
                <Button 
                  colorScheme="green" 
                  onClick={() => handlePlayer1Move("PAPEL")}
                  size="lg"
                  height="80px"
                >
                  📄 Papel
                </Button>
                <Button 
                  colorScheme="red" 
                  onClick={() => handlePlayer1Move("TESOURA")}
                  size="lg"
                  height="80px"
                >
                  ✂️ Tesoura
                </Button>
              </Grid>
            </VStack>
          </CardBody>
        </Card>
      )}

      {/* Step 2: Jogada do Jogador 2 */}
      {activeStep === 2 && (
        <Card width="100%">
          <CardBody>
            <VStack spacing={4}>
              <Text fontSize="xl" fontWeight="semibold" color="red.500">
                {player2Name || newPlayer2Name}, escolha sua jogada:
              </Text>
              
              <Text fontSize="sm" color="gray.500">
                {player1Name || newPlayer1Name} já fez sua jogada
              </Text>
              
              <Grid templateColumns="repeat(3, 1fr)" gap={4} width="100%">
                <Button 
                  colorScheme="blue" 
                  onClick={() => handlePlayer2Move("PEDRA")}
                  isLoading={isLoading}
                  size="lg"
                  height="80px"
                >
                  🪨 Pedra
                </Button>
                <Button 
                  colorScheme="green" 
                  onClick={() => handlePlayer2Move("PAPEL")}
                  isLoading={isLoading}
                  size="lg"
                  height="80px"
                >
                  📄 Papel
                </Button>
                <Button 
                  colorScheme="red" 
                  onClick={() => handlePlayer2Move("TESOURA")}
                  isLoading={isLoading}
                  size="lg"
                  height="80px"
                >
                  ✂️ Tesoura
                </Button>
              </Grid>
            </VStack>
          </CardBody>
        </Card>
      )}

      {/* Step 3: Resultado */}
      {activeStep === 3 && result && (
        <Card width="100%">
          <CardBody>
            <VStack spacing={6} textAlign="center">
              <Text fontSize="2xl" fontWeight="bold">
                Resultado da Batalha
              </Text>
              
              <Grid templateColumns="repeat(3, 1fr)" gap={8} width="100%" alignItems="center">
                <VStack>
                  <Text fontWeight="semibold" color="blue.500" fontSize="lg">
                    {result.player1Name}
                  </Text>
                  <Text fontSize="3xl">{result.player1Move}</Text>
                </VStack>
                
                <VStack>
                  <Text fontSize="2xl">⚔️</Text>
                  <Text fontSize="lg">VS</Text>
                </VStack>
                
                <VStack>
                  <Text fontWeight="semibold" color="red.500" fontSize="lg">
                    {result.player2Name}
                  </Text>
                  <Text fontSize="3xl">{result.player2Move}</Text>
                </VStack>
              </Grid>

              <Badge 
                fontSize="xl" 
                p={3} 
                borderRadius="lg"
                colorScheme={
                  result.result === 'EMPATE' ? 'gray' : 'green'
                }
              >
                {result.result === 'EMPATE' ? 'EMPATE!' : `🏆 VENCEDOR: ${result.winner}`}
              </Badge>

              <HStack spacing={4} mt={6}>
                <Button 
                  colorScheme="blue" 
                  onClick={handlePlayAgain}
                  size="lg"
                >
                  Jogar Novamente
                </Button>
                <Button 
                  colorScheme="gray" 
                  onClick={handleNewGame}
                  variant="outline"
                  size="lg"
                >
                  Nova Batalha
                </Button>
              </HStack>
            </VStack>
          </CardBody>
        </Card>
      )}
    </VStack>
  );
};

export default PvPGame;
