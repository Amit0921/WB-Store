import { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayout";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import StatCard from "../../components/ui/StatCard";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Icon from "../../components/ui/Icon";
import { THEME } from "../../utils/theme";
import { STORE_CONFIG } from "../../utils/storeConfig";
import { getSourcingTrips, saveSourcingTrip, deleteSourcingTrip } from "../../api/sourcingApi";
import { useToast } from "../../context/ToastContext";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const SOURCING_CITIES = [
  "Surat",
  "Kolkata",
  "Raipur",
  "Ludhiana",
  "Delhi",
  "Mumbai",
  "Jagdalpur",
  "Jalandhar",
  "Ahmedabad",
  "Other City",
];

export default function SourcingTrips() {
  const toast = useToast();
  const [trips, setTrips] = useState([]);
  const [cityFilter, setCityFilter] = useState("ALL");
  const [billTypeFilter, setBillTypeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTripId, setExpandedTripId] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Form State
  const initialForm = {
    tripDate: new Date().toISOString().split("T")[0],
    city: "Surat",
    customCity: "",
    supplierName: "",
    supplierGstin: "",
    billType: "GST", // GST | NON_GST
    billNumber: "",
    goodsAmount: "",
    gstRate: 5,
    transportFreight: "",
    coolieHamali: "",
    travelFuel: "",
    hotelStay: "",
    foodAllowance: "",
    otherExpenses: "",
    paymentMode: "BANK_TRANSFER",
    paymentStatus: "PAID",
    notes: "",
  };
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    const list = await getSourcingTrips();
    setTrips(list || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewModal = () => {
    setEditingTrip(null);
    setForm(initialForm);
    setModalError("");
    setIsModalOpen(true);
  };

  const openEditModal = (trip) => {
    setEditingTrip(trip);
    setForm({
      ...trip,
      city: SOURCING_CITIES.includes(trip.city) ? trip.city : "Other City",
      customCity: SOURCING_CITIES.includes(trip.city) ? "" : trip.city,
    });
    setModalError("");
    setIsModalOpen(true);
  };

  // Form Calculations
  const goodsVal = Number(form.goodsAmount || 0);
  const gstRateVal = form.billType === "GST" ? Number(form.gstRate || 0) : 0;
  const gstVal = form.billType === "GST" ? Math.round((goodsVal * gstRateVal) / 100) : 0;
  const totalBillVal = goodsVal + gstVal;

  const freightVal = Number(form.transportFreight || 0);
  const coolieVal = Number(form.coolieHamali || 0);
  const travelVal = Number(form.travelFuel || 0);
  const hotelVal = Number(form.hotelStay || 0);
  const foodVal = Number(form.foodAllowance || 0);
  const otherVal = Number(form.otherExpenses || 0);
  const totalTripExpenses = freightVal + coolieVal + travelVal + hotelVal + foodVal + otherVal;
  const totalLandedCost = totalBillVal + totalTripExpenses;
  const loadingPct = goodsVal > 0 ? ((totalTripExpenses / goodsVal) * 100).toFixed(1) : 0;

  // Sec 40A(3) Alert
  const isCashExceedingLimit =
    form.paymentMode === "CASH" && (totalBillVal > 10000 || totalTripExpenses > 10000);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");
    if (!form.supplierName.trim()) {
      setModalError("Supplier or wholesale merchant trading name is required.");
      return;
    }
    if (goodsVal <= 0) {
      setModalError("Goods consignment purchase amount must be greater than ₹0.00.");
      return;
    }

    const finalCity = form.city === "Other City" ? (form.customCity.trim() || "Other") : form.city;

    try {
      setSaving(true);
      await saveSourcingTrip({
        ...(editingTrip ? { id: editingTrip.id } : {}),
        ...form,
        city: finalCity,
        goodsAmount: goodsVal,
        gstRate: gstRateVal,
        gstAmount: gstVal,
        totalBillAmount: totalBillVal,
        transportFreight: freightVal,
        coolieHamali: coolieVal,
        travelFuel: travelVal,
        hotelStay: hotelVal,
        foodAllowance: foodVal,
        otherExpenses: otherVal,
      });

      toast.success(editingTrip ? "Sourcing trip record updated successfully." : "New wholesale sourcing consignment recorded successfully.");
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to record sourcing consignment. Please verify server connectivity.");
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
      await deleteSourcingTrip(deleteTargetId);
      toast.success("Sourcing trip record removed successfully.");
      setDeleteTargetId(null);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete sourcing trip record.");
    } finally {
      setDeleting(false);
    }
  };

  // Filtered List
  const filteredTrips = trips.filter((t) => {
    const matchCity = cityFilter === "ALL" || t.city === cityFilter;
    const matchType = billTypeFilter === "ALL" || t.billType === billTypeFilter;
    const matchSearch =
      !searchQuery.trim() ||
      t.supplierName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.billNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCity && matchType && matchSearch;
  });

  // KPI Computations
  const totalGoodsPurchased = trips.reduce((sum, t) => sum + (t.goodsAmount || 0), 0);
  const totalLogisticsTravel = trips.reduce((sum, t) => sum + (t.totalExpenses || 0), 0);
  const totalLandedAll = trips.reduce((sum, t) => sum + (t.totalLandedCost || 0), 0);
  const gstTripsCount = trips.filter((t) => t.billType === "GST").length;
  const nonGstTripsCount = trips.filter((t) => t.billType === "NON_GST").length;

  return (
    <MainLayout>
      <PageHeader
        title="Sourcing Trips & Inward Purchases (सफर व माल खरीदारी)"
        subtitle="Track bulk garments sourced across hubs (Surat, Kolkata, Raipur, Ludhiana) with freight, travel & landed cost"
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={openNewModal}
            icon={<Icon name="plus" size={16} />}
          >
            Add Sourcing Trip (सफर व खरीदारी जोड़ें)
          </Button>
        }
      />

      {/* KPI Stats */}
      <div className="grid-cols-4-responsive" style={{ marginBottom: 24 }}>
        <StatCard
          label="Total Goods Sourced"
          value={`₹${totalGoodsPurchased.toLocaleString("en-IN")}`}
          subtext={`${trips.length} sourcing batches recorded`}
          iconName="package"
          variant="primary"
        />
        <StatCard
          label="Logistics & Trip Expenses"
          value={`₹${totalLogisticsTravel.toLocaleString("en-IN")}`}
          subtext="Freight, coolie, travel, hotel & food"
          iconName="trending-down"
          variant="warning"
        />
        <StatCard
          label="Total Landed In-Store Cost"
          value={`₹${totalLandedAll.toLocaleString("en-IN")}`}
          subtext="Total capital deployed for inventory"
          iconName="store"
          variant="success"
        />
        <StatCard
          label="Bill Compliance Split"
          value={`${gstTripsCount} GST / ${nonGstTripsCount} Kaccha`}
          subtext="Pakka bills vs Mandi challans"
          iconName="file-text"
          variant="info"
        />
      </div>

      {/* Main Table Card */}
      <Card
        title="Sourcing Batches & Landed Expense Register"
        subtitle="Click any row to inspect complete bilty, coolie, hotel, and travel expense breakdowns"
        padding={0}
      >
        {/* Filters Bar */}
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
            <div style={{ minWidth: 160 }}>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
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
                <option value="ALL">All Sourcing Hubs (सभी शहर)</option>
                {SOURCING_CITIES.filter((c) => c !== "Other City").map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ minWidth: 150 }}>
              <select
                value={billTypeFilter}
                onChange={(e) => setBillTypeFilter(e.target.value)}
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
                <option value="ALL">All Bill Types</option>
                <option value="GST">GST Bill (पक्का बिल)</option>
                <option value="NON_GST">Non-GST (कच्चा पर्चा)</option>
              </select>
            </div>
          </div>

          <div style={{ minWidth: 260 }}>
            <Input
              placeholder="Search supplier, city, bill #, note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon="search"
              size="sm"
            />
          </div>
        </div>

        {/* Trips Table */}
        <div className="table-responsive-container">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F1F5F9", borderBottom: `1px solid ${THEME.colors.border}` }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>DATE / CITY</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>SUPPLIER / BILL</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>TYPE</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>GOODS VAL</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>TRIP EXPENSES</th>
                <th style={{ padding: "12px 16px", textAlign: "right", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>TOTAL LANDED</th>
                <th style={{ padding: "12px 16px", textAlign: "center", fontWeight: 700, color: THEME.colors.textSecondary, fontSize: 11, letterSpacing: "0.04em" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 40, textAlign: "center", color: THEME.colors.textMuted }}>
                    No sourcing trip records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((trip) => {
                  const isExpanded = expandedTripId === trip.id;
                  const ratio = trip.goodsAmount > 0 ? ((trip.totalExpenses / trip.goodsAmount) * 100).toFixed(1) : 0;

                  return (
                    <tr
                      key={trip.id}
                      style={{
                        borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                        background: isExpanded ? "#F8FAFC" : "transparent",
                        cursor: "pointer",
                      }}
                      onClick={() => setExpandedTripId(isExpanded ? null : trip.id)}
                    >
                      <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>
                          {trip.city}
                        </div>
                        <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                          {trip.tripDate} • <span style={{ fontFamily: "monospace" }}>{trip.id}</span>
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", verticalAlign: "top" }}>
                        <div style={{ fontWeight: 600, color: THEME.colors.textPrimary }}>
                          {trip.supplierName}
                        </div>
                        <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                          Bill: {trip.billNumber || "—"}{" "}
                          {trip.supplierGstin && `• GSTIN: ${trip.supplierGstin}`}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "top" }}>
                        {trip.billType === "GST" ? (
                          <Badge variant="success" size="sm">
                            GST (पक्का)
                          </Badge>
                        ) : (
                          <Badge variant="warning" size="sm">
                            Non-GST (कच्चा)
                          </Badge>
                        )}
                        <div style={{ fontSize: 11, color: THEME.colors.textMuted, marginTop: 4 }}>
                          {trip.paymentMode}
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "top", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 700, color: THEME.colors.textPrimary }}>
                          ₹{Number(trip.goodsAmount || 0).toLocaleString("en-IN")}
                        </div>
                        {trip.gstAmount > 0 && (
                          <div style={{ fontSize: 11, color: THEME.colors.textMuted }}>
                            +GST ₹{Number(trip.gstAmount).toLocaleString("en-IN")} ({trip.gstRate}%)
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "top", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 700, color: THEME.colors.warningText }}>
                          +₹{Number(trip.totalExpenses || 0).toLocaleString("en-IN")}
                        </div>
                        <div style={{ fontSize: 11, color: THEME.colors.textMuted }}>
                          (+{ratio}% loading)
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", textAlign: "right", verticalAlign: "top", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: 800, fontSize: 14, color: THEME.colors.primary }}>
                          ₹{Number(trip.totalLandedCost || 0).toLocaleString("en-IN")}
                        </div>
                        <div style={{ fontSize: 11, color: THEME.colors.successText, fontWeight: 600 }}>
                          Landed in Shop
                        </div>
                      </td>

                      <td
                        style={{ padding: "14px 16px", textAlign: "center", verticalAlign: "top" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditModal(trip)}
                            title="Edit Sourcing Record"
                          >
                            <Icon name="edit" size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(trip.id)}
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

        {/* Detailed Expandable Panel (When a row is clicked) */}
        {expandedTripId && (
          <div
            style={{
              padding: "20px 24px",
              background: "#F8FAFC",
              borderTop: `1px solid ${THEME.colors.border}`,
              borderBottom: `1px solid ${THEME.colors.border}`,
            }}
          >
            {(() => {
              const trip = trips.find((t) => t.id === expandedTripId);
              if (!trip) return null;
              return (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.textPrimary }}>
                      Logistics & Sourcing Expense Breakdown for Batch {trip.id} ({trip.city})
                    </div>
                    <Badge variant="primary" size="sm">
                      Total Logistics Cost: ₹{Number(trip.totalExpenses || 0).toLocaleString("en-IN")}
                    </Badge>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 16 }}>
                    <div style={{ padding: "10px 14px", background: "#FFFFFF", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>Transport / Bilty भाड़ा</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(trip.transportFreight || 0).toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div style={{ padding: "10px 14px", background: "#FFFFFF", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>Coolie & Hamali हम्माली</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(trip.coolieHamali || 0).toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div style={{ padding: "10px 14px", background: "#FFFFFF", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>Train / Ticket / Fuel यात्रा</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(trip.travelFuel || 0).toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div style={{ padding: "10px 14px", background: "#FFFFFF", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>Hotel & Stay होटल खर्च</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(trip.hotelStay || 0).toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div style={{ padding: "10px 14px", background: "#FFFFFF", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>Food & Tea खाना-पीना</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(trip.foodAllowance || 0).toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div style={{ padding: "10px 14px", background: "#FFFFFF", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>Other / Packing अन्य</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.textPrimary }}>
                        ₹{Number(trip.otherExpenses || 0).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>

                  {trip.notes && (
                    <div style={{ fontSize: 12, color: THEME.colors.textSecondary, background: "#FFF", padding: "8px 12px", borderRadius: THEME.radius.sm, border: `1px solid ${THEME.colors.borderSubtle}` }}>
                      <strong>Trip Note:</strong> {trip.notes}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </Card>

      {/* Sourcing Trip Entry Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingTrip ? "Edit Sourcing Trip Entry" : "Record Sourcing Trip & Purchase (सफर व माल खरीदारी दर्ज करें)"}
          size="lg"
        >
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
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
            {/* Section 1: Trip & Supplier Details */}
            <div style={{ padding: "14px 16px", background: "#F8FAFC", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.colors.textPrimary, marginBottom: 12 }}>
                1. Sourcing Location & Supplier (खरीदारी स्थल व व्यापारी विवरण)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Trip Date (खरीदारी तारीख) *
                  </label>
                  <Input
                    type="date"
                    value={form.tripDate}
                    onChange={(e) => setForm({ ...form, tripDate: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Sourcing City / Hub (मंडी / शहर) *
                  </label>
                  <select
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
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
                    {SOURCING_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {form.city === "Other City" && (
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Enter City Name (शहर का नाम लिखें) *
                  </label>
                  <Input
                    placeholder="e.g. Sambalpur, Tiruppur, Varanasi..."
                    value={form.customCity}
                    onChange={(e) => setForm({ ...form, customCity: e.target.value })}
                    required
                  />
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Supplier / Wholesaler Name (थोक विक्रेता फर्म) *
                  </label>
                  <Input
                    placeholder="e.g. Radhe Krishna Textile Mills, Surat"
                    value={form.supplierName}
                    onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Bill Type (बिल का प्रकार) *
                  </label>
                  <div style={{ display: "flex", gap: 8, height: 40 }}>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, billType: "GST" })}
                      style={{
                        flex: 1,
                        borderRadius: THEME.radius.md,
                        border: `1px solid ${form.billType === "GST" ? THEME.colors.primary : THEME.colors.border}`,
                        background: form.billType === "GST" ? THEME.colors.primaryLight : "#fff",
                        color: form.billType === "GST" ? THEME.colors.primary : THEME.colors.textSecondary,
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      GST (पक्का बिल)
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, billType: "NON_GST" })}
                      style={{
                        flex: 1,
                        borderRadius: THEME.radius.md,
                        border: `1px solid ${form.billType === "NON_GST" ? THEME.colors.warning : THEME.colors.border}`,
                        background: form.billType === "NON_GST" ? THEME.colors.warningBg : "#fff",
                        color: form.billType === "NON_GST" ? THEME.colors.warningText : THEME.colors.textSecondary,
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      Non-GST (कच्चा पर्चा)
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Bill / Challan No (बिल या पर्चा नंबर)
                  </label>
                  <Input
                    placeholder="e.g. RK/482 or CH-910"
                    value={form.billNumber}
                    onChange={(e) => setForm({ ...form, billNumber: e.target.value })}
                  />
                </div>
                {form.billType === "GST" && (
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                      Supplier GSTIN (विक्रेता जीएसटी नंबर)
                    </label>
                    <Input
                      placeholder="e.g. 24AAACR1234F1Z8"
                      value={form.supplierGstin}
                      onChange={(e) => setForm({ ...form, supplierGstin: e.target.value.toUpperCase() })}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Section 2: Goods Purchase Amount & Tax */}
            <div style={{ padding: "14px 16px", background: "#F8FAFC", borderRadius: THEME.radius.md, border: `1px solid ${THEME.colors.borderSubtle}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.colors.textPrimary, marginBottom: 12 }}>
                2. Garments Goods Cost (खरीदे गए माल की रकम)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", gap: 12, alignItems: "flex-end" }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Goods Amount ₹ (कपड़ों की मूल कीमत) *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0.00"
                    value={form.goodsAmount}
                    onChange={(e) => setForm({ ...form, goodsAmount: e.target.value })}
                    required
                  />
                </div>

                {form.billType === "GST" && (
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                      GST Rate %
                    </label>
                    <select
                      value={form.gstRate}
                      onChange={(e) => setForm({ ...form, gstRate: e.target.value })}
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
                      <option value="5">5% (Garments &lt; ₹1000)</option>
                      <option value="12">12% (Garments &gt; ₹1000)</option>
                      <option value="0">0% (Exempt)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Bill Total (बिल योग)
                  </label>
                  <div
                    style={{
                      height: 40,
                      display: "flex",
                      alignItems: "center",
                      padding: "0 12px",
                      background: "#E2E8F0",
                      borderRadius: THEME.radius.md,
                      fontWeight: 700,
                      color: THEME.colors.textPrimary,
                    }}
                  >
                    ₹{totalBillVal.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Sourcing Logistics & Trip Expenses */}
            <div style={{ padding: "14px 16px", background: "#FFFBEB", borderRadius: THEME.radius.md, border: "1px solid #FDE68A" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: THEME.colors.warningText }}>
                  3. Trip & Logistics Expenses (सफर, भाड़ा व अन्य खर्च)
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: THEME.colors.warningText }}>
                  Total Expenses: ₹{totalTripExpenses.toLocaleString("en-IN")}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Transport / Bilty भाड़ा (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0"
                    value={form.transportFreight}
                    onChange={(e) => setForm({ ...form, transportFreight: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Coolie / Hamali कुली (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0"
                    value={form.coolieHamali}
                    onChange={(e) => setForm({ ...form, coolieHamali: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Train / Flight / Fuel टिकट (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0"
                    value={form.travelFuel}
                    onChange={(e) => setForm({ ...form, travelFuel: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Hotel & Stay होटल खर्च (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0"
                    value={form.hotelStay}
                    onChange={(e) => setForm({ ...form, hotelStay: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Food & Tea खाना-पीना (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0"
                    value={form.foodAllowance}
                    onChange={(e) => setForm({ ...form, foodAllowance: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                    Other / Packing अन्य (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹ 0"
                    value={form.otherExpenses}
                    onChange={(e) => setForm({ ...form, otherExpenses: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Total Landed Cost Summary Box */}
            <div
              style={{
                padding: "16px 20px",
                background: "#EEF0FD",
                borderRadius: THEME.radius.md,
                border: `1px solid ${THEME.colors.borderFocus}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.primary, textTransform: "uppercase" }}>
                  True Landed Cost (दुकान तक पहुँचने का कुल खर्च)
                </div>
                <div style={{ fontSize: 12, color: THEME.colors.textSecondary, marginTop: 2 }}>
                  Goods ₹{totalBillVal.toLocaleString("en-IN")} + Sourcing Expenses ₹{totalTripExpenses.toLocaleString("en-IN")}
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: THEME.colors.primary, fontVariantNumeric: "tabular-nums" }}>
                  ₹{totalLandedCost.toLocaleString("en-IN")}
                </div>
                <div style={{ fontSize: 11, color: THEME.colors.textSecondary }}>
                  Logistics adds +{loadingPct}% on purchase cost
                </div>
              </div>
            </div>

            {/* Section 4: Payment Mode & Section 40A(3) Compliance */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Payment Method (भुगतान का माध्यम)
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
                  <option value="BANK_TRANSFER">Bank Transfer (NEFT / RTGS)</option>
                  <option value="UPI">UPI (GooglePay / PhonePe / Paytm)</option>
                  <option value="CHEQUE">Cheque / Demand Draft</option>
                  <option value="CASH">Cash (रोकड़)</option>
                  <option value="CREDIT">Pending / Credit (उधार)</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, marginBottom: 4 }}>
                  Trip Notes / Memo (सफर या माल का विवरण)
                </label>
                <Input
                  placeholder="e.g. Winter collection arrived via Boriguma godown"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>

            {/* Section 40A(3) Income Tax Compliance Warning */}
            {isCashExceedingLimit && (
              <div
                style={{
                  padding: "12px 16px",
                  background: "#FFF1F2",
                  borderRadius: THEME.radius.md,
                  border: "1px solid #FECDD3",
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                }}
              >
                <Icon name="alert-triangle" size={20} color={THEME.colors.danger} />
                <div style={{ fontSize: 12, color: THEME.colors.dangerText, lineHeight: 1.4 }}>
                  <strong>Income Tax Section 40A(3) Alert:</strong> Cash payment exceeds ₹10,000. Under Section 40A(3), any payment to a person/vendor exceeding ₹10,000 in cash in a single day is disallowed as a business expense. We recommend paying via <strong>Bank Transfer / UPI</strong>.
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} disabled={saving}>
                Cancel (रद्द करें)
              </Button>
              <Button type="submit" variant="primary" loading={saving} disabled={saving}>
                {editingTrip ? "Update Sourcing Entry" : "Save Sourcing Entry (दर्ज करें)"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirm Consignment Removal Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Sourcing Consignment"
        subtitle="Sourcing & Landed Cost Log"
        message="Are you sure you want to permanently delete this sourcing trip record? Associated travel, freight, and landed cost allocations for this consignment will be removed from store accounts."
        confirmText="Delete Consignment"
        cancelText="Keep Record"
        variant="danger"
        loading={deleting}
      />
    </MainLayout>
  );
}
