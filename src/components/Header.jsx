import { Box, Flex, Heading, Link as ChakraLink } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <Box as="header" bg="blue.500" color="white" p={4}>
      <Flex maxW="container.lg" mx="auto" justify="space-between" align="center">
        <Heading size="md">Pedra, Papel e Tesoura</Heading>
        <Flex gap={4} wrap="wrap">
          <ChakraLink as={Link} to="/" _hover={{ textDecoration: 'underline' }}>
            vs Computador
          </ChakraLink>
          <ChakraLink as={Link} to="/pvp" _hover={{ textDecoration: 'underline' }}>
            vs Jogador
          </ChakraLink>
          <ChakraLink as={Link} to="/history" _hover={{ textDecoration: 'underline' }}>
            Histórico
          </ChakraLink>
          <ChakraLink as={Link} to="/players" _hover={{ textDecoration: 'underline' }}>
            Jogadores
          </ChakraLink>
          <ChakraLink as={Link} to="/statistics" _hover={{ textDecoration: 'underline' }}>
            Estatísticas
          </ChakraLink>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Header;
