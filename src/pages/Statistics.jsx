import React from "react";
import { useSelector } from "react-redux";
import { format } from "date-fns";
import { Box, Heading, Text, SimpleGrid, Container } from '@chakra-ui/react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

export default function Statistics() {
    const allTasks = useSelector((state) => state.tasks);

    const lastSevenDaysTasks = allTasks.filter(task => {
        const taskDate = new Date(task.date);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return taskDate >= sevenDaysAgo;
    });

    const completedTasks = lastSevenDaysTasks.filter(t => t.status === 'Done');
    const totalMinutesPlanned = completedTasks.reduce((sum, t) => sum + (t.estimatedTime || 0), 0);
    const totalActualMinutes = completedTasks.reduce((sum, t) => sum + (t.actualTime || 0), 0);
    const averageTime = completedTasks.length > 0
        ? Math.round(totalActualMinutes / completedTasks.length)
        : 0;
    const totalHours = (totalActualMinutes / 60).toFixed(1);

    const weeklyAccuracyData = lastSevenDaysTasks.reduce((acc, task) => {
        const day = format(new Date(task.date), 'EEEE');
        const existingDay = acc.find(d => d.day === day);
        if (existingDay) {
            existingDay.planned += task.estimatedTime || 0;
            existingDay.actual += task.actualTime || 0;
        } else {
            acc.push({ day, planned: task.estimatedTime || 0, actual: task.actualTime || 0 });
        }
        return acc;
    }, []);

    const statusData = [
        { name: 'הושלמו', value: completedTasks.length, fill: '#48BB78' },
        { name: 'נותרו', value: lastSevenDaysTasks.length - completedTasks.length, fill: '#E2E8F0' }
    ].filter(item => item.value > 0);

   const priorityData = [
        { name: 'דחוף', count: lastSevenDaysTasks.filter(t => t.priority === 'High').length, color: '#E53E3E' },
        { name: 'בינוני', count: lastSevenDaysTasks.filter(t => t.priority === 'Medium').length, color: '#DD6B20' },
        { name: 'בשגרה', count: lastSevenDaysTasks.filter(t => t.priority === 'Low').length, color: '#38A169' },
    ].filter(item => item.count > 0);

    const dailyUsageData = lastSevenDaysTasks.reduce((acc, task) => {
        const day = format(new Date(task.date), 'EEEE');
        const existingDay = acc.find(d => d.day === day);
        if (existingDay) {
            existingDay.minutes += task.actualTime || 0;
        } else {
            acc.push({ day, minutes: task.actualTime || 0 });
        }
        return acc;
    }, []);

    return (
        <Container maxW="container.xl" py={8}>
            
            <Box borderBottom="2px solid" borderColor="blue.100" pb="4" width="100%" textAlign="center" mb="8">
                <Heading size="2xl" color="blue.800">סיכום פעילות שבועי</Heading>
                <Text fontSize="lg" color="gray.600" mt="2">
                    {averageTime > 0 ? `השבוע הממוצע שלך הוא ${averageTime} דקות למשימה. המשכי כך!` : "התחילי לבצע משימות כדי לראות נתונים!"}
                </Text>
            </Box>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5} mb={10}>
                <Box p={5} shadow="lg" borderRadius="2xl" bg="blue.500" color="white">
                    <Text fontSize="sm" fontWeight="bold">זמן ממוצע למשימה</Text>
                    <Heading size="xl">{averageTime} דקות</Heading>
                    <Text fontSize="xs" mt={2}>מבוסס על {completedTasks.length} משימות</Text>
                </Box>
                <Box p={5} shadow="lg" borderWidth="1px" borderRadius="2xl" bg="white">
                    <Text fontSize="sm" color="gray.500" fontWeight="bold">סך הכל עבודה השבוע</Text>
                    <Heading size="xl" color="blue.600">{totalHours} שעות</Heading>
                </Box>
                <Box p={5} shadow="lg" borderWidth="1px" borderRadius="2xl" bg="white">
                    <Text fontSize="sm" color="gray.500" fontWeight="bold">דיוק בתכנון</Text>
                    <Heading size="xl" color="green.500">
                        {totalActualMinutes > 0 ? Math.round((totalMinutesPlanned / totalActualMinutes) * 100) : 0}%
                    </Heading>
                </Box>
            </SimpleGrid>

            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>
                
                <Box bg="white" p={6} borderRadius="2xl" boxShadow="md" borderWidth="1px" height="400px">
                    <Text fontWeight="bold" mb={4}>תכנון מול ביצוע (דקות)</Text>
                    <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={weeklyAccuracyData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="day" tick={{fontSize: 12}} />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar name="מתוכנן" dataKey="planned" fill="#8884d8" radius={[6, 6, 0, 0]} />
                            <Bar name="בפועל" dataKey="actual" fill="#82ca9d" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </Box>

                {/* 2. סטטוס משימות */}
                <Box bg="white" p={6} borderRadius="2xl" boxShadow="md" borderWidth="1px" height="400px">
                    <Text fontWeight="bold" mb={4}>הספק משימות</Text>
                    <ResponsiveContainer width="100%" height="90%">
                        <PieChart>
                            <Pie data={statusData} innerRadius="65%" outerRadius="90%" cornerRadius={8} paddingAngle={5} dataKey="value">
                                {statusData.map((entry, index) => <Cell key={index} fill={entry.fill} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </Box>

                <Box bg="white" p={6} borderRadius="2xl" boxShadow="md" borderWidth="1px" height="400px">
                    <Text fontWeight="bold" mb={4}>התפלגות עדיפויות</Text>
                    <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={priorityData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={35}>
                                {priorityData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </Box>
                <Box bg="white" p={6} borderRadius="2xl" boxShadow="md" borderWidth="1px" height="400px">
                    <Text fontWeight="bold" mb={4}>נפח עבודה יומי (דקות)</Text>
                    <ResponsiveContainer width="100%" height="90%">
                        <AreaChart data={dailyUsageData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="day" tick={{fontSize: 12}} />
                            <YAxis />
                            <Tooltip />
                            <Area type="monotone" dataKey="minutes" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} name="דקות" />
                        </AreaChart>
                    </ResponsiveContainer>
                </Box>

            </SimpleGrid>
        </Container>
    );
}