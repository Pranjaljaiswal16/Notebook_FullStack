import { MdAdd, MdClose } from "react-icons/md";
import { useState } from "react";

const TagInput = ({ tags, setTags }) => {
  const [inputValue, setInputValue] = useState("");

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const addNewTag = () => {
    const newTag = inputValue.trim();
    if (!newTag) return;

    setTags((currentTags) => {
      const safeTags = Array.isArray(currentTags) ? currentTags : [];
      const alreadyExists = safeTags.some(
        (tag) => tag.toLowerCase() === newTag.toLowerCase(),
      );
      return alreadyExists ? safeTags : [...safeTags, newTag];
    });
    setInputValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNewTag();
    }
  };

  const handleRemoveTags = (tagtoRemove) => {
    setTags((currentTags) =>
      (Array.isArray(currentTags) ? currentTags : []).filter(
        (tag) => tag !== tagtoRemove,
      ),
    );
  };

  return (
    <div>
      {Array.isArray(tags) && tags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mt-2 ">
          {tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="flex items-center gap-2 text-sm text-slate-900 bg-slate-200 px-3 py-1 rounded "
            >
              #{tag}
              <button
                type="button"
                aria-label={`Remove ${tag} tag`}
                onClick={() => {
                  handleRemoveTags(tag);
                }}
              >
                <MdClose />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center gap-4">
        <input
          type="text"
          value={inputValue}
          placeholder="Add Tags"
          className="text-sm bg-transparent border px-3 py-2 rounded outline-none"
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />

        <button
          type="button"
          aria-label="Add tag"
          className="w-8 h-8 flex items-center justify-center rounded border border-blue-700 hover:bg-blue-700"
          onClick={() => {
            addNewTag();
          }}
        >
          <MdAdd className="text-2xl text-blue-700 hover:text-white" />
        </button>
      </div>
    </div>
  );
};

export default TagInput;
