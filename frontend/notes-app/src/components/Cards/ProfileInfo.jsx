import { getInitials } from "../../utils/helper";

const ProfileInfo = ({ userInfo, onLogOut }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 sm:h-10 sm:w-10">
        {getInitials(userInfo?.fullName)}
      </div>

      <div>
        <p className="max-w-28 truncate text-xs font-semibold text-slate-800 sm:max-w-40 sm:text-sm">{userInfo?.fullName}</p>
        <button className="text-xs font-medium text-slate-500 transition hover:text-red-600" onClick={onLogOut}>
          Log out
        </button>
      </div>
    </div>
  );
};

export default ProfileInfo;
