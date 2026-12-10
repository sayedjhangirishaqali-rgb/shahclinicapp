"use client";
"use no memo";

import { useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, showWarning, toastSuccess } from "../../components/swal";
import { useStore } from "../components/store";
import { EmptyState, Field, FormErr, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, SearchBar, inputCls, tdCls, thCls } from "../components/ui";

const blank = { id: "", name: "", detail: "" };

export default function CategoriesPage() {
  const { data, saveCategory, deleteCategory } = useStore();
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null); // null | form object
  const [err, setErr] = useState("");

  const filtered = data.categories.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.id.toLowerCase().includes(query.toLowerCase())
  );

  const medCount = (catId) => data.medicines.filter((m) => m.categoryId === catId).length;

  const openAdd = () => {
    setErr("");
    setModal({ ...blank });
  };
  const openEdit = (c) => {
    setErr("");
    setModal({ ...c });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!modal.name.trim()) return setErr("Category name is required.");
    if (data.categories.some((c) => c.name.trim().toLowerCase() === modal.name.trim().toLowerCase() && c.id !== modal.id)) {
      return setErr("A category with this name already exists.");
    }
    const name = modal?.name?.trim() || "";
    const isEdit = Boolean(modal?.id);
    saveCategory({ id: modal?.id || "", name, detail: (modal?.detail || "").trim() });
    setModal(null);
    toastSuccess(isEdit ? "Category updated" : "Category added", `"${name}" is ready to use.`);
  };

  const remove = async (c) => {
    const n = medCount(c.id);
    if (n > 0) {
      showWarning("Cannot delete this category", `"${c.name}" has ${n} medicine(s). Move or delete those medicines first, then delete this category.`);
      return;
    }
    if (await confirmDelete(`Delete "${c.name}"?`, `Category ${c.id} will be permanently removed.`)) {
      deleteCategory(c.id);
      toastSuccess("Category deleted", `"${c.name}" has been removed.`);
    }
  };

  return (
    <div>
      <PageHeader title="Categories" subtitle="Medicine categories — every category has its own ID (e.g. CAT-001) and a name. Medicines link to a category by this ID.">
        <PrimaryBtn onClick={openAdd}>
          <Icon name="plus" className="h-4 w-4" /> Add Category
        </PrimaryBtn>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by name or ID… e.g. CAT-001, Pain" />
        <span className="text-sm font-semibold text-slate-400">{filtered.length} categor{filtered.length === 1 ? "y" : "ies"}</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="tag" title="No categories found" desc="Try a different search, or add your first medicine category.">
          <PrimaryBtn onClick={openAdd}>
            <Icon name="plus" className="h-4 w-4" /> Add Category
          </PrimaryBtn>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>Category ID</th>
                <th className={thCls}>Name</th>
                <th className={thCls}>Detail</th>
                <th className={thCls}>Medicines</th>
                <th className={thCls}>Stock Qty</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => {
                if (!c) return null;
                const meds = data.medicines.filter((m) => m.categoryId === c.id);
                const qty = meds.reduce((s, m) => s + Number(m.quantity || 0), 0);
                return (
                  <tr key={c.id} className="transition hover:bg-teal-50/50">
                    <td className={tdCls}>
                      <span className="rounded-lg bg-teal-600/10 px-2.5 py-1 font-mono text-[13px] font-extrabold text-teal-800">{c.id}</span>
                    </td>
                    <td className={`${tdCls} font-bold text-slate-900`}>{c.name}</td>
                    <td className={`${tdCls} max-w-xs truncate text-slate-500`}>{c.detail || "—"}</td>
                    <td className={tdCls}>{meds.length}</td>
                    <td className={tdCls}>{qty}</td>
                    <td className={tdCls}>
                      <div className="flex justify-end gap-1">
                        <IconAction icon="edit" label={`Edit ${c.name}`} onClick={() => openEdit(c)} />
                        <IconAction icon="trash" label={`Delete ${c.name}`} danger onClick={() => remove(c)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal
          title={modal && modal.id ? `Edit Category — ${modal.id}` : "Add New Category"}
          subtitle={modal && modal.id ? "Update the name or detail of this category." : "A unique ID (CAT-xxx) will be generated automatically."}
          onClose={() => setModal(null)}
        >
          <form onSubmit={submit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category ID">
                <input value={modal && modal.id ? modal.id : "Auto-generated (CAT-xxx)"} disabled className={`${inputCls} bg-slate-50 font-mono text-slate-400`} />
              </Field>
              <Field label="Category Name *">
                <input value={modal && modal.name ? modal.name : ""} onChange={(e) => setModal((m) => ({ ...(m || {}), name: e.target.value }))} placeholder="e.g. Pain Relief" className={inputCls} autoFocus />
              </Field>
              <Field label="Detail (optional)" span>
                <textarea value={modal && modal.detail ? modal.detail : ""} onChange={(e) => setModal((m) => ({ ...(m || {}), detail: e.target.value }))} rows={3} placeholder="What kind of medicines belong here?" className={`${inputCls} resize-none`} />
              </Field>
            </div>
            <FormErr>{err}</FormErr>
            <div className="mt-6 flex justify-end gap-2">
              <GhostBtn onClick={() => setModal(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit">
                <Icon name="check" className="h-4 w-4" /> {modal && modal.id ? "Save Changes" : "Add Category"}
              </PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

