import { FaMagnifyingGlass } from "react-icons/fa6";
import { IoMdClose } from "react-icons/io";

const Searchbar = ({ value, onChange, handleSearch, onClearSearch }) => {
  return (
    <div className="col-span-2 row-start-2 flex w-full items-center rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-blue-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 sm:col-start-2 sm:col-span-1 sm:row-start-1 sm:mx-auto sm:w-full">
      <input
        type="text"
        placeholder="Search Notes"
        className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
        value={value}
        onChange={onChange}
      />
      {value && <IoMdClose className="text-xl text-slate-500 cursor-pointer hover:text-black mr-3" onClick={onClearSearch} />}
      <FaMagnifyingGlass className="text-slate-400 cursor-pointer hover:text-black" onClick={handleSearch} />

    </div>
  );
};

export default Searchbar;
