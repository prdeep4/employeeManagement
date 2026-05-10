import api from '../api/api';

const holidayService = {
  getMyCalendar: async () => {
    const response = await api.get('/holidays/my-calendar');
    return response.data;
  },

  /** Active shifts for profile dropdown (any authenticated user). */
  getShiftsForProfile: async () => {
    const response = await api.get('/holidays/shifts/for-profile');
    return response.data;
  },

  getCalendars: async () => {
    const response = await api.get('/holidays/calendars');
    return response.data;
  },
  createCalendar: async (body) => {
    const response = await api.post('/holidays/calendars', body);
    return response.data;
  },
  updateCalendar: async (id, body) => {
    const response = await api.put(`/holidays/calendars/${id}`, body);
    return response.data;
  },
  deleteCalendar: async (id) => {
    const response = await api.delete(`/holidays/calendars/${id}`);
    return response.data;
  },

  getCalendarDays: async (calendarId) => {
    const response = await api.get(`/holidays/calendars/${calendarId}/days`);
    return response.data;
  },
  createCalendarDay: async (calendarId, body) => {
    const response = await api.post(`/holidays/calendars/${calendarId}/days`, body);
    return response.data;
  },
  updateCalendarDay: async (calendarId, dayId, body) => {
    const response = await api.put(`/holidays/calendars/${calendarId}/days/${dayId}`, body);
    return response.data;
  },
  deleteCalendarDay: async (calendarId, dayId) => {
    const response = await api.delete(`/holidays/calendars/${calendarId}/days/${dayId}`);
    return response.data;
  },

  getShifts: async () => {
    const response = await api.get('/holidays/shifts');
    return response.data;
  },
  createShift: async (body) => {
    const response = await api.post('/holidays/shifts', body);
    return response.data;
  },
  updateShift: async (id, body) => {
    const response = await api.put(`/holidays/shifts/${id}`, body);
    return response.data;
  },
  deleteShift: async (id) => {
    const response = await api.delete(`/holidays/shifts/${id}`);
    return response.data;
  },
};

export default holidayService;
