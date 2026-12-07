/**
 * Staff Directory & Salary Advance Register API (Kolkata Bazar, Boriguma)
 * Interacts with Spring Boot backend (/api/v1/staff) and PostgreSQL `staff` tables.
 */
import api from "./axiosConfig";

export const getStaffList = async () => {
  const res = await api.get("/staff");
  const data = res.data?.data;
  if (Array.isArray(data)) {
    return data.map((s) => ({
      ...s,
      monthlySalary: Number(s.monthlySalary || 0),
    }));
  }
  return [];
};

export const saveStaff = async (staffData) => {
  if (staffData.id && typeof staffData.id === "number") {
    const res = await api.put(`/staff/${staffData.id}`, staffData);
    return res.data?.data;
  } else {
    const res = await api.post("/staff", staffData);
    return res.data?.data;
  }
};

export const getStaffAdvances = async (monthFilter = null) => {
  const params = monthFilter ? { month: monthFilter } : {};
  const res = await api.get("/staff/advances", { params });
  const data = res.data?.data;
  if (Array.isArray(data)) {
    return data.map((adv) => ({
      ...adv,
      date: adv.date || adv.advanceDate || "",
      month: adv.month || adv.monthPeriod || (adv.advanceDate ? String(adv.advanceDate).slice(0, 7) : ""),
    }));
  }
  return [];
};

export const recordAdvance = async (advanceData) => {
  const res = await api.post("/staff/advances", {
    staffId: Number(advanceData.staffId),
    advanceDate: advanceData.date,
    amount: Number(advanceData.amount),
    paymentMode: advanceData.paymentMode,
    purpose: advanceData.purpose,
    monthPeriod: advanceData.date ? advanceData.date.slice(0, 7) : new Date().toISOString().slice(0, 7),
  });
  return res.data?.data;
};

export const getSalarySettlements = async (month = null) => {
  const params = month ? { month } : {};
  const res = await api.get("/staff/settlements", { params });
  const data = res.data?.data;
  if (Array.isArray(data)) {
    return data.map((s) => ({
      ...s,
      month: s.month || s.monthPeriod || "",
      netPaidAmount: Number(s.netPaidAmount || 0),
      totalAdvances: Number(s.totalAdvances || 0),
      monthlySalary: Number(s.monthlySalary || 0),
    }));
  }
  return [];
};

export const settleSalaryPayout = async (settlementData) => {
  const res = await api.post("/staff/settlements", {
    staffId: Number(settlementData.staffId),
    monthPeriod: settlementData.month,
    payoutDate: settlementData.payoutDate,
    paymentMode: settlementData.paymentMode,
    notes: settlementData.notes,
  });
  return res.data?.data;
};
