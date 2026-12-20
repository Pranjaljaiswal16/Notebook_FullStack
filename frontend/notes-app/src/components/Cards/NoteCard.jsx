import { MdOutlinePushPin } from "react-icons/md";
import { MdCreate, MdDelete } from "react-icons/md";


const NoteCard = ({
  title,
  date,
  content,
  tags,
  isPinned,
  onEdit,
  onDelete,
  onPinNote,
}) => {
  const formattedDate = date && !Number.isNaN(new Date(date).getTime())
    ? new Date(date).toLocaleDateString()
    : "";

  return (
    <article className="group flex min-h-40 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/60">
      <div className="flex items-center justify-between">
        <div className="">
          <h6 className="line-clamp-1 text-sm font-semibold text-slate-800">{title}</h6>
          <span className="mt-1 block text-xs text-slate-400">{formattedDate}</span>
        </div>

        <button type="button" aria-label={isPinned ? "Unpin note" : "Pin note"} onClick={onPinNote}>
          <MdOutlinePushPin
            className={`icon-btn ${isPinned ? "text-primary" : "text-slate-300"}`}
          />
        </button>
      </div>

      <p className="mt-3 line-clamp-3 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{content}</p>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap gap-1 text-xs text-slate-500">
          {(Array.isArray(tags) ? tags : tags ? [tags] : []).map((tag) => (
            <span key={tag} className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700">#{tag}</span>
          ))}
        </div>

        <div className="flex items-center gap-2 ">
          <MdCreate
            className="icon-btn hover:text-green-600 cursor-pointer"
            onClick={onEdit}
          />
          <MdDelete
            className="icon-btn hover:text-red-600 cursor-pointer"
            onClick={onDelete}
          />
        </div>
      </div>
    </article>
  );
};

export default NoteCard;
