import { useState } from "react";
import { createInvoice } from "../../api/invoiceApi";
import { receivePayment } from "../../api/paymentApi";
import { createCustomer, searchCustomers, getAllCustomers } from "../../api/customerApi";
import { colors, radius, shadows, THEME } from "../../utils/theme";
import { STORE_CONFIG } from "../../utils/storeConfig";
import Icon from "../ui/Icon";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Badge from "../ui/Badge";

export default function BulkRetailSettlementModal({ isOpen, onClose, onSuccess }) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [totalAmount, setTotalAmount] = useState("");
  const [cashAmount, setCashAmount] = useState("");
  const [upiAmount, setUpiAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successResult, setSuccessResult] = useState(null);

  // Sync split when total changes if one split is already 0
  const handleTotalChange = (val) => {
    setTotalAmount(val);
    const num = Number(val) || 0;
    // Default to 100% Cash if splits were empty
    if (!cashAmount && !upiAmount) {
      setCashAmount(num ? String(num) : "");
      setUpiAmount("0");
    } else if (Number(cashAmount) > 0 && Number(upiAmount) === 0) {
      setCashAmount(num ? String(num) : "");
    } else if (Number(upiAmount) > 0 && Number(cashAmount) === 0) {
      setUpiAmount(num ? String(num) : "");
    }
  };

  const handleCashChange = (val) => {
    setCashAmount(val);
    const tot = Number(totalAmount) || 0;
    const cash = Number(val) || 0;
    if (tot > 0 && cash <= tot) {
      setUpiAmount(String(tot - cash));
    }
  };

  const handleUpiChange = (val) => {
    setUpiAmount(val);
    const tot = Number(totalAmount) || 0;
    const upi = Number(val) || 0;
    if (tot > 0 && upi <= tot) {
      setCashAmount(String(tot - upi));
    }
  };

  const setSplitRatio = (type) => {
    const tot = Number(totalAmount) || 0;
    if (!tot) return;
    if (type === "ALL_CASH") {
      setCashAmount(String(tot));
      setUpiAmount("0");
    } else if (type === "ALL_UPI") {
      setCashAmount("0");
      setUpiAmount(String(tot));
    } else if (type === "HALF") {
      const half = Math.round(tot / 2);
      setCashAmount(String(half));
      setUpiAmount(String(tot - half));
    }
  };

  const numTotal = Number(totalAmount) || 0;
  const numCash = Number(cashAmount) || 0;
  const numUpi = Number(upiAmount) || 0;
  const sumSplit = numCash + numUpi;
  const diff = numTotal - sumSplit;
  const isMatch = numTotal > 0 && diff === 0;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError("");

    if (numTotal <= 0) {
      setError("Please enter a valid Total Retail Sale amount greater than ₹0.");
      return;
    }

    if (!isMatch) {
      setError(`Payment split mismatch! Cash (₹${numCash}) + UPI (₹${numUpi}) must equal Total (₹${numTotal}). Difference: ₹${Math.abs(diff)}.`);
      return;
    }

    try {
      setLoading(true);

      // 1. Resolve or create "Daily Retail Counter Sale" customer
      let custId = null;
      try {
        const existingCusts = await getAllCustomers(0, 100);
        const match = existingCusts?.content?.find?.(
          (c) =>
            c.shopName?.toLowerCase().includes("daily retail counter") ||
            c.shopName?.toLowerCase().includes("walk-in customer") ||
            c.phone === "9999999999"
        );
        if (match) {
          custId = match.id;
        }
      } catch (err) {
        console.warn("Customer lookup warning:", err);
      }

      if (!custId) {
        try {
          const created = await createCustomer({
            shopName: "Daily Retail Counter Bulk Sale",
            ownerName: "Retail Walk-in Customers",
            phone: "9999999999",
            address: STORE_CONFIG.shortAddress,
            creditLimit: 0,
          });
          custId = created.id;
        } catch (createErr) {
          // If already exists with phone 9999999999, search for it
          const searchRes = await searchCustomers({ keyword: "9999999999" });
          if (Array.isArray(searchRes) && searchRes.length > 0) {
            custId = searchRes[0].id;
          } else {
            throw createErr;
          }
        }
      }

      // 2. Create the consolidated retail bill
      // We set paidAmount = 0 initially so that we can post separate official CASH & UPI payment vouchers
      const invoicePayload = {
        customerId: Number(custId),
        gstPercentage: 0, // Composition Scheme 0% to customer
        discountAmount: 0,
        paidAmount: 0,
        notes: `Day-End Bulk Retail Counter Settlement [Cash: ₹${numCash}, UPI: ₹${numUpi}] ${notes ? `• ${notes}` : ""}`,
        items: [
          {
            itemCode: "RETAIL-BULK",
            itemName: "Day-End Consolidated Retail Counter Garments Sale",
            brand: "Various",
            color: "Assorted",
            size: "Free",
            quantity: 1,
            unit: "LOT",
            rate: numTotal,
          },
        ],
      };

      const savedInv = await createInvoice(invoicePayload);

      // 3. Post Cash Payment Voucher if numCash > 0
      if (numCash > 0) {
        await receivePayment({
          customerId: Number(custId),
          invoiceId: savedInv.id,
          amount: numCash,
          paymentMode: "CASH",
          notes: `Day-End Counter Cash Collection (${date})`,
        });
      }

      // 4. Post UPI Payment Voucher if numUpi > 0
      if (numUpi > 0) {
        await receivePayment({
          customerId: Number(custId),
          invoiceId: savedInv.id,
          amount: numUpi,
          paymentMode: "UPI",
          notes: `Day-End Counter UPI / QR Collection (${date})`,
        });
      }

      setSuccessResult({
        invoiceNo: savedInv.invoiceNo,
        totalAmount: numTotal,
        cashAmount: numCash,
        upiAmount: numUpi,
        date,
      });

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Bulk retail settlement error:", err);
      setError(err.response?.data?.message || err.message || "Unable to record daily retail settlement batch. Please verify cash and UPI breakdown and server connectivity.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTotalAmount("");
    setCashAmount("");
    setUpiAmount("");
    setNotes("");
    setError("");
    setSuccessResult(null);
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
      }}
    >
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: radius.xl,
          boxShadow: shadows.xl,
          width: "100%",
          maxWidth: 560,
          maxHeight: "92vh",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: `1px solid ${colors.border}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            background: "#F8FAFC",
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
          }}
        >
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: radius.md,
                background: THEME.colors.primaryLight,
                color: THEME.colors.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="zap" size={22} color={THEME.colors.primary} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: colors.textPrimary, margin: 0 }}>
                Day-End Retail Counter Close
              </h2>
              <p style={{ fontSize: 12, color: colors.textSecondary, margin: "2px 0 0" }}>
                दिन का खुदरा काउंटर बंद • Bulk daily retail sales with Cash &amp; UPI split
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              handleReset();
              onClose();
            }}
            style={{
              background: "none",
              border: "none",
              color: colors.textSecondary,
              cursor: "pointer",
              padding: 4,
            }}
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "24px" }}>
          {successResult ? (
            <div style={{ textAlign: "center", padding: "16px 8px" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "#ECFDF5",
                  color: colors.success,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                }}
              >
                <Icon name="check" size={28} color={colors.success} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: colors.textPrimary, margin: "0 0 6px" }}>
                Daily Retail Counter Closed Successfully!
              </h3>
              <p style={{ fontSize: 13, color: colors.textSecondary, margin: "0 0 20px" }}>
                Bill Ref: <strong style={{ fontFamily: "monospace", color: colors.primary }}>{successResult.invoiceNo}</strong> • Date: <strong>{successResult.date}</strong>
              </p>

              {/* Summary Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 12,
                  background: "#F8FAFC",
                  padding: "16px",
                  borderRadius: radius.md,
                  border: `1px solid ${colors.border}`,
                  marginBottom: 24,
                  textAlign: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 600 }}>TOTAL SALE</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: colors.textPrimary, marginTop: 4 }}>
                    ₹{successResult.totalAmount.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: colors.success, fontWeight: 600 }}>CASH LOGGED</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: colors.success, marginTop: 4 }}>
                    ₹{successResult.cashAmount.toLocaleString("en-IN")}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: colors.primary, fontWeight: 600 }}>UPI LOGGED</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: colors.primary, marginTop: 4 }}>
                    ₹{successResult.upiAmount.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <Button
                  variant="primary"
                  onClick={() => {
                    handleReset();
                    onClose();
                  }}
                >
                  Done (वापस जाएं)
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleReset}
                >
                  Record Another Day Close
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {error && (
                <div
                  style={{
                    padding: "10px 14px",
                    background: "#FEE2E2",
                    border: "1px solid #FCA5A5",
                    borderRadius: radius.md,
                    color: colors.danger,
                    fontSize: 13,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Icon name="alert-triangle" size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* Settlement Date */}
              <Input
                label="Settlement Date (तारीख)"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />

              {/* Total Daily Retail Sale */}
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: colors.textPrimary, marginBottom: 6 }}>
                  Total Day Retail Sales (आज की कुल खुदra बिक्री) <span style={{ color: colors.danger }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      fontWeight: 800,
                      fontSize: 18,
                      color: colors.textSecondary,
                    }}
                  >
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 45000"
                    value={totalAmount}
                    onChange={(e) => handleTotalChange(e.target.value)}
                    style={{
                      width: "100%",
                      height: 48,
                      paddingLeft: 34,
                      paddingRight: 14,
                      fontSize: 18,
                      fontWeight: 800,
                      color: colors.textPrimary,
                      background: "#FFFFFF",
                      border: `2px solid ${numTotal > 0 ? colors.primary : colors.border}`,
                      borderRadius: radius.md,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                {/* Quick Split Buttons */}
                {numTotal > 0 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => setSplitRatio("ALL_CASH")}
                      style={{
                        padding: "4px 10px",
                        fontSize: 11,
                        fontWeight: 700,
                        borderRadius: radius.sm,
                        border: `1px solid ${colors.border}`,
                        background: numCash === numTotal && numUpi === 0 ? "#EEF2FF" : "#F8FAFC",
                        color: numCash === numTotal && numUpi === 0 ? colors.primary : colors.textSecondary,
                        cursor: "pointer",
                      }}
                    >
                      100% Cash (₹{numTotal.toLocaleString("en-IN")})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitRatio("ALL_UPI")}
                      style={{
                        padding: "4px 10px",
                        fontSize: 11,
                        fontWeight: 700,
                        borderRadius: radius.sm,
                        border: `1px solid ${colors.border}`,
                        background: numUpi === numTotal && numCash === 0 ? "#EEF2FF" : "#F8FAFC",
                        color: numUpi === numTotal && numCash === 0 ? colors.primary : colors.textSecondary,
                        cursor: "pointer",
                      }}
                    >
                      100% UPI (₹{numTotal.toLocaleString("en-IN")})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitRatio("HALF")}
                      style={{
                        padding: "4px 10px",
                        fontSize: 11,
                        fontWeight: 700,
                        borderRadius: radius.sm,
                        border: `1px solid ${colors.border}`,
                        background: "#F8FAFC",
                        color: colors.textSecondary,
                        cursor: "pointer",
                      }}
                    >
                      50 / 50 Split
                    </button>
                  </div>
                )}
              </div>

              {/* Payment Split Card */}
              <div
                style={{
                  background: "#F8FAFC",
                  padding: "16px",
                  borderRadius: radius.md,
                  border: `1px solid ${isMatch ? "#86EFAC" : colors.border}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: colors.textPrimary, textTransform: "uppercase" }}>
                    Payment Mode Breakdown (भुगतान का प्रकार)
                  </span>
                  {numTotal > 0 && (
                    <Badge variant={isMatch ? "success" : "danger"} size="sm">
                      {isMatch ? "✓ Split Matches Total" : `Difference: ₹${Math.abs(diff)}`}
                    </Badge>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 4 }}>
                      Cash Portion (नकद)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="0"
                      value={cashAmount}
                      onChange={(e) => handleCashChange(e.target.value)}
                      style={{
                        width: "100%",
                        height: 38,
                        padding: "6px 10px",
                        fontSize: 14,
                        fontWeight: 700,
                        border: `1px solid ${colors.border}`,
                        borderRadius: radius.sm,
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 4 }}>
                      UPI / QR Portion (ऑनलाइन / यूपीआई)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="0"
                      value={upiAmount}
                      onChange={(e) => handleUpiChange(e.target.value)}
                      style={{
                        width: "100%",
                        height: 38,
                        padding: "6px 10px",
                        fontSize: 14,
                        fontWeight: 700,
                        border: `1px solid ${colors.border}`,
                        borderRadius: radius.sm,
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>

                {/* Section 44AD Presumptive Tax Benefit Tip */}
                <div style={{ fontSize: 11, color: colors.textSecondary, lineHeight: 1.4, borderTop: `1px solid ${colors.border}`, paddingTop: 8 }}>
                  💡 <strong>Tax Tip:</strong> UPI/Digital sales are eligible for lower <strong>6%</strong> presumptive tax (under Sec 44AD), compared to <strong>8%</strong> on Cash.
                </div>
              </div>

              {/* Notes */}
              <Input
                label="Rush Hour Remarks (टिप्पणी - Optional)"
                placeholder="e.g. Sunday market rush sale, Chhath festival counter crowd"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              {/* Submit Buttons */}
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={loading}
                  disabled={!isMatch || numTotal <= 0}
                  style={{ flex: 1 }}
                  icon="check"
                >
                  Save Day-End Retail Sale (जमा करें)
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    handleReset();
                    onClose();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
