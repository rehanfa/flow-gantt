import useBreakpoint from "../../hooks/useBreakpoint.js";
import { useTheme } from "../../hooks/contexts.js";
import Modal from "../../components/overlay/Modal.jsx";
import ModalHeader from "../../components/overlay/ModalHeader.jsx";
import AuthForm from "./AuthForm.jsx";

/** Optional dismissible auth modal (kept for in-shell re-auth affordances). */
export default function AuthModal({ initialMode = "signin", onClose }) {
  const th = useTheme();
  const { isMobile } = useBreakpoint();

  return (
    <Modal th={th} isMobile={isMobile} onClose={onClose} width={440}>
      <div data-testid="auth-modal">
        <ModalHeader th={th} title="Account" onClose={onClose} />
        <AuthForm
          initialMode={initialMode}
          showCancel
          onCancel={onClose}
          onSuccess={() => onClose?.()}
          testId="auth-modal-form"
        />
      </div>
    </Modal>
  );
}
