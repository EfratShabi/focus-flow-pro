import { createSlice } from "@reduxjs/toolkit";
import Tasks from "../mockData";

const calculateEndTime = (startTime, durationMinutes) => {
   if (!startTime || !durationMinutes) return null;
   const [hours, minutes] = startTime.split(':').map(Number);
   let totalMinutes = hours * 60 + minutes + Number(durationMinutes);
   const newHours = Math.floor(totalMinutes / 60) % 24;
   const newMinutes = totalMinutes % 60;
   const formattedHours = String(newHours).padStart(2, '0');
   const formattedMinutes = String(newMinutes).padStart(2, '0');
   return `${formattedHours}:${formattedMinutes}`;
};


export const tasksSlice = createSlice({
   name: 'tasks',
   initialState: Tasks,
   reducers: {
      addTask: (state, action) => {
         state.push(action.payload);
      },
      deleteTask: (state, action) => {
         return state.filter(task => task.id !== action.payload);
      },
      updateTaskStatus: (state, action) => {
         const taskToUpdate = state.find(task => task.id === action.payload)
         if (taskToUpdate) {
            if (taskToUpdate.status === 'To Do') {
               taskToUpdate.status = 'Done';
            } else {
               taskToUpdate.status = 'To Do';
            }
         }
      },
      updateTaskDate: (state, action) => {
         const { id, date, startTime } = action.payload;
         const task = state.find(t => t.id === id)
         if (task) {
            task.date = date;
            task.startTime = startTime;
            if (startTime && task.estimatedTime) {
               task.endTime = calculateEndTime(startTime, task.estimatedTime);
            }
            else
               task.endTime = null;
         }
      },
      completeTask: (state, action) => {
         const { id, actualMinutes } = action.payload;
         const task = state.find(t => t.id === id);
         if (task) {
            task.status = 'Done';
            // אנחנו שומרים כמה זמן זה לקח באמת לטובת הגרפים
            task.actualTime = actualMinutes;
         }
      },
      editTask: (state, action) => {
         const taskEdit = state.find(task => task.id === action.payload.id)
         if (taskEdit) {
            taskEdit.priority = action.payload.priority
            taskEdit.estimatedTime = action.payload.estimatedTime
            taskEdit.title = action.payload.title
            taskEdit.description = action.payload.description
         }
      },
      updateActualTime: (state, action) => {
         const task = state.find(t => t.id === action.payload.id)
         if (task) {
            task.actualTime = action.payload.actualTime;
         }
      }
   }
});


export default tasksSlice.reducer;
export const { deleteTask } = tasksSlice.actions;
export const { addTask } = tasksSlice.actions;
export const { updateTaskStatus } = tasksSlice.actions;
export const { editTask } = tasksSlice.actions;
export const { updateActualTime } = tasksSlice.actions;
export const { updateTaskDate } = tasksSlice.actions;
export const {completeTask}= tasksSlice.actions;

