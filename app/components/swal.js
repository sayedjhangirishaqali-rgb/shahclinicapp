import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const brandConfirm = "#0d9488";

const base = {
  confirmButtonColor: brandConfirm,
  cancelButtonColor: "#64748b",
  background: "#ffffff",
  color: "#0f172a",
  reverseButtons: true,
};

/** Small success toast (top-right, auto-dismiss) */
export function toastSuccess(title, text) {
  return Swal.fire({
    ...base,
    icon: "success",
    title,
    text,
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });
}

/** Centered success popup */
export function showSuccess(title, text) {
  return Swal.fire({
    ...base,
    icon: "success",
    title,
    text,
    confirmButtonText: "Great!",
    customClass: { popup: "rounded-3xl" },
  });
}

/** Error popup */
export function showError(title, text) {
  return Swal.fire({
    ...base,
    icon: "error",
    title,
    text,
    confirmButtonColor: "#dc2626",
    confirmButtonText: "Okay",
    customClass: { popup: "rounded-3xl" },
  });
}

/** Warning popup (e.g. blocked action) */
export function showWarning(title, text) {
  return Swal.fire({
    ...base,
    icon: "warning",
    title,
    text,
    confirmButtonText: "Okay",
    customClass: { popup: "rounded-3xl" },
  });
}

/** Red delete confirmation — resolves true only when confirmed */
export async function confirmDelete(title, text) {
  const result = await Swal.fire({
    ...base,
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc2626",
    customClass: { popup: "rounded-3xl" },
  });
  return result.isConfirmed;
}

/** Generic confirmation — resolves true only when confirmed */
export async function confirmAction({ title, text, confirmText = "Yes, continue", icon = "question" }) {
  const result = await Swal.fire({
    ...base,
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancel",
    customClass: { popup: "rounded-3xl" },
  });
  return result.isConfirmed;
}
