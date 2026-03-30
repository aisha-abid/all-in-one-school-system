import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Table from "../../components/Table";
import Button from "../../components/Button";
import HeadingNav from "../../components/HeadingNav";
import ClassSelect from "../../components/ClassSelect";
import {
  addPurchaseThunk,
  fetchPurchases,
  fetchStock,
  updatePurchaseThunk,
  deletePurchaseThunk,
} from "../../features/stockThunk";
import { fetchStudents } from "../../features/studentThunk";
import { fetchClasses } from "../../features/classThunks";

const emptyItem = { itemId: "", qty: 1 };

const SummaryCard = ({ label, value, tone = "default" }) => {
  const tones = {
    default: "bg-white text-secondary",
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/20 text-secondary",
    highlight: "bg-highlight/10 text-highlight",
  };

  return (
    <div className={`app-card p-4 ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-65">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
};

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StatusBadge = ({ status }) => {
  const tone =
    status === "PAID"
      ? "bg-primary/10 text-primary"
      : status === "ADDED TO FEE"
      ? "bg-accent/20 text-secondary"
      : "bg-highlight/10 text-highlight";

  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tone}`}>{status}</span>;
};

const StudentPurchasePage = ({ classId }) => {
  const dispatch = useDispatch();

  const purchases = useSelector((state) => state.stock.purchases);
  const students = useSelector((state) => state.students.list);
  const stock = useSelector((state) => state.stock.stock);

  const [openModal, setOpenModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [selectedClass, setSelectedClass] = useState(classId || "");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("PENDING");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [items, setItems] = useState([{ ...emptyItem }]);

  const [filterStatus, setFilterStatus] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  useEffect(() => {
    dispatch(fetchPurchases(classId));
    dispatch(fetchStock());
    dispatch(fetchStudents());
    dispatch(fetchClasses());
  }, [dispatch, classId]);

  const resetForm = () => {
    setEditId(null);
    setSelectedClass(classId || "");
    setSelectedStudent("");
    setStudentSearch("");
    setPaymentStatus("PENDING");
    setPurchaseDate(new Date().toISOString().split("T")[0]);
    setItems([{ ...emptyItem }]);
  };

  const handleOpenAdd = () => {
    resetForm();
    setOpenModal(true);
  };

  const handleOpenEdit = (purchase) => {
    setEditId(purchase._id);
    setSelectedClass(purchase.classId?._id || "");
    setSelectedStudent(purchase.studentId?._id || "");
    setStudentSearch("");
    setPaymentStatus(purchase.paymentStatus || "PENDING");
    setPurchaseDate(purchase.date || new Date().toISOString().split("T")[0]);
    setItems(
      purchase.items.map((item) => ({
        itemId: typeof item.itemId === "object" ? item.itemId?._id : item.itemId,
        qty: item.qty,
      }))
    );
    setOpenModal(true);
  };

  const filteredStudents = useMemo(
    () =>
      students
        .filter((student) => {
          if (!selectedClass) return true;
          const studentClassId =
            typeof student.studentClass === "object" ? student.studentClass?._id : student.studentClass;
          return studentClassId === selectedClass;
        })
        .filter((student) => student.studentName.toLowerCase().includes(studentSearch.toLowerCase())),
    [students, selectedClass, studentSearch]
  );

  const addItemRow = () => setItems((current) => [...current, { ...emptyItem }]);
  const removeItemRow = (index) => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));

  const handleItemChange = (index, field, value) => {
    const nextItems = [...items];
    if (field === "itemId") {
      nextItems[index] = { itemId: value, qty: 1 };
    } else if (field === "qty") {
      nextItems[index] = { ...nextItems[index], qty: Number(value) };
    }
    setItems(nextItems);
  };

  const getStockItem = (itemId) => stock.find((item) => item._id === itemId) || null;

  const totalAmount = useMemo(
    () =>
      items.reduce((sum, item) => {
        const stockItem = stock.find((stockRow) => stockRow._id === item.itemId);
        return sum + (stockItem ? item.qty * stockItem.sellingPrice : 0);
      }, 0),
    [items, stock]
  );

  const getRowTotal = (item) => {
    const stockItem = getStockItem(item.itemId);
    return stockItem ? item.qty * stockItem.sellingPrice : 0;
  };

  const qtyLabel = (stockItem) => {
    if (!stockItem) return "Qty";
    return stockItem.category === "SET" && stockItem.sellingUnit === "SET" ? "Qty (Sets)" : "Qty (Pieces)";
  };

  const handleSave = async () => {
    if (!selectedStudent) {
      alert("Please select a student");
      return;
    }
    if (items.some((item) => !item.itemId || item.qty < 1)) {
      alert("Please fill all item rows properly");
      return;
    }
    if (!purchaseDate) {
      alert("Please select purchase date");
      return;
    }

    const payload = {
      studentId: selectedStudent,
      classId: selectedClass,
      items: items.map((item) => ({ itemId: item.itemId, qty: item.qty })),
      paymentStatus,
      date: purchaseDate,
    };

    try {
      if (editId) {
        await dispatch(updatePurchaseThunk({ id: editId, ...payload })).unwrap();
      } else {
        await dispatch(addPurchaseThunk(payload)).unwrap();
      }
      await dispatch(fetchStock());
      setOpenModal(false);
      resetForm();
    } catch (error) {
      alert(error || "Failed to save purchase");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this purchase?")) return;
    try {
      await dispatch(deletePurchaseThunk(id)).unwrap();
      await dispatch(fetchStock());
    } catch (error) {
      alert(error || "Failed to delete purchase");
    }
  };

  const handlePrint = (purchase) => {
    const printWindow = window.open("", "", "height=600,width=800");
    printWindow.document.write(`
      <html>
      <head>
        <title>Purchase Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { text-align: center; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f4f4f4; }
          .total { text-align: right; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Purchase Receipt</h1>
        <p><strong>Student:</strong> ${purchase.studentId?.studentName || "N/A"}</p>
        <p><strong>Class:</strong> ${purchase.classId?.name || "N/A"}</p>
        <p><strong>Date:</strong> ${purchase.date || "N/A"}</p>
        <p><strong>Status:</strong> ${purchase.paymentStatus}</p>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${purchase.items
              .map(
                (item) => `
                  <tr>
                    <td>${item.itemName}</td>
                    <td>${item.qty}</td>
                    <td>Rs ${item.price}</td>
                    <td>Rs ${(item.qty * item.price).toFixed(2)}</td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
        <p class="total">Grand Total: Rs ${purchase.totalAmount?.toFixed(2) || 0}</p>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getStudentBalance = (studentId) =>
    purchases
      .filter((purchase) => (purchase.studentId?._id || purchase.studentId) === studentId)
      .filter((purchase) => purchase.paymentStatus === "PENDING")
      .reduce((sum, purchase) => sum + (purchase.totalAmount || 0), 0);

  const filteredPurchases = useMemo(
    () =>
      purchases
        .filter((purchase) => (filterStatus ? purchase.paymentStatus === filterStatus : true))
        .filter((purchase) => (filterClass ? (purchase.classId?._id || purchase.classId) === filterClass : true))
        .filter((purchase) =>
          historySearch ? purchase.studentId?.studentName?.toLowerCase().includes(historySearch.toLowerCase()) : true
        ),
    [purchases, filterStatus, filterClass, historySearch]
  );

  const stats = useMemo(() => {
    const total = purchases.length;
    const totalRevenue = purchases.reduce((sum, purchase) => sum + (purchase.totalAmount || 0), 0);
    const pending = purchases
      .filter((purchase) => purchase.paymentStatus === "PENDING")
      .reduce((sum, purchase) => sum + (purchase.totalAmount || 0), 0);
    const paid = purchases
      .filter((purchase) => purchase.paymentStatus === "PAID")
      .reduce((sum, purchase) => sum + (purchase.totalAmount || 0), 0);
    return { total, totalRevenue, pending, paid };
  }, [purchases]);
  const columns = [
  {
    header: "Date",
    width: "w-24",
    accessor: (purchase) => (
      <span className="text-xs font-medium text-secondary/65 whitespace-nowrap">
        {formatDate(purchase.date)}
      </span>
    ),
  },
  {
    header: "Student",
    width: "w-48",
    accessor: (purchase) => (
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold text-secondary text-sm leading-snug">
          {purchase.studentId?.studentName || "-"}
        </span>
      </div>
    ),
  },
  {
    header: "Class",
    width: "w-28",
    accessor: (purchase) =>
      purchase.classId?.name ? (
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary whitespace-nowrap">
          {purchase.classId.name}
        </span>
      ) : (
        <span className="text-xs text-secondary/40">-</span>
      ),
  },
  {
    header: "Items",
    width: "flex-1 min-w-[180px]",
    accessor: (purchase) => (
      <div className="flex flex-wrap gap-1.5">
        {purchase.items.map((item, index) => {
          const stockItem = stock.find(
            (stockRow) =>
              stockRow._id === (typeof item.itemId === "object" ? item.itemId?._id : item.itemId)
          );
          const unit =
            stockItem?.category === "SET" && stockItem?.sellingUnit === "SET"
              ? "set(s)"
              : "pc(s)";
          return (
            <span
              key={`${purchase._id}-${index}`}
              className="rounded-full bg-light px-2.5 py-1 text-xs font-medium text-secondary whitespace-nowrap"
            >
              {item.itemName} × {item.qty} {unit}
            </span>
          );
        })}
      </div>
    ),
  },
  {
    header: "Total",
    width: "w-28 text-right",
    accessor: (purchase) => (
      <span className="font-bold text-primary text-sm whitespace-nowrap">
        Rs {(purchase.totalAmount || 0).toLocaleString("en-PK", { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    header: "Status",
    width: "w-58 text-center",
    accessor: (purchase) => <StatusBadge status={purchase.paymentStatus} />,
  },
  {
    header: "Actions",
    width: "w-36",
    accessor: (purchase) => (
      <div className="flex items-center gap-1.5">
        <Button text="Print" size="sm" variant="accent"     onClick={() => handlePrint(purchase)} />
        <Button text="Edit"  size="sm" variant="primary"    onClick={() => handleOpenEdit(purchase)} />
        <Button text="Del"   size="sm" variant="highlight"  onClick={() => handleDelete(purchase._id)} />
      </div>
    ),
  },
];
  return (
    <div className="app-shell space-y-5 p-3 sm:p-4 md:space-y-6 md:p-6">
      <HeadingNav text="Student Purchases" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total Purchases" value={stats.total} />
        <SummaryCard label="Total Revenue" value={`Rs ${stats.totalRevenue.toLocaleString()}`} tone="primary" />
        <SummaryCard label="Pending" value={`Rs ${stats.pending.toLocaleString()}`} tone="highlight" />
        <SummaryCard label="Paid" value={`Rs ${stats.paid.toLocaleString()}`} tone="accent" />
      </div>

      <div className="app-panel p-3 sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <input
              type="text"
              placeholder="Search student..."
              value={historySearch}
              onChange={(event) => setHistorySearch(event.target.value)}
              className="app-input"
            />
            <ClassSelect selectedClass={filterClass} onClassChange={setFilterClass} className="w-full" />
            <select
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
              className="app-select"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="ADDED TO FEE">Added to Fee</option>
            </select>
          </div>

          <Button
            text="+ Add Purchase"
            onClick={handleOpenAdd}
            variant="primary"
            className="w-full justify-center sm:w-auto xl:w-auto"
          />
        </div>
      </div>

      <div className="app-table-shell">
        <div className="flex flex-col gap-2 border-b border-primary/10 bg-light px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-secondary">Purchase History</h3>
            <p className="mt-1 text-xs text-secondary/50">Track student stationery purchases and payment status</p>
          </div>
          <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-sm">
            {filteredPurchases.length} entries
          </span>
        </div>
        <div className="p-2 sm:p-4">
          <Table columns={columns} data={filteredPurchases} />
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="app-modal max-h-[90vh] max-w-4xl overflow-y-auto">
            <div className="rounded-t-[28px] bg-secondary px-6 py-4 text-white">
              <h2 className="text-lg font-bold">{editId ? "Edit Purchase" : "New Purchase"}</h2>
              <p className="mt-1 text-sm text-white/65">Record student stationery purchases</p>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="app-label">Purchase Date</label>
                  <input
                    type="date"
                    value={purchaseDate}
                    onChange={(event) => setPurchaseDate(event.target.value)}
                    className="app-input"
                  />
                </div>
                <div>
                  <label className="app-label">Class</label>
                  <ClassSelect
                    selectedClass={selectedClass}
                    onClassChange={setSelectedClass}
                    placeholder="Select class"
                  />
                </div>
              </div>

              <div>
                <label className="app-label">Student</label>
                <input
                  type="text"
                  placeholder="Search student by name..."
                  value={studentSearch}
                  onChange={(event) => setStudentSearch(event.target.value)}
                  className="app-input"
                />
                <select
                  value={selectedStudent}
                  onChange={(event) => setSelectedStudent(event.target.value)}
                  className="app-select mt-2"
                >
                  <option value="">Select Student</option>
                  {filteredStudents.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.studentName}
                      {getStudentBalance(student._id) > 0
                        ? ` (Pending: Rs ${getStudentBalance(student._id).toFixed(2)})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="app-label">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                  className="app-select"
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="ADDED TO FEE">Added to Fee</option>
                </select>
              </div>

              <div>
                <label className="app-label">Items</label>
                <div className="space-y-3">
                  {items.map((item, index) => {
                    const stockItem = getStockItem(item.itemId);
                    const rowTotal = getRowTotal(item);

                    return (
                      <div key={index} className="app-panel-soft p-3">
                        <div className="grid gap-3 md:grid-cols-12 md:items-end">
                          <div className="md:col-span-5">
                            <label className="app-label mb-1 text-xs">Item</label>
                            <select
                              value={item.itemId}
                              onChange={(event) => handleItemChange(index, "itemId", event.target.value)}
                              className="app-select"
                            >
                              <option value="">Select Item</option>
                              {stock.map((stockRow) => (
                                <option key={stockRow._id} value={stockRow._id}>
                                  {stockRow.itemName} - Rs {stockRow.sellingPrice}
                                  {stockRow.category === "SET"
                                    ? ` (${stockRow.sellingUnit === "SET" ? "Whole Set" : "Per Piece"})`
                                    : ""}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="md:col-span-2">
                            <label className="app-label mb-1 text-xs">{qtyLabel(stockItem)}</label>
                            <input
                              type="number"
                              min={1}
                              value={item.qty}
                              onChange={(event) => handleItemChange(index, "qty", event.target.value)}
                              className="app-input"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="app-label mb-1 text-xs">Price</label>
                            <input
                              readOnly
                              value={stockItem ? `Rs ${stockItem.sellingPrice}` : "-"}
                              className="app-input cursor-not-allowed bg-light"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="app-label mb-1 text-xs">Total</label>
                            <div className="app-panel-soft flex min-h-11 items-center px-3 text-sm font-semibold text-secondary">
                              Rs {rowTotal.toFixed(2)}
                            </div>
                          </div>

                          <div className="md:col-span-1">
                            <Button
                              text="Remove"
                              size="sm"
                              variant="highlight"
                              className="w-full justify-center"
                              onClick={() => removeItemRow(index)}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Button
                  text="+ Add Another Item"
                  variant="ghost"
                  className="mt-3 w-full justify-center"
                  onClick={addItemRow}
                />
              </div>

              <div className="app-panel-soft flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-lg font-semibold text-secondary">Grand Total</p>
                <p className="text-2xl font-bold text-primary">Rs {totalAmount.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-primary/10 bg-light px-6 py-4 sm:flex-row sm:justify-end">
              <Button
                text="Cancel"
                variant="ghost"
                onClick={() => setOpenModal(false)}
                className="w-full justify-center sm:w-auto"
              />
              <Button
                text={editId ? "Update Purchase" : "Save Purchase"}
                variant="primary"
                onClick={handleSave}
                className="w-full justify-center sm:w-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPurchasePage;
