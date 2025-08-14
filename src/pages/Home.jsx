import { Container } from '@chakra-ui/react';
import GameBoard from '../components/GameBoard';

const Home = () => {
  return (
    <Container maxW="container.md" py={8}>
      <GameBoard />
    </Container>
  );
};

export default Home;
