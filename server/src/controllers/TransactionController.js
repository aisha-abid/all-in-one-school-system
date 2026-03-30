import Transaction from "../models/Transaction.js"
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

// ✅ Sirf yeh categories manually add ho sakti hain
const MANUAL_CATEGORIES = [
  "admission_fee",
  "fine",
  "donation",
  "other_income",
  "electricity",
  "maintenance",
  "other_expense",
]
// ✅ Yeh categories aggregate hongi — individual nahi dikhegi
const AGGREGATE_CATEGORIES = new Set([
  "student_fee",
  "salary",
  "stationery_sale",
  "stock_purchase",
])
// Month label banao
const buildLabel = (category, date) => {
  const d = new Date(date)
  const monthName = d.toLocaleString("default", { month: "long" })
  const year = d.getFullYear()
  if (category === "student_fee")    return `Student Fee Total - ${monthName} ${year}`
  if (category === "salary")         return `Salary Total - ${monthName} ${year}`
  if (category === "stationery_sale") return `Stationery Sale Total - ${monthName} ${year}`
  if (category === "stock_purchase") return `Stock Purchase Total - ${monthName} ${year}`
  return `Total - ${monthName} ${year}`
}
// Individual entries ko month wise group karo
const aggregateTransactions = (transactions = []) => {
  const aggregateMap = new Map()
  const nonAggregated = []

  for (const tx of transactions) {
    const plain = typeof tx.toObject === "function" ? tx.toObject() : tx

    if (!AGGREGATE_CATEGORIES.has(plain.category)) {
      nonAggregated.push(plain)
      continue
    }

    const d = new Date(plain.date)
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    const key = `${plain.category}:${ym}`

    if (!aggregateMap.has(key)) {
      aggregateMap.set(key, {
        ...plain,
        _id:         `${plain.category}_${ym}`,
        amount:      Number(plain.amount) || 0,
        description: buildLabel(plain.category, plain.date),
        referenceId: `aggregated_${plain.category}`, // auto badge ke liye
      })
    } else {
      const agg = aggregateMap.get(key)
      agg.amount += Number(plain.amount) || 0
      // Latest date rakho
      if (new Date(plain.date) > new Date(agg.date)) {
        agg.date = plain.date
      }
    }
  }

  return [...nonAggregated, ...aggregateMap.values()]
}

// ─────────────────────────────────────────────
// ADD TRANSACTION (manual entry only)
// ─────────────────────────────────────────────
export const addTransaction = async (req, res) => {
  try {
    const { type, category, amount, description, date } = req.body

    if (!type || !category || !amount) {
      return res.status(400).json({ message: "type, category, amount required" })
    }

    if (!MANUAL_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `"${category}" automatically record hoti hai — manually add nahi kar saktay`
      })
    }

    const transaction = await Transaction.create({
      ownerId: getOwnerId(req.user),
      type,
      category,
      amount,
      description,
      date:      date || new Date(),
      createdBy: req.user?._id,
    })

    res.status(201).json(transaction)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// ─────────────────────────────────────────────
// AUTO ENTRY — fee/salary/stationery controllers call karte hain
// ─────────────────────────────────────────────
export const createAutoTransaction = async ({
  type, category, amount, description,
  referenceId, referenceModel, createdBy, ownerId, date,
}) => {
  try {
    // Duplicate avoid karo
    if (referenceId) {
      const exists = await Transaction.findOne({ ownerId, referenceId, type, category }).select("_id")
      if (exists) return
    }

    await Transaction.create({
      ownerId,
      type,
      category,
      amount,
      description,
      referenceId:    referenceId    || null,
      referenceModel: referenceModel || null,
      createdBy:      createdBy      || null,
      date:           date           || new Date(),
    })
  } catch (err) {
    console.error("Auto transaction error:", err.message)
  }
}

// ─────────────────────────────────────────────
// GET ALL TRANSACTIONS
// ─────────────────────────────────────────────
export const getTransactions = async (req, res) => {
  try {
    const { month, year, type, category } = req.query

    const filter = buildOwnerFilter(req.user)
    if (type)     filter.type     = type
    if (category) filter.category = category

    // ✅ parseInt — string "3" → number 3
    const m = parseInt(month)     
    const y = parseInt(year)

    if (m && y) {
      const start = new Date(y, m - 1, 1)
      const end   = new Date(y, m, 1)
      filter.date = { $gte: start, $lt: end }
    } else if (y) {
      const start = new Date(y, 0, 1)
      const end   = new Date(y + 1, 0, 1)
      filter.date = { $gte: start, $lt: end }
    }

    const rawTransactions = await Transaction.find(filter)
      .sort({ date: 1 })  // oldest first for correct balance
      .populate("createdBy", "name")

    // ✅ Aggregate — student fee, salary etc month wise group
    const aggregated = aggregateTransactions(rawTransactions)

    // Running balance — oldest to newest
    let balance = 0
    const withBalance = aggregated
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(t => {
        balance += t.type === "income" ? t.amount : -t.amount
        return { ...t, runningBalance: balance }
      })

    // Summary raw transactions se (accurate)
    const totalIncome  = rawTransactions.filter(t => t.type === "income") .reduce((s, t) => s + t.amount, 0)
    const totalExpense = rawTransactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0)
    const netBalance   = totalIncome - totalExpense

    res.json({
      transactions: withBalance.reverse(), // newest first for table
      summary: { totalIncome, totalExpense, netBalance, totalEntries: withBalance.length },
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// ─────────────────────────────────────────────
// GET MONTHLY SUMMARY — dashboard ke liye
// ─────────────────────────────────────────────
export const getMonthlySummary = async (req, res) => {
  try {
    const year  = parseInt(req.query.year) || new Date().getFullYear()
    const start = new Date(year, 0, 1)
    const end   = new Date(year + 1, 0, 1)

    const transactions = await Transaction.find(buildOwnerFilter(req.user, { date: { $gte: start, $lt: end } }))

    const months = Array.from({ length: 12 }, (_, i) => ({
      month:     i + 1,
      monthName: new Date(year, i, 1).toLocaleString("default", { month: "short" }),
      income:    0,
      expense:   0,
    }))

    transactions.forEach(t => {
      const m = new Date(t.date).getMonth()
      if (t.type === "income")  months[m].income  += t.amount
      if (t.type === "expense") months[m].expense += t.amount
    })

    res.json(months)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// ─────────────────────────────────────────────
// DELETE — sirf manual entries
// ─────────────────────────────────────────────
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne(buildOwnerFilter(req.user, { _id: req.params.id }))

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" })
    }

    if (transaction.referenceId) {
      return res.status(400).json({
        message: "Auto-generated entries delete nahi ho sakti"
      })
    }

    await Transaction.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }))
    res.json({ message: "Transaction deleted" })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
