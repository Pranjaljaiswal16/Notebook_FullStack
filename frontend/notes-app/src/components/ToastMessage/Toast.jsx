import { MdClose } from "react-icons/md";

const Toast = ({ isShow, message, type = "success", onClose }) => {
  if (!isShow || !message) return null;

  const tone =
    type === "error"
      ? "border-red-500 text-red-700"
      : "border-green-600 text-green-700";

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={`fixed right-5 top-5 z-50 flex max-w-sm items-center gap-4 rounded border-l-4 bg-white px-4 py-3 shadow-lg ${tone}`}
    >
      <p className="text-sm">{message}</p>
      <button
        type="button"
        aria-label="Close notification"
        className="shrink-0"
        onClick={onClose}
      >
        <MdClose />
      </button>
    </div>
  );
};

export default Toast;
