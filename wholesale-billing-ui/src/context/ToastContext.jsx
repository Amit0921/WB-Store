import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import Icon from "../components/ui/Icon";
import { THEME } from "../utils/theme";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = "info", title = "", message = "", duration = 4000 }) => {
      const id = Date.now() + Math.random().toString(36).substring(2, 7);
      const newToast = { id, type, title, message, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = {
    success: (message, title = "Operation Completed") =>
      addToast({ type: "success", title, message }),
    error: (message, title = "Action Required") =>
      addToast({ type: "error", title, message, duration: 6000 }),
    warning: (message, title = "Warning Notice") =>
      addToast({ type: "warning", title, message, duration: 5000 }),
    info: (message, title = "Information") =>
      addToast({ type: "info", title, message }),
    dismiss: removeToast,
  };

  // Expose global bridge for non-React contexts if needed
  useEffect(() => {
    window.__showAppToast = toast;
    return () => {
      delete window.__showAppToast;
    };
  }, [toast]);

  const typeStyles = {
    success: {
      bg: "#F0FDF4",
      border: "#BBF7D0",
      text: "#15803D",
      titleColor: "#14532D",
      icon: "checkbox-circle-fill",
      iconColor: "#16A34A",
    },
    error: {
      bg: "#FEF2F2",
      border: "#FECDD3",
      text: "#B91C1C",
      titleColor: "#7F1D1D",
      icon: "error-warning-fill",
      iconColor: "#DC2626",
    },
    warning: {
      bg: "#FFFBEB",
      border: "#FDE68A",
      text: "#B45309",
      titleColor: "#78350F",
      icon: "alert-fill",
      iconColor: "#D97706",
    },
    info: {
      bg: "#EFF6FF",
      border: "#BFDBFE",
      text: "#1D4ED8",
      titleColor: "#1E3A8A",
      icon: "information-fill",
      iconColor: "#2563EB",
    },
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast Notification Container */}
      <div
        style={{
          position: "fixed",
          top: 20,
          right: 20,
          zIndex: 99999,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          maxWidth: 420,
          width: "calc(100vw - 40px)",
          pointerEvents: "none",
        }}
      >
        {toasts.map((t) => {
          const style = typeStyles[t.type] || typeStyles.info;
          return (
            <div
              key={t.id}
              style={{
                pointerEvents: "auto",
                background: style.bg,
                border: `1px solid ${style.border}`,
                borderRadius: THEME.radius.lg,
                boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.08)",
                padding: "12px 16px",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                animation: "toastSlideIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
                transition: "all 0.2s ease",
              }}
            >
              <div
                style={{
                  color: style.iconColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 1,
                  flexShrink: 0,
                }}
              >
                <Icon name={style.icon} size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {t.title && (
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: style.titleColor,
                      lineHeight: 1.3,
                      marginBottom: 2,
                    }}
                  >
                    {t.title}
                  </div>
                )}
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: style.text,
                    lineHeight: 1.45,
                    wordBreak: "break-word",
                  }}
                >
                  {t.message}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                aria-label="Dismiss notification"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: style.text,
                  opacity: 0.7,
                  padding: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 4,
                  flexShrink: 0,
                  transition: "opacity 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
              >
                <Icon name="close-line" size={16} />
              </button>
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes toastSlideIn {
          from {
            transform: translateX(110%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
