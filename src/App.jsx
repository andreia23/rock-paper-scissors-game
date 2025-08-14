import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { createStandaloneToast } from '@chakra-ui/toast';
import Header from './components/Header';
import Home from './pages/Home';
import History from './pages/History';
import Players from './pages/Players';
import Statistics from './pages/Statistics';
import PvPGame from './pages/PvPGame';

const { ToastContainer } = createStandaloneToast();

const theme = extendTheme({
  styles: {
    global: {
      body: {
        bg: 'gray.50',
      },
    },
  },
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false,
  },
});

function App() {
  return (
    <>
      <ChakraProvider theme={theme} resetCSS>
        <BrowserRouter>
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pvp" element={<PvPGame />} />
            <Route path="/history" element={<History />} />
            <Route path="/players" element={<Players />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ChakraProvider>
      <ToastContainer />
    </>
  );
}

export default App;