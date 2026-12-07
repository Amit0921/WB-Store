/**
 * Sourcing Trips & Bulk Garment Purchases API (Kolkata Bazar)
 * Interacts with Spring Boot backend (/api/v1/sourcing) and PostgreSQL `sourcing_trips` table.
 */
import api from "./axiosConfig";

export const getSourcingTrips = async () => {
  const res = await api.get("/sourcing");
  return res.data?.data || [];
};

export const saveSourcingTrip = async (tripData) => {
  if (tripData.id && typeof tripData.id === "number") {
    const res = await api.put(`/sourcing/${tripData.id}`, tripData);
    return res.data?.data;
  } else {
    const res = await api.post("/sourcing", tripData);
    return res.data?.data;
  }
};

export const deleteSourcingTrip = async (tripId) => {
  if (typeof tripId === "number") {
    await api.delete(`/sourcing/${tripId}`);
  }
  return true;
};
