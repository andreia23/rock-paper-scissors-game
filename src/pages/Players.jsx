import { useEffect, useState, useRef } from 'react';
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
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  Input,
  VStack,
  HStack,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Badge,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay
} from '@chakra-ui/react';
import { createStandaloneToast } from '@chakra-ui/toast';
import { playerService } from '../services/api';

const { toast } = createStandaloneToast();

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [playerToDelete, setPlayerToDelete] = useState(null);
  
  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure();
  const { isOpen: isViewOpen, onOpen: onViewOpen, onClose: onViewClose } = useDisclosure();
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  
  const cancelRef = useRef();

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await playerService.getAllPlayers();
      setPlayers(response.data);
    } catch (error) {
      toast({
        title: 'Erro ao carregar jogadores',
        description: 'Não foi possível carregar a lista de jogadores',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const handleCreatePlayer = async () => {
    if (!newPlayerName.trim()) {
      toast({
        title: 'Nome obrigatório',
        description: 'Por favor, informe o nome do jogador',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      return;
    }

    try {
      await playerService.createPlayer({ name: newPlayerName });
      setNewPlayerName('');
      onCreateClose();
      fetchPlayers();
      
      toast({
        title: 'Jogador criado',
        description: `Jogador ${newPlayerName} foi criado com sucesso`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    } catch (error) {
      toast({
        title: 'Erro ao criar jogador',
        description: error.response?.data?.message || 'Não foi possível criar o jogador',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const handleViewPlayer = async (playerName) => {
    try {
      const response = await playerService.getPlayer(playerName);
      setSelectedPlayer(response.data);
      onViewOpen();
    } catch (error) {
      toast({
        title: 'Erro ao carregar jogador',
        description: 'Não foi possível carregar os dados do jogador',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const handleDeletePlayer = async () => {
    try {
      await playerService.deletePlayer(playerToDelete);
      onDeleteClose();
      setPlayerToDelete(null);
      fetchPlayers();
      
      toast({
        title: 'Jogador removido',
        description: `Jogador ${playerToDelete} foi removido com sucesso`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    } catch (error) {
      toast({
        title: 'Erro ao remover jogador',
        description: 'Não foi possível remover o jogador',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const openDeleteDialog = (playerName) => {
    setPlayerToDelete(playerName);
    onDeleteOpen();
  };

  return (
    <Container maxW="container.lg" py={8}>
      <VStack spacing={6} align="stretch">
        <HStack justify="space-between">
          <Text fontSize="2xl">Gerenciamento de Jogadores</Text>
          <Button colorScheme="blue" onClick={onCreateOpen}>
            Adicionar Jogador
          </Button>
        </HStack>
        
        <Box overflowX="auto">
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Nome</Th>
                <Th>Vitórias</Th>
                <Th>Derrotas</Th>
                <Th>Empates</Th>
                <Th>Taxa de Vitória</Th>
                <Th>Ações</Th>
              </Tr>
            </Thead>
            <Tbody>
              {players.map((player) => (
                <Tr key={player.name}>
                  <Td fontWeight="medium">{player.name}</Td>
                  <Td>
                    <Badge colorScheme="green">{player.wins}</Badge>
                  </Td>
                  <Td>
                    <Badge colorScheme="red">{player.losses}</Badge>
                  </Td>
                  <Td>
                    <Badge colorScheme="gray">{player.ties}</Badge>
                  </Td>
                  <Td>{player.winRate ? player.winRate.toFixed(1) : 0}%</Td>
                  <Td>
                    <HStack spacing={2}>
                      <Button size="sm" onClick={() => handleViewPlayer(player.name)}>
                        Ver Detalhes
                      </Button>
                      <Button 
                        size="sm" 
                        colorScheme="red" 
                        variant="outline"
                        onClick={() => openDeleteDialog(player.name)}
                      >
                        Remover
                      </Button>
                    </HStack>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      </VStack>

      {/* Modal para criar jogador */}
      <Modal isOpen={isCreateOpen} onClose={onCreateClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Adicionar Novo Jogador</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <FormLabel>Nome do Jogador</FormLabel>
              <Input
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="Digite o nome do jogador"
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="gray" mr={3} onClick={onCreateClose}>
              Cancelar
            </Button>
            <Button colorScheme="blue" onClick={handleCreatePlayer}>
              Criar Jogador
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal para visualizar detalhes do jogador */}
      <Modal isOpen={isViewOpen} onClose={onViewClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Detalhes do Jogador</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedPlayer && (
              <VStack spacing={4} align="stretch">
                <Text fontSize="xl" fontWeight="bold" textAlign="center">
                  {selectedPlayer.name}
                </Text>
                
                <HStack spacing={6} justify="center">
                  <Stat textAlign="center">
                    <StatLabel>Vitórias</StatLabel>
                    <StatNumber color="green.500">{selectedPlayer.wins}</StatNumber>
                  </Stat>
                  
                  <Stat textAlign="center">
                    <StatLabel>Derrotas</StatLabel>
                    <StatNumber color="red.500">{selectedPlayer.losses}</StatNumber>
                  </Stat>
                  
                  <Stat textAlign="center">
                    <StatLabel>Empates</StatLabel>
                    <StatNumber color="gray.500">{selectedPlayer.ties}</StatNumber>
                  </Stat>
                </HStack>
                
                <Box textAlign="center">
                  <Text fontSize="lg">Taxa de Vitória</Text>
                  <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                    {selectedPlayer.winRate ? selectedPlayer.winRate.toFixed(1) : 0}%
                  </Text>
                </Box>
                
                <Box textAlign="center">
                  <Text fontSize="lg">Total de Jogos</Text>
                  <Text fontSize="xl" fontWeight="semibold">
                    {selectedPlayer.totalGames}
                  </Text>
                </Box>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onViewClose}>Fechar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* AlertDialog para confirmar exclusão */}
      <AlertDialog
        isOpen={isDeleteOpen}
        leastDestructiveRef={cancelRef}
        onClose={onDeleteClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Remover Jogador
            </AlertDialogHeader>

            <AlertDialogBody>
              Tem certeza que deseja remover o jogador {playerToDelete}? 
              Esta ação não pode ser desfeita.
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onDeleteClose}>
                Cancelar
              </Button>
              <Button colorScheme="red" onClick={handleDeletePlayer} ml={3}>
                Remover
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Container>
  );
};

export default Players;
