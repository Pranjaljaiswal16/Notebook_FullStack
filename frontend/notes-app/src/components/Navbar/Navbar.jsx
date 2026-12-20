import ProfileInfo from "../Cards/ProfileInfo";
import { useNavigate } from "react-router-dom";
import Searchbar from "../SearchBar/Searchbar";

const Navbar = ({
  userInfo,
  searchQuery = "",
  onSearchChange = () => {},
  onClearSearch = () => {},
}) => {
  const navigate = useNavigate();

  const onLogOut = () => {
    localStorage.clear()
    navigate("/login");
  };

  const handleSearch = () => {
    onSearchChange(searchQuery.trim());
  };

  return (
    <>
      <div className="sticky top-0 z-30 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 border-b border-slate-200/70 bg-white/95 px-4 py-3 shadow-sm backdrop-blur sm:grid-cols-[1fr_minmax(16rem,32rem)_1fr] sm:px-6 sm:py-3">
        <h2 className="row-start-1 py-1 text-xl font-semibold tracking-tight text-slate-900 sm:col-start-1 sm:text-2xl">Notes<span className="text-primary">.</span></h2>

        <Searchbar
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          handleSearch={handleSearch}
          onClearSearch={onClearSearch}
        />

        <div className="col-start-2 row-start-1 flex justify-end sm:col-start-3"><ProfileInfo userInfo={userInfo} onLogOut={onLogOut} /></div>
      </div>
    </>
  );
};

export default Navbar;
