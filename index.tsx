import { useState, useMemo } from "react";

const Section = ({ title, color, children }) => (
  <div style={{ marginBottom: 24 }}>
    <div style={{ background: color, color: "#fff", fontWeight: 700, fontSize: 13, padding: "6px 12px", borderRadius: "6px 6px 0 0", letterSpacing: 0.5 }}>{title}</div>
    <div style={{ border: `1px solid ${color}`, borderTop: "none", borderRadius: "0 0 6px 6px", padding: "12px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px" }}>
      {children}
    </div>
  </div>
);

const Field = ({ label, value, onChange, note, readOnly, prefix = "$", isPercent }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
    <label style={{ fontSize: 11, color: "#555", fontWeight: 600 }}>{label}{note && <span style={{ color: "#888", fontWeight: 400, marginLeft: 4 }}>({note})</span>}</label>
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      {!isPercent && prefix && !readOnly && <span style={{ fontSize: 12, color: "#333" }}>{prefix}</span>}
      {readOnly
        ? <span style={{ flex: 1, padding: "4px 6px", fontSize: 13, color: "#2a6e2a", fontWeight: 700, background: "#f0f4f0", border: "1px solid #ddd", borderRadius: 4 }}>
            {isPercent ? value + "%" : (prefix || "") + Number(value).toLocaleString()}
          </span>
        : <input
            type="text"
            value={value === 0 ? "" : Number(value).toLocaleString()}
            onChange={e => { const raw = e.target.value.replace(/,/g, ""); onChange && onChange(parseFloat(raw) || 0); }}
            style={{ flex: 1, border: "1px solid #aaa", borderRadius: 4, padding: "4px 6px", fontSize: 13, background: "#fff", color: "#111", outline: "none", minWidth: 0 }}
          />
      }
      {isPercent && !readOnly && <span style={{ fontSize: 12, color: "#333" }}>%</span>}
    </div>
  </div>
);

const fmt = (n) => isNaN(n) || !isFinite(n) ? "—" : "$" + Math.round(n).toLocaleString();
const fmt2 = (n) => isNaN(n) || !isFinite(n) ? "—" : "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct = (n) => isNaN(n) || !isFinite(n) ? "—" : (n * 100).toFixed(1) + "%";

const ResultRow = ({ label, value, highlight }) => (
  <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #eee", background: highlight ? "#fff8e1" : "transparent" }}>
    <span style={{ fontSize: 12, color: "#444" }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 700, color: highlight ? "#b26a00" : "#1a5c1a" }}>{value}</span>
  </div>
);

// ── Mortgage Calculator ──────────────────────────────────────
const MortgageCalc = ({ onPaymentChange }) => {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [years, setYears] = useState("");
  const [paymentsPerYear, setPaymentsPerYear] = useState("12");
  const [startDate, setStartDate] = useState("");

  const mc = useMemo(() => {
    const P = parseFloat(loanAmount) || 0;
    const annualRate = parseFloat(interestRate) / 100 || 0;
    const n = parseInt(paymentsPerYear) || 12;
    const Y = parseInt(years) || 0;
    const totalPayments = Y * n;
    const r = annualRate / n;
    let scheduledPayment = 0;
    if (r === 0) { scheduledPayment = P / totalPayments; }
    else { scheduledPayment = P * (r * Math.pow(1 + r, totalPayments)) / (Math.pow(1 + r, totalPayments) - 1); }
    const totalPaymentAmount = scheduledPayment * totalPayments;
    const totalInterestPaid = totalPaymentAmount - P;
    let dateOfLastPayment = "—";
    if (startDate) {
      const d = new Date(startDate);
      d.setMonth(d.getMonth() + totalPayments);
      dateOfLastPayment = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    }
    const rows = [];
    let balance = P;
    for (let i = 1; i <= totalPayments; i++) {
      const interestPaid = balance * r;
      const capitalPaid = scheduledPayment - interestPaid;
      const endBalance = balance - capitalPaid;
      let dateStr = "";
      if (startDate) {
        const d = new Date(startDate);
        d.setMonth(d.getMonth() + i);
        dateStr = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      }
      rows.push({ no: i, date: dateStr, startBalance: balance, payment: scheduledPayment, capitalPaid, interestPaid, endBalance: Math.max(0, endBalance) });
      balance = Math.max(0, endBalance);
      if (balance < 0.01) break;
    }
    return { scheduledPayment, totalPayments, totalPaymentAmount, totalInterestPaid, dateOfLastPayment, rows };
  }, [loanAmount, interestRate, years, paymentsPerYear, startDate]);

  const MInput = ({ label, value, onChange, prefix, suffix, type = "text" }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, marginBottom: 6 }}>
      <label style={{ fontSize: 11, color: "#555", fontWeight: 600 }}>{label}</label>
      <div style={{ display: "flex", alignItems: "center", background: "#f3e8fc", border: "1px solid #c97fe8", borderRadius: 4, overflow: "hidden" }}>
        {prefix && <span style={{ padding: "4px 6px", fontSize: 12, color: "#666" }}>{prefix}</span>}
        <input type={type} value={value} onChange={e => onChange(e.target.value)}
          style={{ border: "none", background: "transparent", padding: "4px 6px", fontSize: 13, fontWeight: 700, color: "#222", outline: "none", flex: 1, textAlign: "right" }} />
        {suffix && <span style={{ padding: "4px 6px", fontSize: 12, color: "#666" }}>{suffix}</span>}
      </div>
    </div>
  );

  const MCalc = ({ label, value }) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #eee" }}>
      <span style={{ fontSize: 12, color: "#444" }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color: "#1a3a5c" }}>{value}</span>
    </div>
  );

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: "#2980b9", fontStyle: "italic", fontWeight: 700, marginBottom: 8 }}>User-Input Fields:</div>
          <MInput label="Loan Amount" value={loanAmount} onChange={setLoanAmount} prefix="$" />
          <MInput label="Interest Rate (%)" value={interestRate} onChange={setInterestRate} suffix="%" />
          <MInput label="Number of Years" value={years} onChange={setYears} />
          <MInput label="Payments Per Year" value={paymentsPerYear} onChange={setPaymentsPerYear} />
          <MInput label="Start Date (optional)" value={startDate} onChange={setStartDate} type="date" />
        </div>
        <div>
          <div style={{ fontSize: 11, color: "#2980b9", fontStyle: "italic", fontWeight: 700, marginBottom: 8 }}>Fixed Calculations:</div>
          <MCalc label="Scheduled Payment Amount" value={fmt2(mc.scheduledPayment)} />
          <MCalc label="Total No. Payments" value={mc.totalPayments || "—"} />
          <MCalc label="Total Payment Amount" value={fmt2(mc.totalPaymentAmount)} />
          <MCalc label="Total Interest Paid" value={fmt2(mc.totalInterestPaid)} />
          <MCalc label="Date of Last Payment" value={mc.dateOfLastPayment} />
          <button
            onClick={() => onPaymentChange(mc.scheduledPayment)}
            style={{ marginTop: 12, width: "100%", background: "#1a3a5c", color: "#fff", border: "none", borderRadius: 4, padding: "7px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
            ↑ Use as Mortgage Payment
          </button>
        </div>
      </div>

      {/* Amortization Table */}
      <div style={{ overflowX: "auto", maxHeight: 280, overflowY: "auto", borderRadius: 6, border: "1px solid #cde" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 11 }}>
          <thead style={{ position: "sticky", top: 0 }}>
            <tr style={{ background: "#a8d8ea" }}>
              {["#", "Date", "Start Balance", "Payment", "Capital Paid", "Interest Paid", "Remaining"].map(h => (
                <th key={h} style={{ padding: "6px 8px", fontWeight: 700, color: "#1a3a5c", textAlign: "right", whiteSpace: "nowrap", borderBottom: "2px solid #7bbdd4" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mc.rows.map((row, i) => (
              <tr key={row.no} style={{ background: i % 2 === 0 ? "#f7fcff" : "#fff" }}>
                <td style={{ padding: "4px 8px", textAlign: "center", color: "#555" }}>{row.no}</td>
                <td style={{ padding: "4px 8px", textAlign: "right", color: "#555" }}>{row.date || "—"}</td>
                <td style={{ padding: "4px 8px", textAlign: "right" }}>{fmt2(row.startBalance)}</td>
                <td style={{ padding: "4px 8px", textAlign: "right" }}>{fmt2(row.payment)}</td>
                <td style={{ padding: "4px 8px", textAlign: "right" }}>{fmt2(row.capitalPaid)}</td>
                <td style={{ padding: "4px 8px", textAlign: "right" }}>{fmt2(row.interestPaid)}</td>
                <td style={{ padding: "4px 8px", textAlign: "right" }}>{fmt2(row.endBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ── Main App ─────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("underwriting");
  const [financeType, setFinanceType] = useState("hardmoney");
  const [v, setV] = useState({
    address: "", mapUrl: "",
    conservativeMV: 0, landPurchasePrice: 0, costToBuildPerSqft: 0, sqftPerBuilding: 0,
    titleCostsPct: 0, appraisalCost: 0, surveyCost: 0, hoa: 0, taxPct: 0,
    unitCount: 0, avgWeeklyRent: 0,
    hmLoanInterest: 0, hmOrigPoints: 0, ltc: 0,
    convLoanInterest: 0, convOrigPoints: 0, ltv: 0, yearsAmortized: 0, holdYears: 0,
    appreciationValue: 0, appreciationRent: 0,
    avgStabilizationMonths: 0, phaseOneRepairsEst: 0, phaseTwoPadsplitPlatforming: 0, estProjectTimeline: 0,
    refinanceAppraisalCost: 0, refinanceLoanCosts: 0, refinanceClosingCosts: 0,
    entryTotalFee: 0, fractionalFeesUpfront: 0, reserves: 0, management5yr: 0,
    creditSponsorBuild: 0, creditSponsorDscr: 0,
    padsplitPlatforming: 0, furnishings: 0, mortgage: 0,
  });

  const s = (key) => (val) => setV(p => ({ ...p, [key]: val }));

  const c = useMemo(() => {
    const phaseOneRepairs = v.costToBuildPerSqft * v.sqftPerBuilding;
    const excessRooms = Math.max(0, v.unitCount - 10);
    const insurance = 4500 + excessRooms * (4500 * 0.05);
    const taxAnnual = v.conservativeMV * (v.taxPct / 100);
    const monthlyIncome = v.avgWeeklyRent * v.unitCount * 52 / 12;
    const furnitureAllowance = (v.unitCount * 1000) * 1.10;
    const utilities = monthlyIncome * 0.11;
    const maintenance = monthlyIncome * 0.10;
    const padsplitFee = monthlyIncome * 0.11;
    const propertyMgmt = monthlyIncome * 0.08;
    const acquisition = v.landPurchasePrice;
    const totalCost = acquisition + phaseOneRepairs;
    const titleCosts = v.landPurchasePrice * (v.titleCostsPct / 100);
    const hardMoneyLoan = financeType === "hardmoney" ? totalCost * (v.ltc / 100) : 0;
    const loanCost = hardMoneyLoan * (v.hmOrigPoints / 100);
    const totalClosingCosts = titleCosts + loanCost + v.appraisalCost + v.surveyCost;
    const purchaseTotal = financeType === "hardmoney" ? totalCost - hardMoneyLoan + totalClosingCosts : totalCost + totalClosingCosts;
    const p1Loan = hardMoneyLoan * (v.hmLoanInterest / 100 / 12);
    const p1Taxes = taxAnnual / 12;
    const p1Insurance = insurance / 12;
    const p1HOA = v.hoa / 12;
    const p1Utilities = utilities;
    const p1TotalPerMonth = p1Loan + p1Taxes + p1Insurance + p1HOA + p1Utilities;
    const p1Total = p1TotalPerMonth * v.avgStabilizationMonths;
    const loanAmountAfterRefi = v.conservativeMV * (v.ltv / 100);
    const refiTotal = v.refinanceClosingCosts + v.refinanceLoanCosts + v.refinanceAppraisalCost;
    const mortgage = v.mortgage;
    const insuranceMo = insurance / 12;
    const taxes = taxAnnual / 12;
    const hoa = v.hoa / 12;
    const vacancy = monthlyIncome * 0.15;
    const totalOperating = mortgage + insuranceMo + taxes + hoa + maintenance + utilities + vacancy + padsplitFee + propertyMgmt;
    const monthlyProfit = monthlyIncome - totalOperating;
    const annualCashFlow = monthlyProfit * 12;
    const totalOutOfPocket = purchaseTotal + p1Total + refiTotal + furnitureAllowance + v.padsplitPlatforming;
    const totalCostPerUnit = totalCost / v.unitCount;
    const cashOnCash = annualCashFlow / totalOutOfPocket;
    const annualDebtService = mortgage * 12;
    const noi = monthlyIncome * 12 - (totalOperating - mortgage) * 12;
    const dscr = noi / annualDebtService;
    const totalCashFlow = annualCashFlow * v.holdYears;
    const moveInReady = phaseOneRepairs + v.padsplitPlatforming + v.furnishings;
    const entrySubtotal = v.fractionalFeesUpfront + v.reserves + v.management5yr + v.creditSponsorBuild + v.creditSponsorDscr;
    const fractionalRaise = v.entryTotalFee - entrySubtotal;
    const phaseTwoMonthlyTotal = mortgage + insuranceMo + utilities / 12;
    const phaseTwoTotal = v.padsplitPlatforming + furnitureAllowance + phaseTwoMonthlyTotal;
    return {
      phaseOneRepairs, insurance, taxAnnual, monthlyIncome, furnitureAllowance,
      utilities, maintenance, padsplitFee, propertyMgmt,
      acquisition, totalCost, titleCosts, hardMoneyLoan, loanCost, totalClosingCosts, purchaseTotal,
      p1Loan, p1Taxes, p1Insurance, p1HOA, p1Utilities, p1TotalPerMonth, p1Total,
      loanAmountAfterRefi, refiTotal, mortgage, insuranceMo, taxes, hoa,
      vacancy, totalOperating, monthlyProfit, annualCashFlow,
      totalOutOfPocket, totalCostPerUnit, cashOnCash, dscr, noi,
      totalCashFlow, moveInReady, entrySubtotal, fractionalRaise,
      phaseTwoMonthlyTotal, phaseTwoTotal
    };
  }, [v, financeType]);

  const tabs = [
    { id: "underwriting", label: "📋 Underwriting" },
    { id: "mortgage", label: "🏦 Mortgage Calculator" },
  ];

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 960, margin: "0 auto", padding: 16 }}>
      {/* Header */}
      <div style={{ background: "#1a3a5c", color: "#fff", padding: "14px 16px", borderRadius: 8, marginBottom: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.5, marginBottom: 10 }}>🏗️ Underwriting Calculator</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <label style={{ fontSize: 11, color: "#9ab", fontWeight: 600, letterSpacing: 0.4 }}>PROPERTY ADDRESS</label>
            <input value={v.address} onChange={e => setV(p => ({ ...p, address: e.target.value }))}
              placeholder="e.g. 1310 Reeves St, Houston, TX"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, color: "#fff", fontSize: 13, padding: "5px 8px", outline: "none", width: "100%", boxSizing: "border-box" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <label style={{ fontSize: 11, color: "#9ab", fontWeight: 600, letterSpacing: 0.4 }}>MAP URL</label>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input value={v.mapUrl || ""} onChange={e => setV(p => ({ ...p, mapUrl: e.target.value }))}
                placeholder="Paste Google Maps link..."
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, color: "#fff", fontSize: 13, padding: "5px 8px", outline: "none", flex: 1, boxSizing: "border-box" }} />
              {v.mapUrl && (
                <a href={v.mapUrl} target="_blank" rel="noreferrer"
                  style={{ background: "#2e86c1", color: "#fff", fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 4, textDecoration: "none", whiteSpace: "nowrap" }}>
                  View Map ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ padding: "8px 18px", fontSize: 13, fontWeight: 700, borderRadius: "6px 6px 0 0", border: "none", cursor: "pointer",
              background: activeTab === t.id ? "#1a3a5c" : "#dde6f0", color: activeTab === t.id ? "#fff" : "#1a3a5c" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── UNDERWRITING TAB ── */}
      {activeTab === "underwriting" && (
        <>
          {/* Finance Type */}
          <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: "#333" }}>Finance Type:</span>
            {["hardmoney", "cash"].map(type => (
              <label key={type} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 13, fontWeight: financeType === type ? 700 : 400, color: financeType === type ? "#1a3a5c" : "#555" }}>
                <input type="radio" name="financeType" value={type} checked={financeType === type} onChange={() => setFinanceType(type)} style={{ accentColor: "#1a3a5c" }} />
                {type === "hardmoney" ? "Hard Money & Refi" : "Cash & Refi"}
              </label>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* LEFT */}
            <div>
              <Section title="Property Basics" color="#c0392b">
                <Field label="Conservative MV" value={v.conservativeMV} onChange={s("conservativeMV")} note="based on comps" />
                <Field label="Land Purchase Price" value={v.landPurchasePrice} onChange={s("landPurchasePrice")} note="price per parcel" />
                <Field label="Cost to Build per Sq Ft" value={v.costToBuildPerSqft} onChange={s("costToBuildPerSqft")} />
                <Field label="Sq Ft per Building" value={v.sqftPerBuilding} onChange={s("sqftPerBuilding")} prefix="" />
                <Field label="Title Costs %" value={v.titleCostsPct} onChange={s("titleCostsPct")} isPercent prefix="" />
                <Field label="Appraisal Cost" value={v.appraisalCost} onChange={s("appraisalCost")} />
                <Field label="Survey Cost" value={v.surveyCost} onChange={s("surveyCost")} />
                <Field label="HOA" value={v.hoa} onChange={s("hoa")} />
                <Field label="Tax % (by county)" value={v.taxPct} onChange={s("taxPct")} isPercent prefix="" note="e.g. 2.1" />
                <Field label="Tax Annual" value={Math.round(c.taxAnnual)} readOnly note="MV × tax %" />
              </Section>

              <Section title="Income & Operations" color="#27ae60">
                <Field label="Unit Count" value={v.unitCount} onChange={s("unitCount")} prefix="" />
                <Field label="Avg Weekly Rent/Room" value={v.avgWeeklyRent} onChange={s("avgWeeklyRent")} />
                <Field label="Monthly Income" value={Math.round(c.monthlyIncome)} readOnly note="weekly × units × 52/12" />
                <Field label="Furniture Allowance" value={Math.round(c.furnitureAllowance)} readOnly note="$1k/room + 10%" />
                <Field label="Utilities" value={Math.round(c.utilities)} readOnly note="income × 11%" />
                <Field label="Maintenance" value={Math.round(c.maintenance)} readOnly note="income × 10%" />
                <Field label="Padsplit Fee" value={Math.round(c.padsplitFee)} readOnly note="income × 11%" />
                <Field label="Property Management" value={Math.round(c.propertyMgmt)} readOnly note="income × 8%" />
                <Field label="Insurance (annual)" value={Math.round(c.insurance)} readOnly note="$4,500 + 5%/room >10" />
                <Field label="Mortgage (monthly)" value={v.mortgage} onChange={s("mortgage")} note="from mortgage calc" />
              </Section>

              <Section title="Loan Parameters" color="#2980b9">
                {financeType === "hardmoney" && <>
                  <Field label="HM Loan Interest" value={v.hmLoanInterest} onChange={s("hmLoanInterest")} isPercent prefix="" note="Luke lender" />
                  <Field label="HM Orig. Points" value={v.hmOrigPoints} onChange={s("hmOrigPoints")} isPercent prefix="" note="Luke lender" />
                  <Field label="LTC" value={v.ltc} onChange={s("ltc")} isPercent prefix="" note="Loan to Cost" />
                </>}
                <Field label="Conv. Loan Interest" value={v.convLoanInterest} onChange={s("convLoanInterest")} isPercent prefix="" note="Luke lender" />
                <Field label="Conv. Orig. Points" value={v.convOrigPoints} onChange={s("convOrigPoints")} isPercent prefix="" note="Luke lender" />
                <Field label="LTV" value={v.ltv} onChange={s("ltv")} isPercent prefix="" note="provided by lenders" />
                <Field label="Years Amortized" value={v.yearsAmortized} onChange={s("yearsAmortized")} prefix="" />
                <Field label="Length of Hold (YRS)" value={v.holdYears} onChange={s("holdYears")} prefix="" />
                <Field label="Appreciation (Value)" value={v.appreciationValue} onChange={s("appreciationValue")} isPercent prefix="" />
                <Field label="Appreciation (Rent)" value={v.appreciationRent} onChange={s("appreciationRent")} isPercent prefix="" />
              </Section>

              <Section title="Timeline & Estimates" color="#8e44ad">
                <Field label="Avg Stabilization Months" value={v.avgStabilizationMonths} onChange={s("avgStabilizationMonths")} prefix="" />
                <Field label="Phase One Repairs (mo)" value={v.phaseOneRepairsEst} onChange={s("phaseOneRepairsEst")} prefix="" />
                <Field label="Phase Two Padsplit %" value={v.phaseTwoPadsplitPlatforming} onChange={s("phaseTwoPadsplitPlatforming")} prefix="" />
                <Field label="Est. Project Timeline" value={v.estProjectTimeline} onChange={s("estProjectTimeline")} prefix="" />
              </Section>
            </div>

            {/* RIGHT */}
            <div>
              <Section title="Purchase Summary" color="#e67e22">
                <Field label="Acquisition" value={Math.round(c.acquisition)} readOnly note="= Land Purchase Price" />
                <Field label="Phase One Repairs" value={Math.round(c.phaseOneRepairs)} readOnly note="cost/sqft × sqft" />
                <Field label="Total Cost" value={Math.round(c.totalCost)} readOnly note="Acquisition + Phase One" />
                <Field label="Title Costs" value={Math.round(c.titleCosts)} readOnly note="Land Price × Title %" />
                {financeType === "hardmoney" && <>
                  <Field label="Hard Money Loan" value={Math.round(c.hardMoneyLoan)} readOnly note="Total Cost × LTC" />
                  <Field label="Loan Cost" value={Math.round(c.loanCost)} readOnly note="HM Loan × Orig. Points" />
                </>}
                <Field label="Appraisal Cost" value={v.appraisalCost} readOnly />
                <Field label="Survey Cost" value={v.surveyCost} readOnly />
                <Field label="Total Closing Costs" value={Math.round(c.totalClosingCosts)} readOnly note="Title + Loan + Appraisal + Survey" />
                <Field label="Purchase Total" value={Math.round(c.purchaseTotal)} readOnly />
              </Section>

              <Section title="Phase One Costs" color="#d35400">
                <Field label="Loan (monthly)" value={Math.round(c.p1Loan)} readOnly />
                <Field label="Taxes (monthly)" value={Math.round(c.p1Taxes)} readOnly />
                <Field label="Insurance (monthly)" value={Math.round(c.p1Insurance)} readOnly />
                <Field label="Utilities (monthly)" value={Math.round(c.p1Utilities)} readOnly />
                <Field label="Total Per Month" value={Math.round(c.p1TotalPerMonth)} readOnly />
                <Field label="Phase One Total" value={Math.round(c.p1Total)} readOnly />
              </Section>

              <Section title="Refinance" color="#16a085">
                <Field label="Loan Amount (after refi)" value={Math.round(c.loanAmountAfterRefi)} readOnly />
                <Field label="Closing Costs" value={v.refinanceClosingCosts} onChange={s("refinanceClosingCosts")} />
                <Field label="Loan Costs" value={v.refinanceLoanCosts} onChange={s("refinanceLoanCosts")} />
                <Field label="Appraisal Cost" value={v.refinanceAppraisalCost} onChange={s("refinanceAppraisalCost")} />
                <Field label="Refinance Total" value={Math.round(c.refiTotal)} readOnly />
              </Section>

              <Section title="Phase Two" color="#7f8c8d">
                <Field label="Padsplit Platforming" value={v.padsplitPlatforming} onChange={s("padsplitPlatforming")} note="manual" />
                <Field label="Furnishings (Furniture Allowance)" value={Math.round(c.furnitureAllowance)} readOnly note="$1k/room + 10%" />
                <div style={{ gridColumn: "1/-1", fontSize: 11, fontWeight: 700, color: "#555", marginTop: 4, paddingTop: 4, borderTop: "1px dashed #ccc" }}>Total Costs Per Month</div>
                <Field label="Mortgage Payment" value={v.mortgage} onChange={s("mortgage")} note="from mortgage calc" />
                <Field label="Monthly Insurance" value={Math.round(c.insuranceMo)} readOnly note="annual ÷ 12" />
                <Field label="Monthly Utilities" value={Math.round(c.utilities / 12)} readOnly note="income × 11% ÷ 12" />
                <Field label="Total Costs Per Month" value={Math.round(c.phaseTwoMonthlyTotal)} readOnly />
                <Field label="Phase Two Total" value={Math.round(c.phaseTwoTotal)} readOnly note="Platforming + Furnishings + Monthly" />
              </Section>

              <Section title="Entry Breakdown" color="#2c3e50">
                <Field label="Total Entry Fee" value={v.entryTotalFee} onChange={s("entryTotalFee")} />
                <Field label="2 - Fractional Fees Upfront" value={v.fractionalFeesUpfront} onChange={s("fractionalFeesUpfront")} note="3% + $3,500" />
                <Field label="5 - Reserves/Buffer" value={v.reserves} onChange={s("reserves")} note="contingency" />
                <Field label="3 - Management (5 years)" value={v.management5yr} onChange={s("management5yr")} />
                <Field label="6c - Credit Sponsor Build Loan" value={v.creditSponsorBuild} onChange={s("creditSponsorBuild")} />
                <Field label="6d - Credit Sponsor DSCR Loan" value={v.creditSponsorDscr} onChange={s("creditSponsorDscr")} />
                <Field label="Entry Subtotal" value={c.entrySubtotal} readOnly />
                <Field label="Fractional Raise" value={Math.round(c.fractionalRaise)} readOnly />
              </Section>

              <div style={{ background: "#1a3a5c", borderRadius: 8, padding: 16, color: "#fff" }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, borderBottom: "1px solid #456", paddingBottom: 6 }}>📊 Key Returns</div>
                <ResultRow label="Monthly Income" value={fmt(c.monthlyIncome)} />
                <ResultRow label="Total Operating Expenses" value={fmt(c.totalOperating)} />
                <ResultRow label="Monthly Profit" value={fmt(c.monthlyProfit)} highlight />
                <ResultRow label="Annualized Cash Flow" value={fmt(c.annualCashFlow)} />
                <ResultRow label="Total Out Of Pocket" value={fmt(c.totalOutOfPocket)} />
                <ResultRow label="Total Cost Per Unit" value={fmt(c.totalCostPerUnit)} />
                <ResultRow label="Cash On Cash Return" value={fmtPct(c.cashOnCash)} highlight />
                <ResultRow label="DSCR" value={isNaN(c.dscr) ? "—" : c.dscr.toFixed(2)} highlight />
                <ResultRow label={`Total Cash Flow (Yr ${v.holdYears || "?"})`} value={fmt(c.totalCashFlow)} />
                <ResultRow label="Move-In Ready Cost" value={fmt(c.moveInReady)} />
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── MORTGAGE TAB ── */}
      {activeTab === "mortgage" && (
        <div style={{ border: "1px solid #cde", borderRadius: "0 8px 8px 8px", padding: 20, background: "#fff" }}>
          <h3 style={{ margin: "0 0 16px", color: "#1a3a5c", fontSize: 16 }}>🏦 Mortgage Calculator</h3>
          <MortgageCalc onPaymentChange={(amt) => { setV(p => ({ ...p, mortgage: Math.round(amt) })); setActiveTab("underwriting"); }} />
        </div>
      )}

      <div style={{ textAlign: "center", color: "#aaa", fontSize: 11, marginTop: 16 }}>
        Green fields are auto-calculated · Switch tabs to use the Mortgage Calculator
      </div>
    </div>
  );
}
