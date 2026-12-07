/**
 * WB-Store / Kolkata Bazar – Central Legal & Store Profile Configuration
 * Composition Scheme (Section 10 / Rule 49) & Presumptive Taxation (Section 44AD)
 */

export const STORE_CONFIG = {
  // Application Display Branding
  appName: "WB-Store",
  appTagline: "Garments Commerce ERP",
  marketLocation: "Boriguma Market • Counter Active",

  // Legal & Proprietorship Identity
  tradeName: "KOLKATA BAZAR",
  legalName: "MUNA KUMAR GUPTA",
  constitution: "Proprietorship",
  pan: "BRIPG7798B",
  gstin: "21BRIPG7798B1ZS",
  state: "Odisha",
  stateCode: "21",

  // Registered Business Address
  address: "768/4576, Kotpad Road, UP Handlooms and Garment, Near Dora Complex, Boriguma, Koraput, Odisha, 764056",
  shortAddress: "Kotpad Road, Near Dora Complex, Boriguma, Koraput, Odisha - 764056",
  phone: "+91 98765 43210",
  email: "kolkatabazar.boriguma@gmail.com",

  // Official Banking & Digital Settlement
  bankDetails: {
    bankName: "State Bank of India",
    branch: "Boriguma Branch",
    accountName: "Kolkata Bazar",
    accountNumber: "38920192831",
    ifsc: "SBIN0001234",
    upiId: "kolkatabazar@sbi",
  },

  // GST Composition Scheme (Section 10 & Rule 49 Compliance)
  gst: {
    scheme: "Composition",
    documentTitle: "BILL OF SUPPLY",
    legalSubheader: "Composition taxable person, not eligible to collect tax on supplies",
    customerTaxRate: 0, // No CGST/SGST charged to buyers
    priceDisplayNotice: "All product selling prices / MRP are all-inclusive final amounts",
    allowedTerritory: "Intra-State only (Odisha - Code 21)",
    compositionTaxRate: 0.01, // 1% gross turnover backend liability
    cgstSplitRate: 0.005, // 0.5% Form CMP-08
    sgstSplitRate: 0.005, // 0.5% Form CMP-08
    quarterlyReturn: "Form CMP-08",
    annualReturn: "Form GSTR-4",
  },

  // Income Tax Act Analytics (Section 44AD Presumptive Taxation)
  itr: {
    formProfile: "ITR-4 (Sugam)",
    digitalPresumptiveProfitRate: 0.06, // 6% on UPI / Bank / Card
    cashPresumptiveProfitRate: 0.08, // 8% on Cash sales
    singleCashReceiptLimit: 200000, // Section 269ST alert (>= ₹2,00,000)
    singleCashExpenseLimit: 10000, // Section 40A(3) alert (> ₹10,000 / day)
  },

  // Registered HSN Codes Master
  registeredHsnList: [
    { code: "6105", description: "Men's or Boys' Shirts (Knitted or Crocheted)", category: "Men" },
    { code: "6106", description: "Women's or Girls' Blouses, Shirts", category: "Women" },
    { code: "6111", description: "Babies' Garments and Clothing Accessories", category: "Kids" },
    { code: "5007", description: "Sarees (Silk / Woven Fabrics)", category: "Ethnic / Sarees" },
    { code: "59", description: "Textile Fabrics & Impregnated Articles", category: "Fabrics / Materials" },
  ],
};

export default STORE_CONFIG;
