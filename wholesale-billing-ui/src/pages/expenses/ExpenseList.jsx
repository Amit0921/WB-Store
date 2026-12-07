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
import { getExpenses, saveExpense, deleteExpense, EXPENSE_CATEGORIES } from "../../api/expenseApi";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

export default function ExpenseList() {
  const toast = useToast();
  const [expenses, setExpenses] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Form State
  const initialForm = {
    date: new Date().toISOString().split("T")[0],
    category: "STAFF_TEA_FOOD",
    title: "",
    amount: "",
    paymentMode: "CASH",
    paidTo: "",
    voucherNo: "",
    notes: "",
  };
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    const list = await getExpenses();
    setExpenses(list || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewModal = () => {
    setEditingExpense(null);
    setForm(initialForm);
    setModalError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingExpense(item);
    setForm({
      ...item,
    });
    setModalError("");
    setIsModalOpen(true);
  };

  const amountVal = Number(form.amount || 0);
  const isCashExceedingLimit = form.paymentMode === "CASH" && amountVal > 10000;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");
    if (!form.title.trim()) {
      setModalError("Expense description and particulars are required.");
      return;
    }
    if (amountVal <= 0) {
      setModalError("Expense amount must be greater than ₹0.00.");
      return;
    }

    try {
      setSaving(true);
      await saveExpense({
        ...(editingExpense ? { id: editingExpense.id } : {}),
        ...form,
        amount: amountVal,
      });

      toast.success(editingExpense ? "Expense voucher updated successfully." : "Daily shop expense recorded successfully.");
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to record expense entry. Please verify server connectivity.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      setDeleting(true);
      await deleteExpense(deleteTargetId);
      toast.success("Expense voucher record removed successfully.");
      setDeleteTargetId(null);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete expense record.");
    } finally {
      setDeleting(false);
    }
  };

  // Date filters
  const todayStr = new Date().toISOString().split("T")[0];
  const currentMonthStr = todayStr.slice(0, 7); // e.g. "2026-11"

  const filteredExpenses = expenses.filter((exp) => {
    const matchCat = categoryFilter === "ALL" || exp.category === categoryFilter;
    const matchPay = paymentFilter === "ALL" || exp.paymentMode === paymentFilter;
    const matchSearch =
      !searchQuery.trim() ||
      exp.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.paidTo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.voucherNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchPay && matchSearch;
  });

  // KPI calculations
  const totalAllExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const todayExpenses = expenses
    .filter((e) => e.date === todayStr)
    .reduce((sum, e) => sum + (e.amount || 0), 0);
  const cashExpenses = expenses
    .filter((e) => e.paymentMode === "CASH")
    .reduce((sum, e) => sum + (e.amount || 0), 0);
  const digitalExpenses = expenses
    .filter((e) => e.paymentMode !== "CASH")
    .reduce((sum, e) => sum + (e.amount || 0), 0);

  const getCategoryDetails = (catId) => {
    return EXPENSE_CATEGORIES.find((c) => c.id === catId) || {
      label: catId,
      color: "#6B7280",
    };
  };

  return (
    <MainLayout>
      <PageHeader
        title="Daily Shop Expenses (दुकान खर्च)"
        subtitle="Manage daily shop running costs (staff tea/snacks, electricity, diesel, posters, packaging, salaries)"
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={openNewModal}
            icon={<Icon name="plus" size={16} />}
          >
            Record Shop Expense (खर्च दर्ज करें)
          </Button>
        }
      />

      {/* KPI Stat Cards */}
      <div className="grid-cols-4-responsive" style={{ marginBottom: 24 }}>
        <StatCard
          label="Total Shop Expenses"
          value={`₹${totalAllExpenses.toLocaleString("en-IN")}`}
          subtext={`${expenses.length} expense vouchers recorded`}
          iconName="trending-down"
          variant="danger"
        />
        <StatCard
          label="Today's Expenses"
          value={`₹${todayExpenses.toLocaleString("en-IN")}`}
          subtext="Store expenses incurred today"
          iconName="clock"
          variant="warning"
        />
        <StatCard
          label="Cash Outflow (रोकड़)"
          value={`₹${cashExpenses.toLocaleString("en-IN")}`}
          subtext="Cash drawer disbursements"
          iconName="inr"
          variant="info"
        />
        <StatCard
          label="Bank & Digital Outflow"
          value={`₹${digitalExpenses.toLocaleString("en-IN")}`}
          subtext="UPI / Net banking payments"
          iconName="credit-card"
          variant="success"
        />
      </div>

      {/* Main Expense Register */}
      <Card
        title="Shop Expense Register & Vouchers"
        subtitle="Daily ledger of all store operational outflows and payments"
        padding={0}
      >
        {/* Filters */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
            background: "#F8FAFC",
          }}
        >
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ minWidth: 200 }}>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  width: "100%",
                  height: 38,
                  padding: "0 12px",
                  borderRadius: THEME.radius.md,
                  border: `1px solid ${THEME.colors.border}`,
                  fontSize: 13,
                  fontWeight: 600,
                  background: "#fff",
                }}
              >
                <option value="ALL">All Categories (सभी खर्च)</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ minWidth: 150 }}>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                style={{
                  width: "100%",
                  height: 38,
                  padding: "0 12px",
                  borderRadius: THEME.radius.md,
                  border: `1px solid ${THEME.colors.border}`,
                  fontSize: 13,
                  fontWeight: 600,
                  background: "#fff",
                }}
              >
                <option value="ALL">All Payment Modes</option>
                <option value="CASH">Cash (रोकड़)</option>
                <option value="UPI">UPI (GooglePay/PhonePe)</option>
                <option value="BANK_TRANSFER">Bank Transfer (NEFT)</option>
              </select>
            </div>
          </div>

          <div style={{ minWidth: 260 }}>
            <Input
              placeholder="Search particulars, payee, voucher #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon="search"
              size="sm"
            />
          </div>
        </div>

        {/* Expenses Table */}
        <div className="table-responsive-container">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F1F5F9", borderBottom: `1px solid ${THEME.colors.border}` }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>DATE / VOUCHER</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>CATEGORY</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>PARTICULARS / DETAILS</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>PAID TO / VENDOR</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>MODE</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>AMOUNT</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 40, textAlign: "center", color: THEME.colors.textMuted }}>
                    No expense records found.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => {
                  const cat = getCategoryDetails(exp.category);
                  return (
                    <tr
                      key={exp.id}
                      style={{
                        borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                        transition: "background 0.12s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>
                          {exp.date}
                        </div>
                        <div style={{ fontSize: 11, fontFamily: "monospace", color: THEME.colors.textSecondary }}>
                          {exp.id}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "3px 10px",
                            borderRadius: THEME.radius.full,
                            fontSize: 11,
                            fontWeight: 700,
                            background: `${cat.color}18`,
                            color: cat.color,
                          }}
                        >
                          {cat.label.split("(")[0].trim()}
                        </span>
                      </td>

                      <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 600, color: THEME.colors.textPrimary }}>
                          {exp.title}
                        </div>
                        {exp.notes && (
                          <div style={{ fontSize: 11, color: THEME.colors.textSecondary, marginTop: 2 }}>
                            {exp.notes}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 600, color: THEME.colors.textPrimary }}>
                          {exp.paidTo || "—"}
                        </div>
                        {exp.voucherNo && (
                          <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                            Ref: {exp.voucherNo}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "top" }}>
                        <Badge
                          variant={exp.paymentMode === "CASH" ? "warning" : "info"}
                          size="sm"
                        >
                          {exp.paymentMode}
                        </Badge>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "top", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 800, fontSize: 14, color: THEME.colors.danger }}>
                          ₹{Number(exp.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "top" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditModal(exp)}
                            title="Edit"
                          >
                            <Icon name="edit" size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(exp.id)}
                            title="Delete"
                          >
                            <Icon name="trash" size={14} color={THEME.colors.danger} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Expense Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingExpense ? "Edit Shop Expense" : "Record Daily Shop Expense (दुकान खर्च दर्ज करें)"}
          size="md"
        >
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {modalError && (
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
                <span>{modalError}</span>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Date (खर्च की तारीख) *
                </label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Expense Category (खर्च का वर्ग) *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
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
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                Particulars / Description (खर्च का विवरण) *
              </label>
              <Input
                placeholder="e.g. TPCODL Electricity Bill, Staff evening tea & samosas, Generator diesel..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Amount ₹ (रकम) *
                </label>
                <Input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="₹ 0.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Payment Mode (भुगतान का प्रकार) *
                </label>
                <select
                  value={form.paymentMode}
                  onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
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
                  <option value="CASH">Cash (रोकड़)</option>
                  <option value="UPI">UPI (GooglePay / PhonePe / Paytm)</option>
                  <option value="BANK_TRANSFER">Bank Transfer (NEFT / RTGS)</option>
                  <option value="CHEQUE">Cheque</option>
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Paid To / Vendor Name (किसे भुगतान किया)
                </label>
                <Input
                  placeholder="e.g. TPCODL, Tea Stall, Petrol Pump..."
                  value={form.paidTo}
                  onChange={(e) => setForm({ ...form, paidTo: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Bill / Receipt No (बिल नंबर)
                </label>
                <Input
                  placeholder="e.g. EB-8902 or Cash Slip"
                  value={form.voucherNo}
                  onChange={(e) => setForm({ ...form, voucherNo: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                Additional Notes (अतिरिक्त टिप्पणी)
              </label>
              <Input
                placeholder="Optional notes or details..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            {/* Income Tax Section 40A(3) Compliance Alert */}
            {isCashExceedingLimit && (
              <div
                style={{
                  padding: "12px 14px",
                  background: "#FFF1F2",
                  borderRadius: THEME.radius.md,
                  border: "1px solid #FECDD3",
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                }}
              >
                <Icon name="alert-triangle" size={18} color={THEME.colors.danger} />
                <div style={{ fontSize: 12, color: THEME.colors.dangerText, lineHeight: 1.4 }}>
                  <strong>Income Tax Section 40A(3) Warning:</strong> Cash expense payment exceeds ₹10,000. Any business payment exceeding ₹10,000 in cash per day is disallowed in tax audits. Please consider paying via <strong>UPI or Bank Transfer</strong>.
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} disabled={saving}>
                Cancel (रद्द करें)
              </Button>
              <Button type="submit" variant="primary" loading={saving} disabled={saving}>
                {editingExpense ? "Update Expense" : "Record Expense (दर्ज करें)"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirm Expense Removal Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Expense Voucher"
        subtitle="Shop Expenditure Ledger"
        message="Are you sure you want to remove this expense voucher? This action will permanently remove it from the daily store expenditure register."
        confirmText="Delete Voucher"
        cancelText="Keep Voucher"
        variant="danger"
        loading={deleting}
      />
    </MainLayout>
  );
}
