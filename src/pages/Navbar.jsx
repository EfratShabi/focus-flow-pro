import { NavLink } from "react-router-dom";
import { Flex, Box, Text } from "@chakra-ui/react";

const LINKS = [
  { to: '/',          label: 'היום שלי' },
  { to: '/tasks',      label: 'משימות' },
  { to: '/calendar',   label: 'לוח שבועי' },
  { to: '/statistics', label: 'סטטיסטיקות' },
];

export default function Navbar() {
  return (
    <Box 
      as="nav" 
      position="fixed" 
      top="0" 
      width="100%" 
      height="64px" 
      bg="#0F172A" 
      zIndex="1000"
      boxShadow="lg"
    >
      <Flex maxW="1200px" mx="auto" h="100%" align="center" justify="space-between" px="6" direction="row-reverse">
        {/* לוגו */}
        <Text color="white" fontWeight="900" fontSize="20px">
          Task<Text as="span" color="#38BDF8">Flow</Text> 
        </Text>

        <Flex gap="2">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              style={({ isActive }) => ({
                color: isActive ? '#38BDF8' : '#94A3B8',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: '700',
                padding: '8px 16px',
                borderRadius: '8px',
                background: isActive ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                transition: '0.3s'
              })}
            >
              {label}
            </NavLink>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}