import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  LogOut,
  User,
  ChevronDown,
  FileText,
  Download,
  Send,
  Eye,
} from "lucide-react";
import InvoiceForm from "../components/InvoiceForm";
import InvoiceViewer from "../components/InvoiceViewer";
import ToastContainer, { useToast } from "../components/Toast";

function Loader() {
  return (
    <div className="animate-[fadeIn_0.5s_ease-out] space-y-8">
      <div className="h-28 rounded-2xl bg-white/60 dark:bg-[#1a1b26]/60 backdrop-blur-sm border border-gray-200 dark:border-gray-700/30 animate-pulse" />
      <div className="grid grid-cols-3 gap-4 max-sm:grid-cols-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-white/60 dark:bg-[#1a1b26]/60 backdrop-blur-sm border border-gray-200 dark:border-gray-700/30 animate-pulse"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white/60 dark:bg-[#1a1b26]/60 backdrop-blur-sm border border-gray-200 dark:border-gray-700/30 animate-pulse" />
    </div>
  );
}

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);
  const [viewInvoice, setViewInvoice] = useState(null);
  const dropdownRef = useRef(null);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    fetch("/api/dashboard", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load");
        return res.json();
      })
      .then(setData)
      .catch(() => {
        logout();
        navigate("/login");
      })
      .finally(() => setLoading(false));
  }, [token, logout, navigate]);

  useEffect(() => {
    fetch("/api/invoices", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then(setInvoices)
      .catch(() => setInvoices([]))
      .finally(() => setInvoicesLoading(false));
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleResendInvoice = async (inv) => {
    try {
      const res = await fetch(`/api/invoices/${inv._id}/resend`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        addToast("Invoice email resent successfully", "success");
      } else {
        addToast("Failed to resend invoice email", "error");
      }
    } catch {
      addToast("Failed to resend invoice email", "error");
    }
  };

  const handleDownloadInvoice = (inv) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const styles = Array.from(document.styleSheets)
      .map((sheet) => {
        try {
          return Array.from(sheet.cssRules || [])
            .map((r) => r.cssText)
            .join("");
        } catch {
          return "";
        }
      })
      .join("");

    const itemsHtml = inv.items
      .map(
        (item) => `
      <tr class="border-b border-gray-100">
        <td class="py-3 px-4"><p class="text-gray-800 font-medium m-0">${item.name || "—"}</p>${item.description ? `<p class="text-gray-400 text-xs mt-0.5 m-0">${item.description}</p>` : ""}</td>
        <td class="py-3 px-4 text-right text-gray-800">${item.quantity}</td>
        <td class="py-3 px-4 text-right text-gray-800">$${item.rate.toFixed(2)}</td>
        <td class="py-3 px-4 text-right text-gray-800 font-medium">$${(item.quantity * item.rate).toFixed(2)}</td>
      </tr>
    `,
      )
      .join("");

    const discountHtml =
      inv.discount > 0
        ? `<div class="flex justify-between py-1"><span class="text-gray-500">Discount</span><span class="font-medium text-red-500">-$${Number(inv.discount).toFixed(2)}</span></div>`
        : "";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${inv.invoiceNumber}</title>
        <style>${styles}</style>
        <style>
          @page { margin: 15mm; size: A4; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin:0;padding:20px;background:#fff;font-family:system-ui,sans-serif; }
          .invoice-table { width:100%; border-collapse:collapse; }
          .invoice-table th { text-align:left; padding:12px 16px; font-weight:600; color:#4b5563; font-size:11px; text-transform:uppercase; letter-spacing:0.05em; background:#f9fafb; }
          .invoice-table td { padding:12px 16px; }
        </style>
      </head>
      <body>
        <div class="bg-white text-gray-900 font-sans max-w-2xl mx-auto">
          <div class="flex items-start justify-between pb-6 border-b-2 border-gray-100">
            <div><h1 class="text-3xl font-bold text-gray-900 m-0 tracking-tight">INVOICE</h1><p class="text-sm text-gray-500 mt-1 m-0 font-medium">${inv.invoiceNumber}</p></div>
            <div class="text-right">${inv.seller?.name ? `<p class="text-lg font-semibold text-gray-900 m-0">${inv.seller.name}</p>` : ""}${inv.seller?.address ? `<p class="text-sm text-gray-500 m-0">${inv.seller.address}</p>` : ""}${inv.seller?.email ? `<p class="text-sm text-gray-500 m-0">${inv.seller.email}</p>` : ""}</div>
          </div>
          <div class="grid grid-cols-2 gap-6 py-6">
            <div>
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Issued</p>
              <p class="text-sm text-gray-800 m-0">${inv.issueDate}</p>
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-3 mb-2">Due</p>
              <p class="text-sm text-gray-800 m-0">${inv.dueDate}</p>
            </div>
            <div class="text-right">
              <div class="mb-3">
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">From</p>
                <p class="text-sm font-medium text-gray-800 m-0">${inv.seller?.name || "—"}</p>
                ${inv.seller?.address ? `<p class="text-sm text-gray-500 m-0">${inv.seller.address}</p>` : ""}
                ${inv.seller?.email ? `<p class="text-sm text-gray-500 m-0">${inv.seller.email}</p>` : ""}
              </div>
              <div>
                <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">To</p>
                <p class="text-sm font-medium text-gray-800 m-0">${inv.buyer?.name || "—"}</p>
                ${inv.buyer?.address ? `<p class="text-sm text-gray-500 m-0">${inv.buyer.address}</p>` : ""}
                ${inv.buyer?.email ? `<p class="text-sm text-gray-500 m-0">${inv.buyer.email}</p>` : ""}
              </div>
            </div>
          </div>
          <table class="invoice-table">
            <thead><tr><th>Item</th><th class="text-right">Qty</th><th class="text-right">Rate</th><th class="text-right">Amount</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div class="flex justify-end pt-4">
            <div class="w-64 space-y-1.5 text-sm">
              <div class="flex justify-between py-1"><span class="text-gray-500">Subtotal</span><span class="font-medium text-gray-800">$${inv.subtotal.toFixed(2)}</span></div>
              <div class="flex justify-between py-1"><span class="text-gray-500">Tax (${inv.taxRate}%)</span><span class="font-medium text-gray-800">$${inv.taxAmount.toFixed(2)}</span></div>
              ${discountHtml}
              <div class="flex justify-between py-2 mt-2 border-t-2 border-gray-200"><span class="font-bold text-gray-900 text-base">Total</span><span class="font-bold text-gray-900 text-lg">$${inv.total.toFixed(2)}</span></div>
            </div>
          </div>
          ${inv.notes ? `<div class="mt-6 pt-4 border-t border-gray-100"><p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Notes</p><p class="text-sm text-gray-600 m-0">${inv.notes}</p></div>` : ""}
          <div class="mt-8 pt-4 border-t border-gray-100 text-center"><p class="text-xs text-gray-400 m-0">Thank you for your business!</p></div>
        </div>
        <script>window.onload=function(){window.print();window.close()}<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="min-h-svh flex flex-col bg-gradient-to-br from-purple-600/5 via-indigo-600/5 to-blue-500/5 dark:from-[#0f0a1a] dark:via-[#130b24] dark:to-[#0d1117]">
      <header className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-gray-200/70 dark:border-gray-700/30 bg-white/80 dark:bg-[#1a1b26]/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 flex items-center justify-center shadow-md shadow-purple-500/20">
            <LayoutDashboard className="text-white" size={18} />
          </div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 m-0">
            Dashboard
          </h1>
        </div>
        <div className="relative flex items-center gap-3" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-white/60 dark:bg-[#16171d]/60 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 backdrop-blur-sm"
          >
            <div className="size-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 flex items-center justify-center text-white text-xs font-semibold overflow-hidden flex-shrink-0">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>
            <span className="hidden sm:inline max-w-24 truncate">
              {user?.name}
            </span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-200 dark:border-gray-700/30 bg-white/90 dark:bg-[#1a1b26]/90 backdrop-blur-xl shadow-xl shadow-black/5 py-1.5 z-50">
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/profile");
                }}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors bg-transparent border-none text-left cursor-pointer"
              >
                <User size={16} />
                Profile
              </button>
              <hr className="mx-3 border-gray-100 dark:border-gray-700/50" />
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors bg-transparent border-none text-left cursor-pointer"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 p-6 sm:p-8 max-w-4xl w-full mx-auto box-border">
        {loading ? (
          <Loader />
        ) : (
          <div className="animate-[fadeIn_0.5s_ease-out] space-y-6 sm:space-y-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 dark:from-purple-700 dark:to-indigo-900 p-6 sm:p-8 text-white shadow-xl shadow-purple-500/20">
              <div className="absolute top-0 right-0 size-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 size-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              <div className="relative">
                <h2 className="text-xl sm:text-2xl font-bold mb-1">
                  Welcome back, {data?.user?.name || user?.name}
                </h2>
                <p className="text-purple-200 text-sm">
                  Signed in as{" "}
                  <strong className="text-white">
                    {data?.user?.email || user?.email}
                  </strong>
                </p>
                <button
                  onClick={() => setInvoiceOpen(true)}
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-sm font-semibold border border-white/20 hover:border-white/30 backdrop-blur-sm cursor-pointer transition-all duration-200 shadow-lg"
                >
                  <FileText size={16} />
                  Create Invoice
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-700/30 bg-white/80 dark:bg-[#1a1b26]/80 backdrop-blur-sm p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText
                    size={18}
                    className="text-purple-500 dark:text-purple-400"
                  />
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 m-0">
                    Invoices
                  </h3>
                  {invoices.length > 0 && (
                    <span className="text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                      {invoices.length}
                    </span>
                  )}
                </div>
              </div>
              {invoicesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-14 rounded-xl bg-gray-100 dark:bg-gray-800/50 animate-pulse"
                    />
                  ))}
                </div>
              ) : invoices.length === 0 ? (
                <div className="text-center py-10">
                  <FileText
                    size={36}
                    className="mx-auto text-gray-300 dark:text-gray-600 mb-3"
                  />
                  <p className="text-sm text-gray-400 dark:text-gray-500 m-0">
                    No invoices yet
                  </p>
                  <button
                    onClick={() => setInvoiceOpen(true)}
                    className="mt-3 text-sm font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 bg-transparent border-none cursor-pointer"
                  >
                    Create your first invoice
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-700/30">
                        <th className="text-left py-2.5 pr-3 font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                          Invoice
                        </th>
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                          Buyer
                        </th>
                        <th className="text-right py-2.5 px-3 font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                          Total
                        </th>
                        <th className="text-right py-2.5 pl-3 font-medium text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                          Date
                        </th>
                        <th className="w-56" />
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((inv) => (
                        <tr
                          key={inv._id}
                          className="border-b border-gray-100 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                        >
                          <td className="py-3 pr-3">
                            <span className="font-mono text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                              {inv.invoiceNumber}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-gray-800 dark:text-gray-200 font-medium">
                            {inv.buyer?.name || "—"}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-gray-900 dark:text-gray-100">
                            ${inv.total?.toFixed(2)}
                          </td>
                          <td className="py-3 pl-3 text-right text-gray-500 dark:text-gray-400 text-xs">
                            {inv.issueDate}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <button
                              onClick={() => setViewInvoice(inv)}
                              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800/30 cursor-pointer transition-all duration-200"
                            >
                              <Eye size={12} />
                              View
                            </button>
                            <button
                              onClick={() => handleResendInvoice(inv)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/30 border border-blue-200 dark:border-blue-800/30 cursor-pointer transition-all duration-200 ml-1.5"
                            >
                              <Send size={12} />
                              Resend
                            </button>
                            <button
                              onClick={() => handleDownloadInvoice(inv)}
                              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-xs font-medium hover:bg-purple-100 dark:hover:bg-purple-900/30 border border-purple-200 dark:border-purple-800/30 cursor-pointer transition-all duration-200"
                            >
                              <Download size={12} />
                              Download
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      {invoiceOpen && (
        <InvoiceForm onClose={() => setInvoiceOpen(false)} token={token} />
      )}
      {viewInvoice && (
        <InvoiceViewer
          invoice={viewInvoice}
          onClose={() => setViewInvoice(null)}
        />
      )}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
