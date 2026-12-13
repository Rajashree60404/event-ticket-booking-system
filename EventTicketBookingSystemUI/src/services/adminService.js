
import api from './api';

const adminService = {
  getEvents: async () => {
    const response = await api.get('/events');
    return response.data;
  },

  createEvent: async (eventData, image) => {
    const formData = new FormData();

    formData.append(
      'event',
      new Blob([JSON.stringify(eventData)], {
        type: 'application/json',
      })
    );

    if (image) {
      formData.append('image', image);
    }

    const response = await api.post('/events', formData);
    return response.data;
  },

  updateEvent: async (id, eventData, image) => {
    const formData = new FormData();

    formData.append(
      'event',
      new Blob([JSON.stringify(eventData)], {
        type: 'application/json',
      })
    );

    if (image) {
      formData.append('image', image);
    }

    const response = await api.put(`/events/${id}`, formData);
    return response.data;
  },

  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  addSeats: async (id, seats) => {
    const response = await api.post(`/events/${id}/add-seats`, {
      seats: Number(seats),
    });

    return response.data;
  },
};

export default adminService;
