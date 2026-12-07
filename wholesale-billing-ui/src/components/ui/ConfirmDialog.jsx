import { useEffect } from "react";
import { THEME } from "../../utils/theme";
import Icon from "./Icon";
import Button from "./Button";

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  subtitle = null,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  maxWidth = 460,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, loading]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      iconBg: "#FEE2E2",
      iconColor: "#DC2626",
      icon: "alert-triangle",
      confirmVariant: "danger",
    },
    warning: {
      iconBg: "#FEF3C7",
      iconColor: "#D97706",
      icon: "alert-circle",
      confirmVariant: "warning",
    },
    primary: {
      iconBg: "#EEF0FD",
      iconColor: "#4C3CCE",
      icon: "info",
      confirmVariant: "primary",
    },
  };

  const currentVariant = variantStyles[variant] || variantStyles.danger;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        background: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        animation: "confirmFadeIn 0.16s ease-out",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth,
          background: THEME.colors.surface,
          borderRadius: THEME.radius.lg,
          boxShadow: THEME.shadows.modal,
          border: `1px solid ${THEME.colors.border}`,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          animation: "confirmScaleIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div style={{ padding: "24px 24px 20px" }}>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: currentVariant.iconBg,
                color: currentVariant.iconColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icon name={currentVariant.icon} size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3
                style={{
                  margin: "0 0 6px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: THEME.colors.textPrimary,
                  letterSpacing: "-0.01em",
                }}
              >
                {title}
              </h3>
              {subtitle && (
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: THEME.colors.textMuted,
                    marginBottom: 8,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {subtitle}
                </div>
              )}
              <div
                style={{
                  fontSize: "13px",
                  color: THEME.colors.textSecondary,
                  lineHeight: 1.5,
                }}
              >
                {message}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "14px 24px",
            background: "#F8FAFC",
            borderTop: `1px solid ${THEME.colors.borderSubtle}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 10,
          }}
        >
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={currentVariant.confirmVariant}
            size="md"
            onClick={onConfirm}
            loading={loading}
            disabled={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes confirmFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes confirmScaleIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
