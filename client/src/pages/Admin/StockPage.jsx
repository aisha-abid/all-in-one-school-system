import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addStockThunk,
  fetchStock,
  updateStockThunk,
  deleteStockThunk,
} from "../../features/stockThunk";
import { fetchClasses } from "../../features/classThunks";
import ClassSelect from "../../components/ClassSelect";
import HeadingNav from "../../components/HeadingNav";
import Button from "../../components/Button";

const LOW_STOCK = 5;

const emptyForm = {
  itemName: "",
  category: "SINGLE_ITEM",
  classId: "",
  quantity: "",
  purchasePrice: "",
  piecesPerSet: "",
  sellingPrice: "",
  sellingUnit: "PIECE",
};

const StatCard = ({ label, value, sub, tone = "default" }) => {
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
      {sub && <p className="mt-1 text-xs opacity-70">{sub}</p>}
    </div>
  );
};

const Badge = ({ text, tone = "default" }) => {
  const tones = {
    default: "bg-light text-secondary",
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/20 text-secondary",
    highlight: "bg-highlight/10 text-highlight",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {text}
    </span>
  );
};

const EmptyState = ({ message }) => (
  <tr>
    <td colSpan={7} className="py-16 text-center text-secondary/50">
      <p className="text-sm font-medium">{message}</p>
    </td>
  </tr>
);

const ErrorText = ({ children }) => (
  <p className="mt-1 text-xs text-red-500">{children}</p>
);

const StockPage = () => {
  const dispatch = useDispatch();
  const stock = useSelector((state) => state.stock.stock);

  const [form, setForm] = useState(emptyForm);
  const [openModal, setOpenModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [adjustMode, setAdjustMode] = useState(false);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchStock());
    dispatch(fetchClasses());
  }, [dispatch]);

  const stats = useMemo(() => {
    const totalItems = stock.length;
    const lowStockItems = stock.filter((item) => item.quantity < LOW_STOCK).length;
    const totalInvestment = stock.reduce((sum, item) => sum + (item.totalInvestment || 0), 0);
    const totalProfit = stock.reduce((sum, item) => {
      const costPerUnit = item.purchasePrice || 0;
      const sellPerUnit = item.sellingPrice || 0;
      return sum + (sellPerUnit - costPerUnit) * item.quantity;
    }, 0);

    return { totalItems, lowStockItems, totalInvestment, totalProfit };
  }, [stock]);

  const filteredStock = useMemo(
    () =>
      stock
        .filter((item) => item.itemName.toLowerCase().includes(search.toLowerCase()))
        .filter((item) => (filterCategory ? item.category === filterCategory : true))
        .filter((item) => (filterClass ? (item.classId?._id || item.classId) === filterClass : true))
        .filter((item) => (showLowOnly ? item.quantity < LOW_STOCK : true)),
    [stock, search, filterCategory, filterClass, showLowOnly]
  );

  const setField = (key, value) => {
    setForm((current) => {
      const nextForm = { ...current, [key]: value };
      if ((key === "category" && value !== "SET") || (key === "sellingUnit" && value === "SET")) {
        nextForm.piecesPerSet = "";
      }
      return nextForm;
    });

    setErrors((current) => {
      if (!current[key] && !(key === "category" || key === "sellingUnit")) return current;

      const nextErrors = { ...current, [key]: "" };
      if (key === "category" || key === "sellingUnit") {
        nextErrors.piecesPerSet = "";
      }
      return nextErrors;
    });
  };

  const validateForm = () => {
    const nextErrors = {};
    const isSetItem = form.category === "SET";
    const isSoldBySet = isSetItem && form.sellingUnit === "SET";

    if (!form.itemName?.trim()) nextErrors.itemName = "Item name is required";
    if (form.quantity === "") nextErrors.quantity = "Quantity is required";
    if (form.purchasePrice === "") nextErrors.purchasePrice = "Purchase price is required";
    if (form.sellingPrice === "") nextErrors.sellingPrice = "Selling price is required";

    if (Number(form.quantity) < 0) nextErrors.quantity = "Quantity cannot be negative";
    if (Number(form.purchasePrice) < 0) nextErrors.purchasePrice = "Price cannot be negative";
    if (Number(form.sellingPrice) < 0) nextErrors.sellingPrice = "Price cannot be negative";

    if (isSetItem && !isSoldBySet && !form.piecesPerSet) {
      nextErrors.piecesPerSet = "Pieces per set is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetModal = () => {
    setForm(emptyForm);
    setEditId(null);
    setAdjustMode(false);
    setErrors({});
  };

  const handleOpenAdd = () => {
    resetModal();
    setOpenModal(true);
  };

  const handleOpenEdit = (item) => {
    setForm({
      itemName: item.itemName,
      category: item.category,
      classId: item.classId?._id || "",
      quantity: "0",
      purchasePrice: String(item.purchasePrice),
      piecesPerSet: String(item.piecesPerSet || 1),
      sellingPrice: String(item.sellingPrice || ""),
      sellingUnit: item.sellingUnit || "PIECE",
    });
    setEditId(item._id);
    setAdjustMode(true);
    setErrors({});
    setOpenModal(true);
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      ...form,
      itemName: form.itemName.trim(),
      quantity: Number(form.quantity),
      purchasePrice: Number(form.purchasePrice),
      piecesPerSet: form.category === "SET" ? Number(form.piecesPerSet || 1) : 1,
      sellingPrice: Number(form.sellingPrice),
    };

    try {
      if (editId) {
        await dispatch(updateStockThunk({ id: editId, ...payload })).unwrap();
      } else {
        await dispatch(addStockThunk(payload)).unwrap();
      }
      setOpenModal(false);
      resetModal();
    } catch (error) {
      setErrors({ submit: error || "Failed to save stock" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this stock item?")) return;
    try {
      await dispatch(deleteStockThunk(id)).unwrap();
    } catch (error) {
      alert(error || "Failed to delete stock item");
    }
  };

  const isSet = form.category === "SET";
  const soldBySet = isSet && form.sellingUnit === "SET";
  const inputCls = "app-input";

  return (
    <div className="app-shell space-y-6 p-4 md:p-6">
      <HeadingNav text="Stock Management" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Items" value={stats.totalItems} sub="items in stock" />
        <StatCard
          label="Low Stock"
          value={stats.lowStockItems}
          sub={`below ${LOW_STOCK} quantity`}
          tone={stats.lowStockItems > 0 ? "highlight" : "primary"}
        />
        <StatCard
          label="Total Investment"
          value={`Rs ${stats.totalInvestment.toLocaleString()}`}
          sub="school spent"
          tone="accent"
        />
        <StatCard
          label="Potential Profit"
          value={`Rs ${stats.totalProfit.toLocaleString()}`}
          sub="if all stock sells"
          tone={stats.totalProfit >= 0 ? "primary" : "highlight"}
        />
      </div>

      <div className="app-panel p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <input
              type="text"
              placeholder="Search items..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="app-input"
            />

            <select
              value={filterCategory}
              onChange={(event) => setFilterCategory(event.target.value)}
              className="app-select"
            >
              <option value="">All Types</option>
              <option value="SINGLE_ITEM">Single Item</option>
              <option value="SET">Set</option>
            </select>

            <ClassSelect selectedClass={filterClass} onClassChange={setFilterClass} className="w-full" />

            <label className="app-panel-soft flex min-h-11 items-center gap-2 px-3 py-2">
              <input
                type="checkbox"
                checked={showLowOnly}
                onChange={(event) => setShowLowOnly(event.target.checked)}
                className="h-4 w-4 rounded text-primary focus:ring-2 focus:ring-primary/20"
              />
              <span className="text-sm font-medium text-secondary">Low Stock Only</span>
            </label>
          </div>

          <Button
            text="+ Add Stock"
            onClick={handleOpenAdd}
            variant="primary"
            className="w-full justify-center xl:w-auto"
          />
        </div>
      </div>

      <div className="app-table-shell">
        <div className="app-table-scroll">
          <table className="app-table">
            <thead>
              <tr>
                {["Item", "Type", "Class", "Qty", "Buy Price", "Sell Price", "Actions"].map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredStock.length === 0 && (
                <EmptyState
                  message={search || filterCategory || filterClass ? "No items match your filters" : "No stock items found"}
                />
              )}

              {filteredStock.map((row) => {
                const isLow = row.quantity < LOW_STOCK;
                const unit = row.category === "SET" && row.sellingUnit === "SET" ? "set" : "piece";

                return (
                  <tr key={row._id} className={isLow ? "bg-highlight/5" : ""}>
                    <td>
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-secondary">{row.itemName}</span>
                        {isLow && <Badge text={`Low stock - ${row.quantity} left`} tone="highlight" />}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <Badge text={row.category === "SET" ? "Set" : "Single"} tone={row.category === "SET" ? "accent" : "default"} />
                        {row.category === "SET" && (
                          <span className="text-xs text-secondary/55">
                            {row.sellingUnit === "SET" ? "Sold as whole set" : `${row.piecesPerSet} pcs/set`}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      {row.classId?.name ? <Badge text={row.classId.name} tone="primary" /> : <span className="text-xs text-secondary/40">-</span>}
                    </td>
                    <td>
                      <div className="flex items-end gap-1">
                        <span className={`text-lg font-bold ${isLow ? "text-highlight" : "text-secondary"}`}>{row.quantity}</span>
                        <span className="text-xs text-secondary/55">{row.category === "SET" ? "set(s)" : "item(s)"}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col">
                        <span className="font-medium">Rs {row.purchasePrice?.toLocaleString()}</span>
                        <span className="text-xs text-secondary/55">/unit</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col">
                        <span className="font-semibold text-primary">Rs {row.sellingPrice?.toLocaleString()}</span>
                        <span className="text-xs text-secondary/55">/{unit}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <Button text="Edit" size="sm" variant="primary" onClick={() => handleOpenEdit(row)} />
                        <Button text="Delete" size="sm" variant="highlight" onClick={() => handleDelete(row._id)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="app-modal max-h-[90vh] max-w-2xl overflow-y-auto">
            <div className="rounded-t-[28px] bg-secondary px-6 py-4 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">{editId ? (adjustMode ? "Adjust Stock" : "Edit Stock Item") : "Add New Stock"}</h2>
                  <p className="mt-1 text-sm text-white/65">
                    {editId ? "Modify existing stock item details" : "Add a new item to your inventory"}
                  </p>
                </div>
                <button
                  onClick={() => setOpenModal(false)}
                  className="rounded-full border border-white/15 px-3 py-2 text-sm text-white transition hover:bg-white/10"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label className="app-label">
                  Item Name <span className="text-red-500">*</span>
                </label>
                <input
                  className={`${inputCls} ${errors.itemName ? "border-red-500" : ""}`}
                  value={form.itemName}
                  onChange={(event) => setField("itemName", event.target.value)}
                  placeholder="e.g. Pencil, Math Book, Geometry Box"
                  disabled={editId && !adjustMode}
                />
                {errors.itemName && <ErrorText>{errors.itemName}</ErrorText>}
              </div>

              <div className={`grid gap-4 ${isSet ? "md:grid-cols-2" : "grid-cols-1"}`}>
                <div>
                  <label className="app-label">Item Type</label>
                  <select
                    className={inputCls}
                    value={form.category}
                    onChange={(event) => setField("category", event.target.value)}
                    disabled={editId}
                  >
                    <option value="SINGLE_ITEM">Single Item</option>
                    <option value="SET">Set</option>
                  </select>
                </div>

                {isSet && (
                  <div>
                    <label className="app-label">Sold As</label>
                    <select
                      className={inputCls}
                      value={form.sellingUnit}
                      onChange={(event) => setField("sellingUnit", event.target.value)}
                      disabled={editId}
                    >
                      <option value="PIECE">By Piece</option>
                      <option value="SET">Whole Set</option>
                    </select>
                  </div>
                )}
              </div>

              {isSet && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="app-label">Class (optional)</label>
                    <ClassSelect
                      selectedClass={form.classId}
                      onClassChange={(value) => setField("classId", value)}
                      disabled={editId}
                      placeholder="Select class"
                    />
                  </div>

                  {!soldBySet && (
                    <div>
                      <label className="app-label">Pieces per Set</label>
                      <input
                        className={`${inputCls} ${errors.piecesPerSet ? "border-red-500" : ""}`}
                        type="number"
                        value={form.piecesPerSet}
                        onChange={(event) => setField("piecesPerSet", event.target.value)}
                        placeholder="e.g. 22"
                        disabled={editId}
                      />
                      {errors.piecesPerSet && <ErrorText>{errors.piecesPerSet}</ErrorText>}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="app-label">
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={`${inputCls} ${errors.quantity ? "border-red-500" : ""}`}
                    type="number"
                    value={form.quantity}
                    onChange={(event) => setField("quantity", event.target.value)}
                    placeholder="0"
                  />
                  {adjustMode && <p className="mt-1 text-xs text-primary">Enter amount to add (+) or subtract (-)</p>}
                  {errors.quantity && <ErrorText>{errors.quantity}</ErrorText>}
                </div>

                <div>
                  <label className="app-label">
                    Buy Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={`${inputCls} ${errors.purchasePrice ? "border-red-500" : ""}`}
                    type="number"
                    value={form.purchasePrice}
                    onChange={(event) => setField("purchasePrice", event.target.value)}
                    placeholder="0"
                  />
                  <p className="mt-1 text-xs text-secondary/55">Per {isSet ? "Set" : "Item"}</p>
                  {errors.purchasePrice && <ErrorText>{errors.purchasePrice}</ErrorText>}
                </div>

                <div>
                  <label className="app-label">
                    Sell Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    className={`${inputCls} ${errors.sellingPrice ? "border-red-500" : ""}`}
                    type="number"
                    value={form.sellingPrice}
                    onChange={(event) => setField("sellingPrice", event.target.value)}
                    placeholder="0"
                  />
                  <p className="mt-1 text-xs text-secondary/55">Per {soldBySet ? "Set" : "Piece"}</p>
                  {errors.sellingPrice && <ErrorText>{errors.sellingPrice}</ErrorText>}
                </div>
              </div>

              {errors.submit && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {errors.submit}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-primary/10 bg-light px-6 py-4 sm:flex-row sm:justify-end">
              <Button
                onClick={() => setOpenModal(false)}
                text="Cancel"
                variant="ghost"
                className="w-full justify-center sm:w-auto"
              />
              <Button
                onClick={handleSave}
                text={editId ? "Update Stock" : "Add Stock"}
                variant="primary"
                className="w-full justify-center sm:w-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockPage;
