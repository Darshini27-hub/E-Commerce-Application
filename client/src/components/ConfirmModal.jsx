import Modal from "./Modal";
import Button from "./Button";

const ConfirmModal = ({ open, title = "Are you sure?", message, color = "red", confirmText = "Yes", disabled, onConfirm, onClose, children }) => {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-slate-600 mb-3">{message}</p>
      {children}
      <div className="flex justify-end gap-2 mt-4">
        <Button color="gray" onClick={onClose}>
          No
        </Button>
        <Button color={color} disabled={disabled} onClick={onConfirm}>
          {disabled ? "Please wait..." : confirmText}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
