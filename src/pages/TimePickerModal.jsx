import React, { useMemo } from 'react';
import { 
  DialogRoot, DialogContent, DialogHeader, DialogBody, DialogFooter, 
  DialogBackdrop, Button, VStack, Text, Box 
} from '@chakra-ui/react';

export default function TimePickerModal({ isOpen, onClose, onSelectTime }) {
  
  // ייצור רשימת שעות חכמה
  const times = useMemo(() => {
    const list = [];
    const now = new Date();
    const currentHour = now.getHours();

    for (let h = currentHour; h < 24; h++) {
      list.push(`${h.toString().padStart(2, '0')}:00`);
      list.push(`${h.toString().padStart(2, '0')}:30`);
    }
    return list;
  }, [isOpen]);

  return (
    <DialogRoot open={isOpen} onOpenChange={onClose} placement="center">
      <DialogBackdrop bg="blackAlpha.400" /> 
      <DialogContent 
        dir="rtl" 
        borderRadius="2xl" 
        p={4} 
        maxW="140px" 
        bg="white" 
        boxShadow="2xl"
      >
        <DialogHeader textAlign="center" borderBottomWidth="1px" pb={3}>
          <Text fontSize="lg" fontWeight="900" color="gray.800">מתי מתחילים?</Text>
        </DialogHeader>
        
        <DialogBody py={4}>
          <Box maxH="250px" overflowY="auto" px={2}>
            <VStack gap={2} align="stretch">
              {times.map(time => (
                <Button 
                  key={time} 
                  variant="ghost" 
                  py={5}
                  fontSize="md"
                  fontWeight="600"
                  borderRadius="xl"
                  _hover={{ bg: "var(--c-accent-pale)", color: "var(--c-accent)" }}
                  onClick={() => { 
                    onSelectTime(time); 
                    onClose(); 
                  }}
                >
                  {time}
                </Button>
              ))}
            </VStack>
          </Box>
        </DialogBody>

        <DialogFooter justifyContent="center" pt={0}>
          <Button onClick={onClose} variant="subtle" size="sm" borderRadius="full">
            ביטול
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
}