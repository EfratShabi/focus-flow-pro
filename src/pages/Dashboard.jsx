import { useSelector } from "react-redux";
import { format } from "date-fns";
import { useState } from "react";
import { useEffect } from "react";
import { Box, Heading, Text, VStack, Button, HStack, Stack } from '@chakra-ui/react';
import { useDispatch } from "react-redux";
import { completeTask } from "../store/tasksSlice";
import {
    PieChart, Pie, Cell, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, Tooltip, Legend
} from 'recharts';



export default function Dashboard() {
    const taskList = useSelector((state) => state.tasks);
    const today = format(new Date(), 'yyyy-MM-dd');
    const todaysTasks = taskList.filter(task => task.date === today);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [activeTaskId, setActiveTaskId] = useState(null);
    const dispatch = useDispatch();

    useEffect(() => {
        let interval = null;
        if (isActive) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isActive]);

    const startTimer = (task) => {
        console.log("כפתור נלחץ עבור משימה:", task.title);
        console.log("זמן משוער שנמצא:", task.estimatedTime);
        setActiveTaskId(task.id);
        setTimeLeft(task.estimatedTime * 60);
        setIsActive(true);
    };
    const formatTime = (seconds) => {
        const isOvertime = seconds < 0;
        const absSeconds = Math.abs(seconds);
        const mins = Math.floor(absSeconds / 60);
        const secs = absSeconds % 60;

        const timeString = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        return isOvertime ? `-${timeString}` : timeString;
    };
    const handleFinishTask = (taskId, suggestedTime) => {
        // שליחת העדכון ל-Redux
        dispatch(completeTask({
            id: taskId,
            actualMinutes: suggestedTime
        }));

        setIsActive(false);
        setTimeLeft(0);
        setActiveTaskId(null);

        alert("המשימה עודכנה כבוצעה!");
    };
    const onFinishTimer = () => {
        const task = todaysTasks.find(t => t.id === activeTaskId);
        if (!task) return;
        const plannedSeconds = task.estimatedTime * 60;
        const actualSecondsSpent = plannedSeconds - timeLeft;
        const actualMinutes = Math.max(1, Math.ceil(actualSecondsSpent / 60));
        handleFinishTask(activeTaskId, actualMinutes);
    };


    const activeTasks = todaysTasks.filter(t => t.status !== 'Done');
    const completedTasks = todaysTasks.filter(t => t.status === 'Done');

    const pieData = [
        { name: 'נותר', value: activeTasks.length },
        { name: 'הושלם', value: completedTasks.length }
    ].filter(d => d.value > 0);

    const barData = todaysTasks.map(task => ({
        name: task.title.length > 8 ? task.title.substring(0, 8) + '...' : task.title,
        'מתוכנן': task.estimatedTime,
        'בפועל': task.actualTime || 0
    }));

    const COLORS = ['#E2E8F0', '#48BB78'];
    return (
        <Box p="8" maxW="1200px" mx="auto">
            <VStack align="start" gap="8" width="100%">
                <Box borderBottom="2px solid" borderColor="blue.100" pb="4" width="100%">
                    <Heading size="2xl" color="blue.800">היום שלי</Heading>
                    <Text fontSize="lg" color="gray.600" mt="2">
                        {format(new Date(), 'EEEE, dd/MM/yyyy')}
                    </Text>
                </Box>

                <Stack direction={{ base: "column", lg: "row" }} gap="12" width="100%" align="start">
                    <VStack align="stretch" gap="8" flex="1">

                        <VStack align="stretch" gap="4">
                            <Heading size="md" color="gray.700">משימות לביצוע ({activeTasks.length})</Heading>
                            {activeTasks.length > 0 ? (
                                activeTasks.map((task) => (
                                    <Box
                                        key={task.id}
                                        p="5"
                                        borderWidth="1px"
                                        borderRadius="2xl"
                                        boxShadow="sm"
                                        color={timeLeft < 0 && activeTaskId === task.id ? "red.500" : "gray.800"}
                                        bg={activeTaskId === task.id ? "blue.50" : "white"}
                                        borderColor={activeTaskId === task.id ? "blue.400" : "gray.200"}
                                        transition="all 0.2s"
                                    >
                                        <HStack justify="space-between">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                colorScheme="green" 
                                                onClick={() => onFinishTimer(task.id, task.estimatedTime)}
                                            >
                                                ✔
                                            </Button>
                                            <VStack align="start" gap="0" flex="1" px="4">
                                                <Text fontWeight="bold" fontSize="lg" color="gray.300">{task.title}</Text>
                                                <Text fontSize="xs" color="gray.500">משוער: {task.estimatedTime} דק'</Text>
                                            </VStack>
                                            <Button
                                                colorScheme={activeTaskId === task.id && isActive ? "red" : "blue"}
                                                variant={activeTaskId === task.id ? "solid" : "outline"}
                                                borderRadius="full"
                                                size="sm"
                                                onClick={() => startTimer(task)}
                                            >
                                                {activeTaskId === task.id && isActive ? "בהרצה" : "התחל"}
                                            </Button>
                                        </HStack>
                                    </Box>
                                ))
                            ) : (
                                <Text color="gray.400" fontStyle="italic">אין משימות פתוחות. זמן לנוח!</Text>
                            )}
                        </VStack>
                        {completedTasks.length > 0 && (
                            <VStack align="stretch" gap="4" mt="4">
                                <Heading size="sm" color="green.600">הושלמו לאחרונה ({completedTasks.length})</Heading>
                                {completedTasks.map((task) => (
                                    <Box
                                        key={task.id}
                                        p="4"
                                        bg="gray.50"
                                        borderRadius="xl"
                                        borderWidth="1px"
                                        borderColor="gray.100"
                                    >
                                        <HStack justify="space-between">
                                            <HStack gap="3">
                                                <Box color="green.500">✅</Box>
                                                <VStack align="start" gap="0">
                                                    <Text as="s" fontWeight="medium" color="gray.500">{task.title}</Text>
                                                    <Text fontSize="xs" color="gray.400">הסתיים (בוצע ב-{task.actualTime || task.estimatedTime} דק')</Text>
                                                </VStack>
                                            </HStack>
                                        </HStack>
                                    </Box>
                                ))}
                            </VStack>
                        )}
                    </VStack>
                    <VStack gap="8" flex="0.7" width="100%" position={{ lg: "sticky" }} top="20px">
                        <Box
                            width="100%"
                            p="12"
                            bg="gray.900"
                            color="white"
                            borderRadius="3xl"
                            textAlign="center"
                            boxShadow="dark-lg"
                        >
                            <Text fontSize="xs" color="blue.400" fontWeight="black" mb="4" letterSpacing="0.2em">
                                {timeLeft < 0 ? "OVERTIME" : "WORK SESSION"}
                            </Text>

                            <Heading
                                fontSize="8xl"
                                fontWeight="light"
                                mb="8"
                                fontFamily="monospace"
                                color={timeLeft < 0 ? "red.400" : "white"}
                            >
                                {formatTime(timeLeft)}
                            </Heading>

                            <VStack gap="4">
                                <HStack justify="center" gap="4" width="100%">
                                    <Button
                                        onClick={() => setIsActive(!isActive)}
                                        colorPalette={isActive ? "orange" : "blue"}
                                        size="lg"
                                        width="140px"
                                    >
                                        {isActive ? "הפסקה" : "המשך"}
                                    </Button>

                                    <Button
                                        onClick={() => { setIsActive(false); setTimeLeft(0); setActiveTaskId(null); }}
                                        variant="ghost"
                                        color="whiteAlpha.700"
                                    >
                                        איפוס
                                    </Button>
                                </HStack>

                                {activeTaskId && (
                                    <Button
                                        onClick={onFinishTimer}
                                        colorPalette="green"
                                        size="lg"
                                        width="100%"
                                        variant="solid"
                                        mt="2"
                                    >
                                        ✅ סיימתי את המשימה
                                    </Button>
                                )}
                            </VStack>
                        </Box>
                        <Box width="100%" p="8" bg="white" borderWidth="1px" borderRadius="3xl">
                            <VStack gap="6" width="100%">
                                <Box width="100%" p="6" bg="white" borderRadius="3xl" boxShadow="sm" borderWidth="1px">
                                    <Text fontWeight="bold" mb="4" color="gray.700" textAlign="center">הספק יומי (משימות)</Text>
                                    <Box height="200px">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={pieData}
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {pieData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend verticalAlign="bottom" height={36} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </Box>
                                </Box>

                                <Box width="100%" p="6" bg="white" borderRadius="3xl" boxShadow="sm" borderWidth="1px">
                                    <Text fontWeight="bold" mb="4" color="gray.700" textAlign="center">תכנון מול ביצוע (דקות)</Text>
                                    <Box height="250px">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <XAxis dataKey="name" fontSize={11} tick={{ fill: '#718096' }} />
                                                <YAxis fontSize={11} tick={{ fill: '#718096' }} />
                                                <Tooltip cursor={{ fill: '#F7FAFC' }} />
                                                <Legend verticalAlign="top" align="right" />
                                                <Bar name="מתוכנן" dataKey="מתוכנן" fill="#BEE3F8" radius={[4, 4, 0, 0]} />
                                                <Bar name="בפועל" dataKey="בפועל" fill="#3182CE" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </Box>
                                </Box>
                            </VStack>
                        </Box>
                    </VStack>

                </Stack>
            </VStack>
        </Box>
    );
}

