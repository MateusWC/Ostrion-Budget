"use client";

import { useState } from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import type { Budget, BudgetItem, Company } from "@/types";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: "#1f2937" },
  header: { marginBottom: 30, borderBottom: "2pt solid #e5e7eb", paddingBottom: 15 },
  title: { fontSize: 20, fontWeight: 700, color: "#2563eb", marginBottom: 4 },
  subtitle: { fontSize: 9, color: "#6b7280" },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8, borderBottom: "1pt solid #e5e7eb", paddingBottom: 4 },
  row: { flexDirection: "row", marginBottom: 4 },
  col: { flex: 1 },
  label: { fontSize: 8, color: "#9ca3af", textTransform: "uppercase", marginBottom: 2 },
  value: { fontSize: 10, fontWeight: 700 },
  table: { marginTop: 10 },
  tableHeader: { flexDirection: "row", backgroundColor: "#f3f4f6", padding: 6, borderRadius: 4 },
  tableHeaderText: { fontSize: 8, fontWeight: 700, color: "#6b7280", textTransform: "uppercase" },
  tableRow: { flexDirection: "row", padding: 6, borderBottom: "1pt solid #f3f4f6" },
  tableCell: { fontSize: 9 },
  tableFooter: { flexDirection: "row", padding: 6, borderTop: "2pt solid #1f2937", marginTop: 4 },
  total: { fontSize: 12, fontWeight: 700 },
  conditions: { marginTop: 20, backgroundColor: "#f9fafb", padding: 12, borderRadius: 4 },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, textAlign: "center", fontSize: 7, color: "#9ca3af", borderTop: "1pt solid #e5e7eb", paddingTop: 8 },
});

interface BudgetPDFProps {
  budget: Budget;
  items: BudgetItem[];
  company: Company;
  isFreePlan?: boolean;
}

export async function generateBudgetPDFBlob({ budget, items, company, isFreePlan }: BudgetPDFProps) {
  return await pdf(<BudgetPDFDocument budget={budget} items={items} company={company} isFreePlan={isFreePlan} />).toBlob();
}

export function BudgetPDFDocument({ budget, items, company, isFreePlan }: BudgetPDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>ORCAMENTO</Text>
          <Text style={styles.subtitle}>Emitido em {new Date(budget.created_at).toLocaleDateString("pt-BR")}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Emitido por</Text>
              <Text style={styles.value}>{company.name}</Text>
              <Text style={{ fontSize: 8, color: "#6b7280" }}>{company.document}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Cliente</Text>
              <Text style={styles.value}>{budget.client_name}</Text>
              <Text style={{ fontSize: 8, color: "#6b7280" }}>{budget.client_document}</Text>
              {budget.client_phone && <Text style={{ fontSize: 8, color: "#6b7280" }}>{budget.client_phone}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Itens do Orcamento</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <View style={{ flex: 4 }}><Text style={styles.tableHeaderText}>Descricao</Text></View>
              <View style={{ flex: 1, alignItems: "flex-end" }}><Text style={styles.tableHeaderText}>Qtd</Text></View>
              <View style={{ flex: 2, alignItems: "flex-end" }}><Text style={styles.tableHeaderText}>Valor Unit.</Text></View>
              <View style={{ flex: 2, alignItems: "flex-end" }}><Text style={styles.tableHeaderText}>Total</Text></View>
            </View>
            {items.map((item) => (
              <View key={item.id} style={styles.tableRow}>
                <View style={{ flex: 4 }}><Text style={styles.tableCell}>{item.description}</Text></View>
                <View style={{ flex: 1, alignItems: "flex-end" }}><Text style={styles.tableCell}>{item.quantity}</Text></View>
                <View style={{ flex: 2, alignItems: "flex-end" }}><Text style={styles.tableCell}>R$ {item.unit_price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text></View>
                <View style={{ flex: 2, alignItems: "flex-end" }}><Text style={styles.tableCell}>R$ {item.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text></View>
              </View>
            ))}
            <View style={styles.tableFooter}>
              <View style={{ flex: 7, alignItems: "flex-end" }}><Text style={[styles.tableCell, { fontWeight: 700, marginRight: 12 }]}>TOTAL</Text></View>
              <View style={{ flex: 2, alignItems: "flex-end" }}><Text style={styles.total}>R$ {budget.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text></View>
            </View>
          </View>
        </View>

        <View style={styles.conditions}>
          <Text style={[styles.value, { marginBottom: 4 }]}>Condicoes</Text>
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Validade</Text>
              <Text style={{ fontSize: 9 }}>{new Date(budget.valid_until + "T00:00:00").toLocaleDateString("pt-BR")}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>Forma de pagamento</Text>
              <Text style={{ fontSize: 9 }}>{budget.payment_terms}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>Orcamento gerado via Ostrion — Sistema de Orcamentos Inteligente</Text>

        {isFreePlan && (
          <Text
            style={{
              position: "absolute",
              top: "45%",
              left: "15%",
              fontSize: 48,
              color: "#d1d5db",
              opacity: 0.25,
              transform: "rotate(-30deg)",
              fontWeight: 700,
            }}
          >
            Ostrion
          </Text>
        )}
      </Page>
    </Document>
  );
}

export default function BudgetPDFDownload({ budget, items, company, isFreePlan, label, className }: BudgetPDFProps & { label?: string; className?: string }) {
  const [generating, setGenerating] = useState(false);

  async function handleDownload() {
    setGenerating(true);
    try {
      const blob = await pdf(<BudgetPDFDocument budget={budget} items={items} company={company} isFreePlan={isFreePlan} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orcamento-${budget.client_name.replace(/\s+/g, "-").toLowerCase()}-${budget.id.split("-").pop()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Erro ao gerar PDF:", err);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={generating}
      className={className}
    >
      {generating ? "Gerando PDF..." : label || "Download PDF"}
    </button>
  );
}
