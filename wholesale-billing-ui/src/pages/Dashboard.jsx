import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { getDashboardMetrics } from "../api/reportApi";
import { getSourcingTrips } from "../api/sourcingApi";
import { getExpenses } from "../api/expenseApi";
import { getStaffList, getStaffAdvances } from "../api/staffApi";
import { THEME } from "../utils/theme";
import { STORE_CONFIG } from "../utils/storeConfig";
import Icon from "../components/ui/Icon";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import StatCard from "../components/ui/StatCard";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import BulkRetailSettlementModal from "../components/billing/BulkRetailSettlementModal";

export default function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [sourcingTrips, setSourcingTrips] = useState([]);
  const [shopExpenses, setShopExpenses] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [staffAdvances, setStaffAdvances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [metricsData, tripsData, expData, staffData, advancesData] = await Promise.all([
        getDashboardMetrics(),
        getSourcingTrips(),
        getExpenses(),
        getStaffList(),
        getStaffAdvances(),
      ]);
      if (metricsData) setMetrics(metricsData);
      setSourcingTrips(tripsData || []);
      setShopExpenses(expData || []);
      setStaffList(staffData || []);
      setStaffAdvances(advancesData || []);
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const displayName = (user?.fullName || user?.username || "Admin").split(" ")[0];

  const currentDateFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Financial Aggregations
  const totalSalesRevenue = Number(metrics?.monthSales || metrics?.todaySales || 0);
  const todaySales = Number(metrics?.todaySales || 0);
  const todayCollections = Number(metrics?.todayPayments || 0);
  const totalReceivablesDue = Number(metrics?.totalOutstandingDue || 0);

  // Sourcing Totals
  const totalSourcedLanded = sourcingTrips.reduce((acc, t) => acc + (t.totalLandedCost || 0), 0);
  const totalSourcedGoods = sourcingTrips.reduce((acc, t) => acc + (t.goodsAmount || 0), 0);
  const totalSourcingExpenses = sourcingTrips.reduce((acc, t) => acc + (t.totalExpenses || 0), 0);

  // Shop Expenses Totals
  const totalExpenses = shopExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const cashExpenses = shopExpenses.filter((e) => e.paymentMode === "CASH").reduce((acc, e) => acc + (e.amount || 0), 0);
  const digitalExpenses = shopExpenses.filter((e) => e.paymentMode !== "CASH").reduce((acc, e) => acc + (e.amount || 0), 0);

  // Staff Totals
  const activeStaffCount = staffList.filter((s) => s.status === "WORKING").length;
  const totalMonthlyPayroll = staffList.filter((s) => s.status === "WORKING").reduce((acc, s) => acc + (s.monthlySalary || 0), 0);

  // Total Business Outflows (Purchases Landed + Shop Expenses)
  const totalBusinessOutflow = totalSourcedLanded + totalExpenses;

  // Composition Scheme Form CMP-08 Tax (1.0% of Gross Sales)
  const cmp08TotalTax = Math.round(totalSalesRevenue * STORE_CONFIG.gst.compositionTaxRate);
  const cmp08Cgst = Math.round(totalSalesRevenue * STORE_CONFIG.gst.cgstSplitRate);
  const cmp08Sgst = Math.round(totalSalesRevenue * STORE_CONFIG.gst.sgstSplitRate);

  // Presumptive Taxation Section 44AD (ITR-4 Sugam)
  // Assuming 40% digital and 60% cash split if exact ledger split is not explicitly keyed
  const estimatedDigitalTurnover = totalSalesRevenue * 0.4;
  const estimatedCashTurnover = totalSalesRevenue * 0.6;
  const presumptiveDigitalProfit = Math.round(estimatedDigitalTurnover * STORE_CONFIG.itr.digitalPresumptiveProfitRate); // 6%
  const presumptiveCashProfit = Math.round(estimatedCashTurnover * STORE_CONFIG.itr.cashPresumptiveProfitRate); // 8%
  const totalPresumptiveProfit = presumptiveDigitalProfit + presumptiveCashProfit;

  return (
    <MainLayout>
      {/* Header */}
      <PageHeader
        title={`${greeting}, ${displayName}`}
        subtitle={`${currentDateFormatted} • Kolkata Bazar (Boriguma) Commercial & Ledger Center`}
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              variant="outline"
              size="md"
              onClick={() => setShowBulkModal(true)}
              icon={<Icon name="moon" size={15} color={THEME.colors.warning} />}
            >
              Day Close (काउंटर बंद)
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => navigate("/billing/retail")}
              icon={<Icon name="zap" size={15} color={THEME.colors.primary} />}
            >
              Retail Counter POS
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => navigate("/sourcing")}
              icon={<Icon name="package" size={15} color={THEME.colors.info} />}
            >
              Sourcing Trips
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate("/invoices/new")}
              icon={<Icon name="plus" size={15} />}
            >
              New Wholesale Bill
            </Button>
            <Button
              variant="success"
              size="md"
              onClick={() => navigate("/payments/create")}
              icon={<Icon name="credit-card" size={15} />}
            >
              Collect Due
            </Button>
          </div>
        }
      />

      {/* 4 Financial KPI Stat Cards */}
      <div className="grid-cols-4-responsive" style={{ marginBottom: 24 }}>
        <StatCard
          label="Today's Sales Revenue"
          value={`₹${todaySales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
          subtext={`${metrics?.todayInvoicesCount || 0} bills issued today`}
          iconName="file-text"
          variant="primary"
          loading={loading}
          onClick={() => navigate("/invoices")}
        />

        <StatCard
          label="Collections Today"
          value={`₹${todayCollections.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
          subtext="Cash &amp; UPI settlements"
          iconName="credit-card"
          variant="success"
          loading={loading}
          onClick={() => navigate("/payments")}
        />

        <StatCard
          label="Total Receivables Due"
          value={`₹${totalReceivablesDue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
          subtext="Total unsettled market balance"
          iconName="alert-triangle"
          variant="danger"
          loading={loading}
          onClick={() => navigate("/reports/dues")}
        />

        <StatCard
          label="Registered Wholesale Clients"
          value={metrics?.activeCustomers ?? "—"}
          subtext="Active dealer client accounts"
          iconName="users"
          variant="info"
          loading={loading}
          onClick={() => navigate("/customers")}
        />
      </div>

      {/* Store Executive P&L & Cash Position Panel */}
      <div style={{ marginBottom: 24 }}>
        <Card
          title="Store Financial Health & True Outflows (दुकान का शुद्ध हिसाब-किताब)"
          subtitle="Real-time visibility into garment purchases, logistics, store expenses, staff salaries and tax reserves"
          padding={20}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
            {/* Box 1: Sourcing & Garment Landed Cost */}
            <div
              style={{
                padding: "16px 18px",
                borderRadius: THEME.radius.md,
                background: "#F8FAFC",
                border: `1px solid ${THEME.colors.border}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                cursor: "pointer",
              }}
              onClick={() => navigate("/sourcing")}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.textSecondary, textTransform: "uppercase" }}>
                    Bulk Sourcing &amp; Landed
                  </span>
                  <Badge variant="primary" size="sm">
                    {sourcingTrips.length} Batches
                  </Badge>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.colors.textPrimary, fontVariantNumeric: "tabular-nums" }}>
                  ₹{totalSourcedLanded.toLocaleString("en-IN")}
                </div>
              </div>
              <div style={{ fontSize: 11, color: THEME.colors.textSecondary, marginTop: 10, borderTop: `1px solid ${THEME.colors.borderSubtle}`, paddingTop: 8 }}>
                Goods ₹{totalSourcedGoods.toLocaleString("en-IN")} + Freight/Travel ₹{totalSourcingExpenses.toLocaleString("en-IN")}
              </div>
            </div>

            {/* Box 2: Daily Store Running Expenses */}
            <div
              style={{
                padding: "16px 18px",
                borderRadius: THEME.radius.md,
                background: "#FFFBEB",
                border: "1px solid #FDE68A",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                cursor: "pointer",
              }}
              onClick={() => navigate("/expenses")}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.warningText, textTransform: "uppercase" }}>
                    Daily Shop Expenses (दुकान खर्च)
                  </span>
                  <Badge variant="warning" size="sm">
                    {shopExpenses.length} Vouchers
                  </Badge>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.colors.warningText, fontVariantNumeric: "tabular-nums" }}>
                  ₹{totalExpenses.toLocaleString("en-IN")}
                </div>
              </div>
              <div style={{ fontSize: 11, color: THEME.colors.textSecondary, marginTop: 10, borderTop: "1px solid #FDE68A", paddingTop: 8 }}>
                Cash ₹{cashExpenses.toLocaleString("en-IN")} • UPI/Bank ₹{digitalExpenses.toLocaleString("en-IN")}
              </div>
            </div>

            {/* Box 3: Staff Salaries & Advances */}
            <div
              style={{
                padding: "16px 18px",
                borderRadius: THEME.radius.md,
                background: "#EEF0FD",
                border: "1px solid #C7D2FE",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                cursor: "pointer",
              }}
              onClick={() => navigate("/staff")}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.primary, textTransform: "uppercase" }}>
                    Staff Payroll (स्टाफ व वेतन)
                  </span>
                  <Badge variant="info" size="sm">
                    {activeStaffCount} Working
                  </Badge>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.colors.primary, fontVariantNumeric: "tabular-nums" }}>
                  ₹{totalMonthlyPayroll.toLocaleString("en-IN")} / mo
                </div>
              </div>
              <div style={{ fontSize: 11, color: THEME.colors.textSecondary, marginTop: 10, borderTop: "1px solid #C7D2FE", paddingTop: 8 }}>
                {staffAdvances.length} mid-month advances logged
              </div>
            </div>

            {/* Box 4: Total Outflow */}
            <div
              style={{
                padding: "16px 18px",
                borderRadius: THEME.radius.md,
                background: "#FFF1F2",
                border: "1px solid #FECDD3",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.dangerText, textTransform: "uppercase" }}>
                    Total Deployments &amp; Expenses
                  </span>
                  <Badge variant="danger" size="sm">
                    All Outflows
                  </Badge>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: THEME.colors.dangerText, fontVariantNumeric: "tabular-nums" }}>
                  ₹{totalBusinessOutflow.toLocaleString("en-IN")}
                </div>
              </div>
              <div style={{ fontSize: 11, color: THEME.colors.textSecondary, marginTop: 10, borderTop: "1px solid #FECDD3", paddingTop: 8 }}>
                Sourced inventory + Store running costs
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Government Tax & Regulatory Analytics (Composition Rule 49 & Sec 44AD) */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
          {/* Card 1: GST Composition Form CMP-08 Reserve */}
          <div
            style={{
              padding: "18px 20px",
              background: "#FFFFFF",
              borderRadius: THEME.radius.lg,
              border: `1px solid ${THEME.colors.border}`,
              boxShadow: THEME.shadows.card,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.textPrimary }}>
                  GST Composition Reserve (Form CMP-08)
                </div>
                <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                  1.0% Gross Turnover backend tax (Section 10 / Rule 49)
                </div>
              </div>
              <Badge variant="info" size="sm">
                Odisha (Code 21)
              </Badge>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: THEME.colors.primary, fontVariantNumeric: "tabular-nums" }}>
                ₹{cmp08TotalTax.toLocaleString("en-IN")}
              </span>
              <span style={{ fontSize: 12, color: THEME.colors.textSecondary }}>
                tax liability on ₹{totalSalesRevenue.toLocaleString("en-IN")} turnover
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "10px 12px", background: "#F8FAFC", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}`, fontSize: 12 }}>
              <div>
                <span style={{ color: THEME.colors.textSecondary }}>CGST (0.5%):</span>{" "}
                <strong style={{ color: THEME.colors.textPrimary }}>₹{cmp08Cgst.toLocaleString("en-IN")}</strong>
              </div>
              <div>
                <span style={{ color: THEME.colors.textSecondary }}>SGST (0.5%):</span>{" "}
                <strong style={{ color: THEME.colors.textPrimary }}>₹{cmp08Sgst.toLocaleString("en-IN")}</strong>
              </div>
            </div>
            <div style={{ fontSize: 11, color: THEME.colors.textMuted, marginTop: 8 }}>
              📌 Customer bills show 0% tax. Due quarterly on 18th of month following quarter.
            </div>
          </div>

          {/* Card 2: Section 44AD Presumptive Business Profit (ITR-4 Sugam) */}
          <div
            style={{
              padding: "18px 20px",
              background: "#FFFFFF",
              borderRadius: THEME.radius.lg,
              border: `1px solid ${THEME.colors.border}`,
              boxShadow: THEME.shadows.card,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.textPrimary }}>
                  Presumptive Profit Analytics (Section 44AD / ITR-4)
                </div>
                <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                  6% Digital Sales (UPI/Bank) + 8% Cash Sales
                </div>
              </div>
              <Badge variant="success" size="sm">
                ITR-4 (Sugam)
              </Badge>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: THEME.colors.success, fontVariantNumeric: "tabular-nums" }}>
                ₹{totalPresumptiveProfit.toLocaleString("en-IN")}
              </span>
              <span style={{ fontSize: 12, color: THEME.colors.textSecondary }}>
                estimated taxable presumptive business income
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "10px 12px", background: "#F8FAFC", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}`, fontSize: 12 }}>
              <div>
                <span style={{ color: THEME.colors.textSecondary }}>Digital @ 6%:</span>{" "}
                <strong style={{ color: THEME.colors.textPrimary }}>₹{presumptiveDigitalProfit.toLocaleString("en-IN")}</strong>
              </div>
              <div>
                <span style={{ color: THEME.colors.textSecondary }}>Cash @ 8%:</span>{" "}
                <strong style={{ color: THEME.colors.textPrimary }}>₹{presumptiveCashProfit.toLocaleString("en-IN")}</strong>
              </div>
            </div>
            <div style={{ fontSize: 11, color: THEME.colors.textMuted, marginTop: 8 }}>
              💡 Presumptive net profit eliminates mandatory audit under Section 44AB for turnover &lt; ₹2-3 Cr.
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Invoices & Top Due Debtors */}
      <div className="layout-split-responsive dashboard-columns-grid">
        {/* Recent Invoices Card */}
        <Card
          title="Recent Invoices (ताज़ा बिल)"
          subtitle="Latest transactions issued across counters"
          padding={0}
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/invoices")}
              iconRight={<Icon name="arrow-right" size={13} />}
            >
              View All
            </Button>
          }
        >
          {loading ? (
            <div style={{ padding: 32, textAlign: "center", color: THEME.colors.textMuted }}>
              Loading recent transactions...
            </div>
          ) : !metrics?.recentInvoices || metrics.recentInvoices.length === 0 ? (
            <div style={{ padding: 36, textAlign: "center", color: THEME.colors.textMuted }}>
              No bills recorded yet.
            </div>
          ) : (
            <div className="table-responsive-container">
              <table style={{ width: "100%", minWidth: 440, borderCollapse: "collapse", fontSize: "12px", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC", borderBottom: `1px solid ${THEME.colors.borderSubtle}` }}>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em" }}>BILL #</th>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em" }}>CUSTOMER</th>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em", textAlign: "right" }}>AMOUNT</th>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em", textAlign: "center" }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.recentInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      style={{ borderBottom: `1px solid ${THEME.colors.borderSubtle}`, transition: "background 0.12s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "11px 16px", fontFamily: "monospace", fontWeight: 700 }}>
                        <Link
                          to={`/invoices/${inv.id}`}
                          style={{ color: THEME.colors.primary, textDecoration: "none" }}
                        >
                          {inv.invoiceNo}
                        </Link>
                      </td>
                      <td style={{ padding: "11px 16px", color: THEME.colors.textPrimary, fontWeight: 600 }}>
                        {inv.customerName}
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          textAlign: "right",
                          fontWeight: 700,
                          color: THEME.colors.textPrimary,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        ₹{Number(inv.finalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: "11px 16px", textAlign: "center" }}>
                        <Badge size="sm">{inv.paymentStatus}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Top Outstanding Debtors Card */}
        <Card
          title="Top Receivables (बाजार में फंसा उधार)"
          subtitle="Customers with highest pending balances"
          padding={0}
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/reports/dues")}
              iconRight={<Icon name="arrow-right" size={13} />}
            >
              Aging Report
            </Button>
          }
        >
          {loading ? (
            <div style={{ padding: 32, textAlign: "center", color: THEME.colors.textMuted }}>
              Loading pending dues...
            </div>
          ) : !metrics?.topDueCustomers || metrics.topDueCustomers.length === 0 ? (
            <div style={{ padding: 36, textAlign: "center", color: THEME.colors.success, fontSize: "13px", fontWeight: 600 }}>
              All customer dues are completely settled!
            </div>
          ) : (
            <div className="table-responsive-container">
              <table style={{ width: "100%", minWidth: 440, borderCollapse: "collapse", fontSize: "12px", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC", borderBottom: `1px solid ${THEME.colors.borderSubtle}` }}>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em" }}>CUSTOMER</th>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em" }}>AGING</th>
                    <th style={{ padding: "10px 16px", color: THEME.colors.textSecondary, fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em", textAlign: "right" }}>BALANCE</th>
                    <th style={{ padding: "10px 16px", textAlign: "right" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.topDueCustomers.map((c) => (
                    <tr
                      key={c.customerId}
                      style={{ borderBottom: `1px solid ${THEME.colors.borderSubtle}`, transition: "background 0.12s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F8FAFC")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "11px 16px" }}>
                        <Link
                          to={`/customers/${c.customerId}/summary`}
                          style={{ color: THEME.colors.textPrimary, fontWeight: 600, textDecoration: "none" }}
                        >
                          {c.shopName || c.ownerName}
                        </Link>
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <Badge size="sm">{c.agingBracket}</Badge>
                      </td>
                      <td
                        style={{
                          padding: "11px 16px",
                          textAlign: "right",
                          fontWeight: 800,
                          color: THEME.colors.danger,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        ₹{Number(c.currentDue || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: "11px 16px", textAlign: "right" }}>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => navigate(`/payments/create?customerId=${c.customerId}`)}
                        >
                          Collect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Day-End Bulk Retail Settlement Modal */}
      <BulkRetailSettlementModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onSuccess={() => {
          loadAllData();
        }}
      />
    </MainLayout>
  );
}
