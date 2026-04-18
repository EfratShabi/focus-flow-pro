import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Box, Heading, Text, Input, Button, Flex, VStack, SimpleGrid } from '@chakra-ui/react';
import { addTask, deleteTask, updateTaskStatus, editTask, updateActualTime } from "../store/tasksSlice";
import DraggableTask from "./DraggableTask";
import { format } from 'date-fns';

export default function Tasks() {
  const tasks = useSelector(s => s.tasks);
  const dispatch = useDispatch();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [estTime, setEstTime] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");

  const filtered = filter === "All" ? tasks : tasks.filter(t => t.status === filter);
  const done = tasks.filter(t => t.status === "Done").length;
  const pct = tasks.length > 0 ? Math.round(done / tasks.length * 100) : 0;

  const handleSubmit = () => {
    if (!title.trim()) return;
    if (editingId) {
      dispatch(editTask({ id: editingId, title: title.trim(), description: desc.trim(), estimatedTime: Number(estTime) || 30, priority }));
    } else {
      dispatch(addTask({
        id: Date.now().toString(),
        title: title.trim(), description: desc.trim(),
        estimatedTime: Number(estTime) || 30,
        actualTime: 0, priority, status: "To Do", date: null,
      }));
    }
    resetForm();
  };

  const resetForm = () => {
    setTitle(""); setDesc(""); setEstTime(""); setPriority("Medium"); setEditingId(null);
  };

  return (
    <Box p="28px 24px" dir="rtl" minH="100vh" bg="var(--c-bg)" maxW="800px" mx="auto">
      
      {/* 1. Header בסגנון Dashboard וממורכז */}
      <Box borderBottom="2px solid" borderColor="blue.100" pb="4" width="100%" textAlign="center" mb="6">
        <Heading size="2xl" color="blue.800">ניהול משימות</Heading>
        <Text fontSize="lg" color="gray.600" mt="2">
          {editingId ? "עריכת משימה קיימת" : "הוסיפי משימה חדשה ללוח שלך"}
        </Text>
      </Box>

      {/* Progress Bar */}
      <Flex align="center" gap="4" mb="6">
        <Box flex="1" h="2" bg="gray.200" borderRadius="full" overflow="hidden">
          <Box w={`${pct}%`} h="100%" bgGradient="linear(to-r, blue.400, green.400)" transition="width 0.5s" />
        </Box>
        <Text fontSize="sm" fontWeight="bold" color="gray.500">{done}/{tasks.length} הושלמו</Text>
      </Flex>
      <VStack spacing={4} bg="white" p="6" borderRadius="xl" border="1px solid" borderColor="gray.100" boxShadow="sm" mb="8" align="stretch">
        <Box>
          <Text fontSize="xs" fontWeight="bold" color="gray.500" mb="1">כותרת המשימה *</Text>
          <Input 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
            placeholder="מה צריך לעשות?" 
            size="md"
            focusBorderColor="blue.400"
          />
        </Box>

        <Box>
          <Text fontSize="xs" fontWeight="bold" color="gray.500" mb="1">תיאור</Text>
          <Input 
            value={desc} 
            onChange={e => setDesc(e.target.value)} 
            placeholder="פרטים נוספים..." 
            size="md"
          />
        </Box>

        <SimpleGrid columns={2} spacing={4}>
          <Box>
            <Text fontSize="xs" fontWeight="bold" color="gray.500" mb="1">זמן משוער (דק')</Text>
            <Input type="number" value={estTime} onChange={e => setEstTime(e.target.value)} placeholder="30" />
          </Box>
          <Box>
            <Text fontSize="xs" fontWeight="bold" color="gray.500" mb="1">עדיפות</Text>
            <Flex gap="2">
              {['High', 'Medium', 'Low'].map(p => (
                <Button 
                  key={p} 
                  size="xs" 
                  flex="1"
                  variant={priority === p ? "solid" : "outline"}
                  colorScheme={p === 'High' ? 'red' : p === 'Medium' ? 'orange' : 'green'}
                  onClick={() => setPriority(p)}
                >
                  {p === 'High' ? 'דחוף' : p === 'Medium' ? 'בינוני' : 'נמוך'}
                </Button>
              ))}
            </Flex>
          </Box>
        </SimpleGrid>

        <Flex gap="3" pt="2">
          <Button 
            colorScheme="blue" 
            flex="1" 
            onClick={handleSubmit}
            disabled={!title.trim()} 
            _disabled={{ bg: "gray.200", cursor: "not-allowed" }}
          >
            {editingId ? "שמור שינויים" : "הוסף משימה"}
          </Button>
          {editingId && <Button variant="ghost" onClick={resetForm}>ביטול</Button>}
        </Flex>
      </VStack>

      <VStack spacing={3} align="stretch">
        {filtered.map(t => (
          <DraggableTask 
            key={t.id} 
            task={t} 
            onDelete={id => dispatch(deleteTask(id))}
            onEdit={(task) => {
               setEditingId(task.id);
               setTitle(task.title);
               setDesc(task.description || "");
               setEstTime(task.estimatedTime);
               setPriority(task.priority);
               window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStatusChange={(task) => dispatch(updateTaskStatus(task.id))}
          />
        ))}
      </VStack>
    </Box>
  );
}