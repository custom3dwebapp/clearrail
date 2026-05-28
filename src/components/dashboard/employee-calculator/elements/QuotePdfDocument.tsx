"use client";

import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatPhoneWithCountry } from "@/lib/phone";

const CLEARRAIL_PHONE = "7058353450";

export interface QuoteSideItem {
  kind: "panels" | "spigots" | "fasteners";
  name: string;
  detail?: string;
  quantity: number;
  total: number;
}

export interface QuoteSide {
  label: string;
  total: number;
  items: QuoteSideItem[];
}

export interface QuoteTotalsRow {
  kind: "panels" | "spigots" | "fasteners" | "connectors";
  name: string;
  detail?: string;
  quantity: number;
  total: number;
  extraLines?: string[];
}

export interface QuoteCustomerInfo {
  name?: string;
  phone?: string;
  email?: string;
  address?: {
    street?: string;
    apartment?: string;
    city?: string;
    province?: string;
    postalCode?: string;
  };
}

export interface QuotePdfData {
  quoteNumber: string;
  date: string;
  validUntil: string;
  projectTitle: string;
  projectDetail: string;
  sideSummary: { label: string; length: string }[];
  sides: QuoteSide[];
  totals: QuoteTotalsRow[];
  subtotal: number;
  tax: number;
  grandTotal: number;
  sceneImage?: string;
  customer?: QuoteCustomerInfo;
  logoImage?: string;
}

const COLOR = {
  blue: "#2563eb",
  blueLight: "#60a5fa",
  blueBg: "#dbeafe",
  navy: "#0f172a",
  text: "#111827",
  muted: "#6b7280",
  border: "#e5e7eb",
  softBg: "#f8fafc",
  white: "#ffffff",
};

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: COLOR.text,
  },
  // Header info
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brandRow: { flexDirection: "row", alignItems: "center" },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 6,
    backgroundColor: COLOR.blue,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  logoText: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 16,
    letterSpacing: 1,
  },
  brandTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 22,
    letterSpacing: 1,
    color: COLOR.navy,
  },
  brandTagline: {
    fontSize: 8,
    letterSpacing: 3,
    color: COLOR.muted,
    marginTop: 2,
  },
  companyInfo: { alignItems: "flex-end" },
  companyName: { fontFamily: "Helvetica-Bold", color: COLOR.navy },
  companyLine: { color: COLOR.muted, marginTop: 2 },
  headerRule: {
    height: 2,
    backgroundColor: COLOR.blueLight,
    marginTop: 12,
    marginBottom: 16,
  },

  // Compact header (pages 2 & 3)
  compactHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  compactLogoRow: { flexDirection: "row", alignItems: "center" },
  compactLogo: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: COLOR.blue,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  compactLogoText: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    letterSpacing: 0.5,
  },
  compactBrand: {
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    letterSpacing: 1,
    color: COLOR.navy,
  },
  compactMeta: {
    fontSize: 9,
    color: COLOR.muted,
  },

  // Bill To / Amount Due block
  billRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  billBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: 6,
    padding: 10,
    backgroundColor: COLOR.softBg,
  },
  billLabel: {
    fontSize: 8,
    letterSpacing: 1,
    color: COLOR.muted,
    marginBottom: 4,
  },
  billName: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: COLOR.navy,
  },
  billLine: { color: COLOR.text, marginTop: 2, fontSize: 10 },
  quoteDetailsBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: 6,
    padding: 10,
    backgroundColor: COLOR.softBg,
  },
  quoteDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 3,
  },
  quoteDetailLabel: {
    fontSize: 8,
    letterSpacing: 1,
    color: COLOR.muted,
  },
  quoteDetailValue: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: COLOR.navy,
  },
  quoteDetailDivider: {
    height: 1,
    backgroundColor: COLOR.border,
    marginVertical: 6,
  },
  amountDueLabel: {
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: "Helvetica-Bold",
    color: COLOR.navy,
  },
  amountDueValue: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: COLOR.blue,
  },

  // Meta boxes row
  metaRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  metaBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: 6,
    padding: 10,
    backgroundColor: COLOR.softBg,
  },
  metaLabel: {
    fontSize: 8,
    letterSpacing: 1,
    color: COLOR.muted,
  },
  metaValue: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: COLOR.navy,
    marginTop: 4,
  },

  // Section heading
  sectionHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    marginBottom: 4,
  },
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    letterSpacing: 2,
    color: COLOR.navy,
    marginRight: 8,
  },
  pill: {
    backgroundColor: COLOR.blue,
    color: COLOR.white,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 8,
    letterSpacing: 1,
    fontFamily: "Helvetica-Bold",
  },
  sectionRule: {
    height: 2,
    backgroundColor: COLOR.blueLight,
    marginBottom: 8,
  },

  // Drawing card
  drawingImage: {
    width: "100%",
    height: 460,
    objectFit: "contain",
  },
  drawingImagePlaceholder: {
    height: 460,
    alignItems: "center",
    justifyContent: "center",
  },
  // Breakdown grid
  sideGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sideCard: {
    width: "48.7%",
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  sideHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLOR.blue,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  sideHeaderLabel: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  sideHeaderTotal: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  sideItem: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: COLOR.border,
    borderTopStyle: "dashed",
  },
  sideItemFirst: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  sideItemIcon: { marginRight: 6, paddingTop: 2 },
  sideItemCenter: { flex: 1 },
  sideItemName: { fontFamily: "Helvetica-Bold", fontSize: 9 },
  sideItemNameRow: { flexDirection: "row", alignItems: "center" },
  sideItemQty: { color: COLOR.muted, marginLeft: 6, fontSize: 9 },
  sideItemDetail: { color: COLOR.muted, fontSize: 8, marginTop: 2 },
  sideItemTotal: { fontFamily: "Helvetica-Bold", fontSize: 9 },

  // Grand totals
  totalsCard: {
    borderWidth: 1,
    borderColor: COLOR.blue,
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 8,
  },
  totalsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLOR.navy,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  totalsTitle: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    letterSpacing: 1,
  },
  totalsHeaderValue: {
    color: COLOR.blueLight,
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
  },
  totalsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: COLOR.border,
    backgroundColor: COLOR.softBg,
  },
  totalsRowFirst: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: COLOR.softBg,
  },
  totalsCenter: { flex: 1 },
  totalsName: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  totalsDetail: {
    color: COLOR.muted,
    fontSize: 8,
    marginTop: 2,
    fontStyle: "italic",
  },
  totalsQty: {
    color: COLOR.muted,
    fontSize: 9,
    marginRight: 12,
    textAlign: "right",
    width: 50,
    paddingTop: 2,
  },
  totalsValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    width: 70,
    textAlign: "right",
    paddingTop: 2,
  },

  totalsFooter: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopStyle: "dashed",
    borderTopColor: COLOR.border,
    backgroundColor: COLOR.softBg,
  },
  totalsFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  totalsFooterLabel: { color: COLOR.text },
  totalsFooterValue: { fontFamily: "Helvetica-Bold" },
  grandTotalBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLOR.blue,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  grandTotalLabel: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    letterSpacing: 1,
  },
  grandTotalValue: {
    color: COLOR.white,
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
  },
});

const currency = (n: number) =>
  `$${n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function KindIcon({ kind }: { kind: QuoteSideItem["kind"] | "connectors" }) {
  // Small colored mark; react-pdf has no icon set.
  if (kind === "panels") {
    return (
      <View
        style={{
          width: 6,
          height: 6,
          backgroundColor: COLOR.muted,
          marginTop: 3,
        }}
      />
    );
  }
  if (kind === "connectors") {
    return (
      <Text style={{ color: COLOR.blue, fontSize: 10, paddingTop: 0 }}>•</Text>
    );
  }
  // spigots / fasteners — small blue ring
  return (
    <View
      style={{
        width: 8,
        height: 8,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: COLOR.blue,
        marginTop: 2,
      }}
    />
  );
}

export function QuotePdfDocument({ data }: { data: QuotePdfData }) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            {data.logoImage ? (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image
                src={data.logoImage}
                style={{
                  width: 48,
                  height: 48,
                  marginRight: 12,
                  objectFit: "contain",
                }}
              />
            ) : (
              <View style={styles.logo}>
                <Text style={styles.logoText}>CR</Text>
              </View>
            )}
            <View>
              <Text style={styles.brandTitle}>CLEARRAIL</Text>
              <Text style={styles.brandTagline}>GLASS RAILING SYSTEMS</Text>
            </View>
          </View>
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>Clearrail Inc.</Text>
            <Text style={styles.companyLine}>
              1050 Antonio Crt Unit 2/3
            </Text>
            <Text style={styles.companyLine}>Severn, Ontario</Text>
            <Text style={styles.companyLine}>
              {formatPhoneWithCountry(CLEARRAIL_PHONE)} · info@clearrail.ca
            </Text>
          </View>
        </View>
        <View style={styles.headerRule} />

        {/* Bill To + Quote details (incl. amount due) */}
        <View style={styles.billRow}>
          <View style={styles.billBox}>
            <Text style={styles.billLabel}>BILL TO</Text>
            {data.customer?.name ? (
              <Text style={styles.billName}>{data.customer.name}</Text>
            ) : (
              <Text style={[styles.billName, { color: COLOR.muted }]}>
                —
              </Text>
            )}
            {data.customer?.phone ? (
              <Text style={styles.billLine}>
                {formatPhoneWithCountry(data.customer.phone)}
              </Text>
            ) : null}
            {data.customer?.email ? (
              <Text style={styles.billLine}>{data.customer.email}</Text>
            ) : null}
            {(() => {
              const addr = data.customer?.address;
              if (!addr) return null;
              const line1 = [addr.street, addr.apartment]
                .filter(Boolean)
                .join(", ");
              const line2 = [
                addr.city,
                [addr.province, addr.postalCode].filter(Boolean).join(" "),
              ]
                .filter((s) => s && s.length > 0)
                .join(", ");
              return (
                <>
                  {line1 ? (
                    <Text style={styles.billLine}>{line1}</Text>
                  ) : null}
                  {line2 ? (
                    <Text style={styles.billLine}>{line2}</Text>
                  ) : null}
                </>
              );
            })()}
          </View>
          <View style={styles.quoteDetailsBox}>
            <View style={styles.quoteDetailRow}>
              <Text style={styles.quoteDetailLabel}>QUOTE #</Text>
              <Text style={styles.quoteDetailValue}>{data.quoteNumber}</Text>
            </View>
            <View style={styles.quoteDetailRow}>
              <Text style={styles.quoteDetailLabel}>DATE</Text>
              <Text style={styles.quoteDetailValue}>{data.date}</Text>
            </View>
            <View style={styles.quoteDetailRow}>
              <Text style={styles.quoteDetailLabel}>DUE DATE</Text>
              <Text style={styles.quoteDetailValue}>{data.validUntil}</Text>
            </View>
            <View style={styles.quoteDetailDivider} />
            <View style={styles.quoteDetailRow}>
              <Text style={styles.amountDueLabel}>AMOUNT DUE (CAD)</Text>
              <Text style={styles.amountDueValue}>
                {currency(data.grandTotal)}
              </Text>
            </View>
          </View>
        </View>

        {/* Project Drawing */}
        <View style={styles.sectionHeadRow}>
          <Text style={styles.sectionTitle}>PROJECT DRAWING</Text>
          <Text style={styles.pill}>LAYOUT</Text>
        </View>
        <View style={styles.sectionRule} />
        {data.sceneImage ? (
          // eslint-disable-next-line jsx-a11y/alt-text
          <Image src={data.sceneImage} style={styles.drawingImage} />
        ) : (
          <View style={styles.drawingImagePlaceholder}>
            <Text style={{ color: COLOR.muted }}>Project layout drawing</Text>
          </View>
        )}
      </Page>

      {/* Page 2 — Breakdown by side (commented out: skipped so the grand
          total summary becomes the second page) */}
      {/*
      <Page size="LETTER" style={styles.page}>
        <PageHeaderCompact quoteNumber={data.quoteNumber} />
        <View style={styles.sectionHeadRow}>
          <Text style={styles.sectionTitle}>BREAKDOWN BY SIDE</Text>
          <Text style={styles.pill}>DETAIL</Text>
        </View>
        <View style={styles.sectionRule} />
        <View style={styles.sideGrid}>
          {data.sides.map((side, sideIdx) => (
            <View key={sideIdx} style={styles.sideCard} wrap={false}>
              <View style={styles.sideHeader}>
                <Text style={styles.sideHeaderLabel}>{side.label}</Text>
                <Text style={styles.sideHeaderTotal}>
                  {currency(side.total)}
                </Text>
              </View>
              {side.items.map((item, i) => (
                <View
                  key={i}
                  style={i === 0 ? styles.sideItemFirst : styles.sideItem}
                >
                  <View style={styles.sideItemIcon}>
                    <KindIcon kind={item.kind} />
                  </View>
                  <View style={styles.sideItemCenter}>
                    <View style={styles.sideItemNameRow}>
                      <Text style={styles.sideItemName}>{item.name}</Text>
                      <Text style={styles.sideItemQty}>
                        — {item.quantity} {item.quantity === 1 ? "pc" : "pcs"}
                      </Text>
                    </View>
                    {item.detail ? (
                      <Text style={styles.sideItemDetail}>{item.detail}</Text>
                    ) : null}
                  </View>
                  <Text style={styles.sideItemTotal}>
                    {currency(item.total)}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </Page>
      */}

      {/* Page 2 — Grand total summary */}
      <Page size="LETTER" style={styles.page}>
        <PageHeaderCompact quoteNumber={data.quoteNumber} />
        <View style={styles.totalsCard}>
          <View style={styles.totalsHeader}>
            <Text style={styles.totalsTitle}>GRAND TOTAL SUMMARY</Text>
            <Text style={styles.totalsHeaderValue}>
              {currency(data.grandTotal)}
            </Text>
          </View>
          {data.totals.map((row, i) => (
            <View
              key={i}
              style={i === 0 ? styles.totalsRowFirst : styles.totalsRow}
            >
              <View style={styles.sideItemIcon}>
                <KindIcon kind={row.kind} />
              </View>
              <View style={styles.totalsCenter}>
                <Text style={styles.totalsName}>{row.name}</Text>
                {row.detail ? (
                  <Text style={styles.totalsDetail}>{row.detail}</Text>
                ) : null}
                {row.extraLines?.map((line, j) => (
                  <Text key={j} style={styles.totalsDetail}>
                    {line}
                  </Text>
                ))}
              </View>
              <Text style={styles.totalsQty}>
                {row.quantity} {row.quantity === 1 ? "pc" : "pcs"}
              </Text>
              <Text style={styles.totalsValue}>{currency(row.total)}</Text>
            </View>
          ))}

          <View style={styles.totalsFooter}>
            <View style={styles.totalsFooterRow}>
              <Text style={styles.totalsFooterLabel}>Subtotal</Text>
              <Text style={styles.totalsFooterValue}>
                {currency(data.subtotal)}
              </Text>
            </View>
            <View style={styles.totalsFooterRow}>
              <Text style={styles.totalsFooterLabel}>HST (13%)</Text>
              <Text style={styles.totalsFooterValue}>
                {currency(data.tax)}
              </Text>
            </View>
          </View>

          <View style={styles.grandTotalBar}>
            <Text style={styles.grandTotalLabel}>GRAND TOTAL</Text>
            <Text style={styles.grandTotalValue}>
              {currency(data.grandTotal)}
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function PageHeaderCompact({ quoteNumber }: { quoteNumber: string }) {
  return (
    <>
      <View style={styles.compactHeader}>
        <View style={styles.compactLogoRow}>
          <View style={styles.compactLogo}>
            <Text style={styles.compactLogoText}>CR</Text>
          </View>
          <Text style={styles.compactBrand}>CLEARRAIL</Text>
        </View>
        <Text style={styles.compactMeta}>Quote {quoteNumber}</Text>
      </View>
      <View style={styles.headerRule} />
    </>
  );
}
