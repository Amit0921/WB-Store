/**
 * Daily Shop Expenses & Outflows API (Kolkata Bazar, Boriguma)
 * Interacts with Spring Boot backend (/api/v1/expenses) and PostgreSQL `expenses` table.
 */
import api from "./axiosConfig";

export const EXPENSE_CATEGORIES = [
  { id: "STAFF_TEA_FOOD", label: "Staff Food & Tea (नाश्ता / चाय खर्च)", icon: "coffee", color: "#E9A23B" },
  { id: "ELECTRICITY", label: "Electricity Bill (बिजली बिल)", icon: "zap", color: "#3B82F6" },
  { id: "GENERATOR_DIESEL", label: "Generator / Diesel / Petrol (जनरेटर / पेट्रोल)", icon: "flame", color: "#EF4444" },
  { id: "MARKETING_POSTERS", label: "Posters, Hoardings & Publicity (प्रचार / होर्डिंग)", icon: "tag", color: "#8B5CF6" },
  { id: "BAGS_PACKAGING", label: "Carry Bags & Packaging (कैरी बैग / पैकिंग)", icon: "package", color: "#10B981" },
  { id: "STAFF_SALARY", label: "Staff Salary & Advances (स्टाफ वेतन व एडवांस)", icon: "users", color: "#4C3CCE" },
  { id: "SHOP_MAINTENANCE", label: "Shop Maintenance & Cleaning (दुकान रखरखाव)", icon: "tool", color: "#6B7280" },
  { id: "LOCAL_TRANSPORT", label: "Local Transport / Auto / Coolie (लोकल भाड़ा)", icon: "truck", color: "#06B6D4" },
  { id: "MISCELLANEOUS", label: "Miscellaneous / Other (अन्य फुटकर खर्च)", icon: "file-text", color: "#64748B" },
];

export const getExpenses = async () => {
  const res = await api.get("/expenses");
  return res.data?.data || [];
};

export const saveExpense = async (expenseData) => {
  const payload = {
    ...expenseData,
    expenseDate: expenseData.date || expenseData.expenseDate || new Date().toISOString().split("T")[0],
  };
  if (expenseData.id && typeof expenseData.id === "number") {
    const res = await api.put(`/expenses/${expenseData.id}`, payload);
    return res.data?.data;
  } else {
    const res = await api.post("/expenses", payload);
    return res.data?.data;
  }
};

export const deleteExpense = async (expenseId) => {
  if (typeof expenseId === "number") {
    await api.delete(`/expenses/${expenseId}`);
  }
  return true;
};
