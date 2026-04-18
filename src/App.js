import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ChakraProvider, Box, defaultSystem } from '@chakra-ui/react'; // ייבוא defaultSystem
import Tasks from './pages/Tasks';
import Statistics from './pages/Statistics'; 
import Calendar from './pages/Calendar';
import Dashboard from './pages/Dashboard';
import Navbar from './pages/Navbar';

function App() {
  return (
    // בגרסה 3 חייבים להעביר value ל-Provider
    <ChakraProvider value={defaultSystem}>
      <BrowserRouter>
        <Navbar />
        <Box pt="64px" minH="100vh" bg="#F8FAFC"> 
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/calendar" element={<Calendar />} />
          </Routes>
        </Box>
      </BrowserRouter>
    </ChakraProvider>
  );
  
}

export default App;
