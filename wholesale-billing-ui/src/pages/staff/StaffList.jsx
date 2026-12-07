import { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import Icon from "../../components/ui/Icon";
import { THEME } from "../../utils/theme";
import {
  getStaffList,
  saveStaff,
  getStaffAdvances,
  recordAdvance,
  getSalarySettlements,
  settleSalaryPayout,
} from "../../api/staffApi";
import { useToast } from "../../context/ToastContext";

export default function StaffList() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState("SALARY"); // "SALARY" | "STAFF" | "ADVANCES"
  const [staff, setStaff] = useState([]);
  const [advances, setAdvances] = useState([]);
  const [settlements, setSettlements] = useState([]);

  // Selected Month for Salary (default current month e.g. "2026-11")
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  // Modals
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffModalError, setStaffModalError] = useState("");
  const [staffSaving, setStaffSaving] = useState(false);

  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [advanceModalError, setAdvanceModalError] = useState("");
  const [advanceSaving, setAdvanceSaving] = useState(false);

  const [settleSaving, setSettleSaving] = useState(false);

  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  const [settleTarget, setSettleTarget] = useState(null);

  // Forms
  const [staffForm, setStaffForm] = useState({
    name: "",
    phone: "",
    role: "Counter Salesman",
    monthlySalary: "",
    status: "WORKING",
    joinedDate: new Date().toISOString().split("T")[0],
    address: "",
  });

  const [advanceForm, setAdvanceForm] = useState({
    staffId: "",
    staffName: "",
    date: new Date().toISOString().split("T")[0],
    amount: "",
    paymentMode: "CASH",
    purpose: "",
  });

  const [settleForm, setSettleForm] = useState({
    payoutDate: new Date().toISOString().split("T")[0],
    paymentMode: "CASH",
    notes: "",
  });

  const loadData = async () => {
    const [staffData, advData, settlData] = await Promise.all([
      getStaffList(),
      getStaffAdvances(),
      getSalarySettlements(),
    ]);
    setStaff(staffData || []);
    setAdvances(advData || []);
    setSettlements(settlData || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Staff Modal Open
  const handleOpenNewStaff = () => {
    setEditingStaff(null);
    setStaffForm({
      name: "",
      phone: "",
      role: "Counter Salesman",
      monthlySalary: "",
      status: "WORKING",
      joinedDate: new Date().toISOString().split("T")[0],
      address: "",
    });
    setStaffModalError("");
    setIsStaffModalOpen(true);
  };

  const handleOpenEditStaff = (stf) => {
    setEditingStaff(stf);
    setStaffForm({ ...stf });
    setStaffModalError("");
    setIsStaffModalOpen(true);
  };

  const handleSaveStaff = async (e) => {
    e.preventDefault();
    setStaffModalError("");
    if (!staffForm.name.trim()) {
      setStaffModalError("Full legal staff name is required to maintain payroll records.");
      return;
    }
    try {
      setStaffSaving(true);
      await saveStaff({
        ...(editingStaff ? { id: editingStaff.id } : {}),
        ...staffForm,
        monthlySalary: Number(staffForm.monthlySalary || 0),
      });
      toast.success(editingStaff ? "Staff profile updated successfully." : "New staff member registered in directory.");
      setIsStaffModalOpen(false);
      await loadData();
    } catch (err) {
      setStaffModalError(err.response?.data?.message || "Failed to save staff profile. Please verify details.");
    } finally {
      setStaffSaving(false);
    }
  };

  // Advance Modal Open
  const handleOpenAdvance = (targetStaff = null) => {
    const defaultStaff = targetStaff || staff.find((s) => s.status === "WORKING") || staff[0];
    setAdvanceForm({
      staffId: defaultStaff?.id || "",
      staffName: defaultStaff?.name || "",
      date: new Date().toISOString().split("T")[0],
      amount: "",
      paymentMode: "CASH",
      purpose: "",
    });
    setAdvanceModalError("");
    setIsAdvanceModalOpen(true);
  };

  const handleSaveAdvance = async (e) => {
    e.preventDefault();
    setAdvanceModalError("");
    const amt = Number(advanceForm.amount || 0);
    if (amt <= 0) {
      setAdvanceModalError("Advance disbursement amount must be greater than ₹0.00.");
      return;
    }

    try {
      setAdvanceSaving(true);
      await recordAdvance({
        ...advanceForm,
        amount: amt,
      });

      toast.success(`Salary advance of ₹${amt.toLocaleString("en-IN")} recorded successfully.`);
      setIsAdvanceModalOpen(false);
      await loadData();
    } catch (err) {
      setAdvanceModalError(err.response?.data?.message || "Failed to record advance disbursement.");
    } finally {
      setAdvanceSaving(false);
    }
  };

  // Salary Settlement Modal Open
  const handleOpenSettle = (stf, netPayable, totalAdv) => {
    setSettleTarget({
      staff: stf,
      netPayable,
      totalAdv,
    });
    setSettleForm({
      payoutDate: new Date().toISOString().split("T")[0],
      paymentMode: "CASH",
      notes: `Month-end settlement for ${selectedMonth}`,
    });
    setIsSettleModalOpen(true);
  };

  const handleSaveSettle = async (e) => {
    e.preventDefault();
    if (!settleTarget) return;

    try {
      setSettleSaving(true);
      await settleSalaryPayout({
        month: selectedMonth,
        staffId: settleTarget.staff.id,
        staffName: settleTarget.staff.name,
        monthlySalary: settleTarget.staff.monthlySalary,
        totalAdvances: settleTarget.totalAdv,
        netPaidAmount: settleTarget.netPayable,
        payoutDate: settleForm.payoutDate,
        paymentMode: settleForm.paymentMode,
        notes: settleForm.notes,
      });

      toast.success(`Month-end salary payout of ₹${settleTarget.netPayable.toLocaleString("en-IN")} settled for ${settleTarget.staff.name}.`);
      setIsSettleModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to process salary payout settlement.");
    } finally {
      setSettleSaving(false);
    }
  };

  // Computations for Active Staff
  const workingStaff = staff.filter((s) => s.status === "WORKING");
  const leftStaff = staff.filter((s) => s.status === "LEFT");
  const totalMonthlyCommitment = workingStaff.reduce((sum, s) => sum + (s.monthlySalary || 0), 0);

  // Month-filtered advances
  const monthAdvances = advances.filter((adv) => {
    const advMonth = adv.month || adv.monthPeriod || (adv.date ? String(adv.date).slice(0, 7) : "") || (adv.advanceDate ? String(adv.advanceDate).slice(0, 7) : "");
    const advDate = adv.date || adv.advanceDate || "";
    return advMonth === selectedMonth || (advDate && String(advDate).startsWith(selectedMonth));
  });
  const totalAdvancesInMonth = monthAdvances.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  return (
    <MainLayout>
      <PageHeader
        title="Staff Directory & Salary Register (स्टाफ व वेतन)"
        subtitle="Manage 6-10 shop salesmen, salary advances, and month-end net payouts for Kolkata Bazar, Boriguma"
        actions={
          <div style={{ display: "flex", gap: 10 }}>
            <Button
              variant="warning"
              size="md"
              onClick={() => handleOpenAdvance()}
              icon={<Icon name="credit-card" size={16} />}
            >
              Give Advance (एडवांस दें)
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleOpenNewStaff}
              icon={<Icon name="plus" size={16} />}
            >
              Add Staff Member (नया स्टाफ जोड़ें)
            </Button>
          </div>
        }
      />

      {/* KPI Stats */}
      <div className="grid-cols-4-responsive" style={{ marginBottom: 24 }}>
        <StatCard
          label="Active Salesmen & Staff"
          value={`${workingStaff.length} Employees`}
          subtext={`${leftStaff.length} past staff members`}
          iconName="users"
          variant="primary"
        />
        <StatCard
          label="Monthly Salary Commitment"
          value={`₹${totalMonthlyCommitment.toLocaleString("en-IN")}`}
          subtext="Base agreed monthly payroll"
          iconName="file-text"
          variant="info"
        />
        <StatCard
          label={`Advances in ${selectedMonth}`}
          value={`₹${totalAdvancesInMonth.toLocaleString("en-IN")}`}
          subtext={`${monthAdvances.length} mid-month cash/UPI advances`}
          iconName="trending-down"
          variant="warning"
        />
        <StatCard
          label="Net Balance Payable"
          value={`₹${Math.max(0, totalMonthlyCommitment - totalAdvancesInMonth).toLocaleString("en-IN")}`}
          subtext="After deducting advances"
          iconName="check-circle"
          variant="success"
        />
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button
          type="button"
          onClick={() => setActiveTab("SALARY")}
          style={{
            padding: "10px 18px",
            borderRadius: THEME.radius.md,
            border: `1px solid ${activeTab === "SALARY" ? THEME.colors.primary : THEME.colors.border}`,
            background: activeTab === "SALARY" ? THEME.colors.primary : "#FFFFFF",
            color: activeTab === "SALARY" ? "#FFFFFF" : THEME.colors.textPrimary,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Icon name="credit-card" size={16} color={activeTab === "SALARY" ? "#FFF" : "currentColor"} />
          Monthly Salary Sheet (मासिक वेतन शीट)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("STAFF")}
          style={{
            padding: "10px 18px",
            borderRadius: THEME.radius.md,
            border: `1px solid ${activeTab === "STAFF" ? THEME.colors.primary : THEME.colors.border}`,
            background: activeTab === "STAFF" ? THEME.colors.primary : "#FFFFFF",
            color: activeTab === "STAFF" ? "#FFFFFF" : THEME.colors.textPrimary,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Icon name="users" size={16} color={activeTab === "STAFF" ? "#FFF" : "currentColor"} />
          Staff Directory ({staff.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ADVANCES")}
          style={{
            padding: "10px 18px",
            borderRadius: THEME.radius.md,
            border: `1px solid ${activeTab === "ADVANCES" ? THEME.colors.primary : THEME.colors.border}`,
            background: activeTab === "ADVANCES" ? THEME.colors.primary : "#FFFFFF",
            color: activeTab === "ADVANCES" ? "#FFFFFF" : THEME.colors.textPrimary,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Icon name="clock" size={16} color={activeTab === "ADVANCES" ? "#FFF" : "currentColor"} />
          Advance History ({advances.length})
        </button>
      </div>

      {/* Tab 1: Monthly Salary Sheet */}
      {activeTab === "SALARY" && (
        <Card
          title="Monthly Salary & Balance Payout Register"
          subtitle="Real-time deduction of mid-month advances from agreed monthly salary"
          padding={0}
          action={
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary }}>Select Month:</span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{
                  height: 36,
                  padding: "0 10px",
                  borderRadius: THEME.radius.md,
                  border: `1px solid ${THEME.colors.border}`,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              />
            </div>
          }
        >
          <div className="table-responsive-container">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: `1px solid ${THEME.colors.border}` }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>EMPLOYEE / ROLE</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>MONTHLY SALARY</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>ADVANCES TAKEN</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>NET BALANCE PAYABLE</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>PAYOUT STATUS</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {workingStaff.map((stf) => {
                  const staffAdvs = monthAdvances.filter((a) => String(a.staffId) === String(stf.id));
                  const totalAdv = staffAdvs.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
                  const netPayable = Math.max(0, (Number(stf.monthlySalary) || 0) - totalAdv);

                  const isSettled = settlements.some(
                    (s) => (s.month === selectedMonth || s.monthPeriod === selectedMonth) && String(s.staffId) === String(stf.id)
                  );

                  return (
                    <tr
                      key={stf.id}
                      style={{
                        borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                        transition: "background 0.12s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "14px 16px", verticalAlign: "middle" }}>
                        <div style={{ fontWeight: 700, color: THEME.colors.textPrimary, fontSize: 14 }}>
                          {stf.name}
                        </div>
                        <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                          {stf.role} • 📞 {stf.phone}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "middle", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>
                          ₹{Number(stf.monthlySalary || 0).toLocaleString("en-IN")}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "middle", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 700, color: totalAdv > 0 ? THEME.colors.warningText : THEME.colors.textMuted }}>
                          {totalAdv > 0 ? `₹${totalAdv.toLocaleString("en-IN")}` : "₹ 0"}
                        </div>
                        {staffAdvs.length > 0 && (
                          <div style={{ fontSize: 11, color: THEME.colors.textMuted }}>
                            {staffAdvs.length} advance receipt(s)
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "middle", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 800, fontSize: 15, color: THEME.colors.primary }}>
                          ₹{netPayable.toLocaleString("en-IN")}
                        </div>
                        <div style={{ fontSize: 11, color: THEME.colors.textMuted }}>
                          Due for {selectedMonth}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "middle" }}>
                        {isSettled ? (
                          <Badge variant="success" size="sm">
                            Paid &amp; Settled (वेतन दिया)
                          </Badge>
                        ) : (
                          <Badge variant="warning" size="sm">
                            Pending Payout (बकाया)
                          </Badge>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "middle" }}>
                        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenAdvance(stf)}
                            title="Give advance"
                          >
                            + Advance
                          </Button>

                          {!isSettled && (
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleOpenSettle(stf, netPayable, totalAdv)}
                              title="Pay remaining salary balance"
                            >
                              Pay Balance (वेतन दें)
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 2: Staff Directory */}
      {activeTab === "STAFF" && (
        <Card
          title="Staff Directory & Master Records"
          subtitle="Showroom salesmen, counter helpers, and employees"
          padding={0}
        >
          <div className="table-responsive-container">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: `1px solid ${THEME.colors.border}` }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>NAME / ID</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>DESIGNATION / ROLE</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>PHONE &amp; ADDRESS</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>MONTHLY SALARY</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>STATUS</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((stf) => (
                  <tr
                    key={stf.id}
                    style={{
                      borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                      opacity: stf.status === "LEFT" ? 0.65 : 1,
                    }}
                  >
                    <td style={{ padding: "14px 16px", verticalAlign: "middle" }}>
                      <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>
                        {stf.name}
                      </div>
                      <div style={{ fontSize: 11, fontFamily: "monospace", color: THEME.colors.textSecondary }}>
                        {stf.staffCode || `STF-${stf.id}`} • Joined: {stf.joinedDate || "N/A"}
                      </div>
                    </td>

                    <td style={{ padding: "14px 16px", verticalAlign: "middle" }}>
                      <div style={{ fontWeight: 600, color: THEME.colors.textPrimary }}>
                        {stf.role}
                      </div>
                    </td>

                    <td style={{ padding: "14px 16px", verticalAlign: "middle" }}>
                      <div style={{ color: THEME.colors.textPrimary }}>📞 {stf.phone || "—"}</div>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                        {stf.address || "Boriguma"}
                      </div>
                    </td>

                    <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "middle", fontVariantNumeric: "tabular-nums" }}>
                      <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(stf.monthlySalary || 0).toLocaleString("en-IN")}
                      </div>
                    </td>

                    <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "middle" }}>
                      {stf.status === "WORKING" ? (
                        <Badge variant="success" size="sm">
                          Working (कार्यरत)
                        </Badge>
                      ) : (
                        <Badge variant="danger" size="sm">
                          Left (काम छोड़ दिया)
                        </Badge>
                      )}
                    </td>

                    <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "middle" }}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEditStaff(stf)}
                        title="Edit Staff Details"
                      >
                        <Icon name="edit" size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Advances History */}
      {activeTab === "ADVANCES" && (
        <Card
          title="Staff Advance Vouchers & Log"
          subtitle="All mid-month cash and digital advances disbursed to store employees"
          padding={0}
        >
          <div className="table-responsive-container">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#F1F5F9", borderBottom: `1px solid ${THEME.colors.border}` }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>DATE / VOUCHER</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>STAFF NAME</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>PURPOSE / REASON</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>MODE</th>
                  <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>ADVANCE AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {advances.map((adv) => (
                  <tr key={adv.id} style={{ borderBottom: `1px solid ${THEME.colors.borderSubtle}` }}>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>{adv.date || adv.advanceDate || "—"}</div>
                      <div style={{ fontSize: 11, fontFamily: "monospace", color: THEME.colors.textSecondary }}>{adv.advanceCode || `ADV-${adv.id}`}</div>
                    </td>
                    <td style={{ padding: "14px 16px", fontWeight: 600, color: THEME.colors.textPrimary }}>
                      {adv.staffName}
                    </td>
                    <td style={{ padding: "14px 16px", color: THEME.colors.textSecondary }}>
                      {adv.purpose || "Advance"}
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "center" }}>
                      <Badge variant={adv.paymentMode === "CASH" ? "warning" : "info"} size="sm">
                        {adv.paymentMode}
                      </Badge>
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 800, color: THEME.colors.warningText }}>
                      ₹{Number(adv.amount || 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal 1: Add / Edit Staff */}
      {isStaffModalOpen && (
        <Modal
          isOpen={isStaffModalOpen}
          onClose={() => setIsStaffModalOpen(false)}
          title={editingStaff ? "Edit Staff Profile" : "Add Staff Member (स्टाफ सदस्य जोड़ें)"}
          size="md"
        >
          <form onSubmit={handleSaveStaff} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {staffModalError && (
              <div
                style={{
                  background: THEME.colors.dangerBg,
                  border: `1px solid ${THEME.colors.dangerBorder}`,
                  color: THEME.colors.dangerText,
                  borderRadius: THEME.radius.md,
                  padding: "10px 14px",
                  fontSize: "12px",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Icon name="alert-circle" size={16} color={THEME.colors.danger} />
                <span>{staffModalError}</span>
              </div>
            )}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                Full Name (कर्मचारी का नाम) *
              </label>
              <Input
                placeholder="e.g. Ramesh Nayak"
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                required
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Phone Number (मोबाइल नंबर)
                </label>
                <Input
                  placeholder="e.g. 9437123456"
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Role / Designation (पद) *
                </label>
                <Input
                  placeholder="e.g. Senior Salesman (Menswear)"
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Monthly Agreed Salary ₹ (मासिक वेतन) *
                </label>
                <Input
                  type="number"
                  min="0"
                  placeholder="₹ 12,000"
                  value={staffForm.monthlySalary}
                  onChange={(e) => setStaffForm({ ...staffForm, monthlySalary: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Employment Status (स्थिति)
                </label>
                <select
                  value={staffForm.status}
                  onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value })}
                  style={{
                    width: "100%",
                    height: 40,
                    padding: "0 12px",
                    borderRadius: THEME.radius.md,
                    border: `1px solid ${THEME.colors.border}`,
                    fontSize: 13,
                    background: "#fff",
                  }}
                >
                  <option value="WORKING">Working (कार्यरत)</option>
                  <option value="LEFT">Left / Inactive (काम छोड़ दिया)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                Home Address (पता)
              </label>
              <Input
                placeholder="e.g. Kotpad Road, Boriguma"
                value={staffForm.address}
                onChange={(e) => setStaffForm({ ...staffForm, address: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <Button type="button" variant="ghost" onClick={() => setIsStaffModalOpen(false)} disabled={staffSaving}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={staffSaving} disabled={staffSaving}>
                Save Staff (सेव करें)
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal 2: Give Advance */}
      {isAdvanceModalOpen && (
        <Modal
          isOpen={isAdvanceModalOpen}
          onClose={() => setIsAdvanceModalOpen(false)}
          title="Disburse Staff Advance (वेतन एडवांस भुगतान)"
          size="md"
        >
          <form onSubmit={handleSaveAdvance} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {advanceModalError && (
              <div
                style={{
                  background: THEME.colors.dangerBg,
                  border: `1px solid ${THEME.colors.dangerBorder}`,
                  color: THEME.colors.dangerText,
                  borderRadius: THEME.radius.md,
                  padding: "10px 14px",
                  fontSize: "12px",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Icon name="alert-circle" size={16} color={THEME.colors.danger} />
                <span>{advanceModalError}</span>
              </div>
            )}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                Select Employee (स्टाफ चुनें) *
              </label>
              <select
                value={advanceForm.staffId}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  const found = staff.find((s) => String(s.id) === String(selectedId));
                  setAdvanceForm({
                    ...advanceForm,
                    staffId: selectedId,
                    staffName: found?.name || "",
                  });
                }}
                style={{
                  width: "100%",
                  height: 40,
                  padding: "0 12px",
                  borderRadius: THEME.radius.md,
                  border: `1px solid ${THEME.colors.border}`,
                  fontSize: 13,
                  fontWeight: 600,
                  background: "#fff",
                }}
              >
                {workingStaff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role} - ₹{s.monthlySalary}/mo)
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Advance Amount ₹ (एडवांस रकम) *
                </label>
                <Input
                  type="number"
                  min="100"
                  placeholder="₹ 1,000"
                  value={advanceForm.amount}
                  onChange={(e) => setAdvanceForm({ ...advanceForm, amount: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Disbursement Date (तारीख) *
                </label>
                <Input
                  type="date"
                  value={advanceForm.date}
                  onChange={(e) => setAdvanceForm({ ...advanceForm, date: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Payment Mode (भुगतान माध्यम)
                </label>
                <select
                  value={advanceForm.paymentMode}
                  onChange={(e) => setAdvanceForm({ ...advanceForm, paymentMode: e.target.value })}
                  style={{
                    width: "100%",
                    height: 40,
                    padding: "0 12px",
                    borderRadius: THEME.radius.md,
                    border: `1px solid ${THEME.colors.border}`,
                    fontSize: 13,
                    background: "#fff",
                  }}
                >
                  <option value="CASH">Cash (दुकान रोकड़)</option>
                  <option value="UPI">UPI (GooglePay / PhonePe)</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Purpose / Note (कारण)
                </label>
                <Input
                  placeholder="e.g. Festival advance, Medical, Family..."
                  value={advanceForm.purpose}
                  onChange={(e) => setAdvanceForm({ ...advanceForm, purpose: e.target.value })}
                />
              </div>
            </div>

            <div style={{ fontSize: 11, color: THEME.colors.textSecondary, background: "#F1F5F9", padding: "8px 12px", borderRadius: THEME.radius.sm }}>
              💡 <em>This advance will be automatically deducted from month-end salary payout and recorded in daily expenses.</em>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <Button type="button" variant="ghost" onClick={() => setIsAdvanceModalOpen(false)} disabled={advanceSaving}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={advanceSaving} disabled={advanceSaving}>
                Confirm Advance (एडवांस दर्ज करें)
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal 3: Settle Balance Salary */}
      {isSettleModalOpen && settleTarget && (
        <Modal
          isOpen={isSettleModalOpen}
          onClose={() => setIsSettleModalOpen(false)}
          title={`Settle Salary for ${settleTarget.staff.name} (${selectedMonth})`}
          size="md"
        >
          <form onSubmit={handleSaveSettle} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Breakup Card */}
            <div style={{ padding: "14px 16px", background: "#F8FAFC", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: THEME.colors.textSecondary }}>Monthly Agreed Salary:</span>
                <strong style={{ color: THEME.colors.textPrimary }}>₹{Number(settleTarget.staff.monthlySalary || 0).toLocaleString("en-IN")}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: THEME.colors.textSecondary }}>Less: Mid-month Advances Taken:</span>
                <strong style={{ color: THEME.colors.danger }}>- ₹{Number(settleTarget.totalAdv || 0).toLocaleString("en-IN")}</strong>
              </div>
              <div style={{ borderTop: `1px solid ${THEME.colors.border}`, paddingTop: 8, display: "flex", justifyContent: "space-between", fontSize: 15 }}>
                <span style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>Net Balance to Pay:</span>
                <strong style={{ fontWeight: 800, color: THEME.colors.success }}>₹{Number(settleTarget.netPayable || 0).toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Payout Date (भुगतान तारीख) *
                </label>
                <Input
                  type="date"
                  value={settleForm.payoutDate}
                  onChange={(e) => setSettleForm({ ...settleForm, payoutDate: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Payment Method (भुगतान माध्यम)
                </label>
                <select
                  value={settleForm.paymentMode}
                  onChange={(e) => setSettleForm({ ...settleForm, paymentMode: e.target.value })}
                  style={{
                    width: "100%",
                    height: 40,
                    padding: "0 12px",
                    borderRadius: THEME.radius.md,
                    border: `1px solid ${THEME.colors.border}`,
                    fontSize: 13,
                    background: "#fff",
                  }}
                >
                  <option value="CASH">Cash (दुकान रोकड़)</option>
                  <option value="BANK_TRANSFER">Bank Transfer (NEFT / IMPS)</option>
                  <option value="UPI">UPI (GooglePay / PhonePe)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                Payment Note / Memo
              </label>
              <Input
                value={settleForm.notes}
                onChange={(e) => setSettleForm({ ...settleForm, notes: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Button type="button" variant="ghost" onClick={() => setIsSettleModalOpen(false)} disabled={settleSaving}>
                Cancel
              </Button>
              <Button type="submit" variant="success" loading={settleSaving} disabled={settleSaving}>
                Confirm &amp; Disburse ₹{Number(settleTarget.netPayable || 0).toLocaleString("en-IN")}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </MainLayout>
  );
}
