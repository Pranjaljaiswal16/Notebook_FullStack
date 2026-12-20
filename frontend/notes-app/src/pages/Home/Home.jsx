import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "react-modal";
import { MdAdd } from "react-icons/md";
import NoteCard from "../../components/Cards/NoteCard";
import Navbar from "../../components/Navbar/Navbar";
import AddEditNote from "./AddEditNote";
import axiosInstance from "../../utils/axiosInstance";
import Toast from "../../components/ToastMessage/Toast";

const Home = () => {
  const navigate = useNavigate();
  const [AllNotes, setAllNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);



  const [openAddEditModal, setOpenAddEditModal] = useState({
    isShown: false,
    type: "add",
    data: null,
  });

  const [ShowToastMsg, setShowToastMsg] = useState({
    isShow: false,
    message: "",
    type: "success",
  });

  const [userInfo, setUserInfo] = useState(null);
  const [error, setError] = useState("");


  

  const getUserInfo = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/get-user");
      if (response.data && response.data.user) {
        setUserInfo(response.data.user);
      }
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        navigate("/login");
      }
    }
  }, [navigate]);

  // Get all Notes:-
  const getAllNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get("/get-all-notes");

      setAllNotes(
        Array.isArray(response.data?.notes) ? response.data.notes : [],
      );
      setError("");
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      setError(
        requestError.response?.data?.message ||
          "Could not load notes. Check that the backend is running, then try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const openEditor = (type, data = null) => {
    setOpenAddEditModal({ isShown: true, type, data });
  };

  const closeEditor = () => {
    setOpenAddEditModal({ isShown: false, type: "add", data: null });
  };

  const updateNote = async (url, method, data, successMessage) => {
    try {
      await axiosInstance({ method, url, ...(data ? { data } : {}) });
      await getAllNotes();
      showToastMessage(successMessage, "success");
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      setError(
        requestError.response?.data?.message || "Could not update the note.",
      );
    }
  };

  const showToastMessage = (message, type = "success") => {
    setShowToastMsg({ isShow: true, message, type });
  };

  const handleCloseToast = () => {
    setShowToastMsg({ isShow: false, message: "", type: "success" });
  };

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();


  const visibleNotes = AllNotes.filter((note) => {
    if (!normalizedSearchQuery) return true;

    const searchableText = [
      note.title,
      note.content,
      ...(Array.isArray(note.tags) ? note.tags : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedSearchQuery);
  });

  useEffect(() => {
    if (!localStorage.getItem("accessToken")) {
      navigate("/login");
      return;
    }
    getUserInfo();
    getAllNotes();
  }, [getUserInfo, getAllNotes, navigate]);

  return (
    <>
      <Navbar
        userInfo={userInfo}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery("")}
      />

      <main className="mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6 lg:px-8">
        {error && (
          <p className="mt-6 text-center text-sm text-red-600">{error}</p>
        )}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleNotes.map((note) => (
            <NoteCard
              key={note._id}
              title={note.title}
              date={note.createdOn}
              content={note.content}
              tags={note.tags}
              isPinned={note.isPinned}
              onEdit={() => openEditor("edit", note)}
              onDelete={() =>
                updateNote(
                  `/delete-note/${note._id}`,
                  "DELETE",
                  undefined,
                  "Note deleted successfully.",
                )
              }
              onPinNote={() =>
                updateNote(
                  `/update-note-pinned-status/${note._id}`,
                  "PATCH",
                  {
                    isPinned: !note.isPinned,
                  },
                  "Note pin updated.",
                )
              }
            />
          ))}
        </div>
        {isLoading && !error && (
          <p className="mt-12 text-center text-slate-500">Loading notes...</p>
        )}
        {!isLoading && !error && visibleNotes.length === 0 && (
          <p className="mt-12 text-center text-slate-500">
            {normalizedSearchQuery
              ? "No notes match your search."
              : "No notes yet. Add your first note."}
          </p>
        )}
      </main>

      <button
        type="button"
        aria-label="Add note"
        className="fixed bottom-5 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-blue-900/20 transition hover:-translate-y-0.5 hover:bg-blue-600 sm:bottom-8 sm:right-8 sm:h-16 sm:w-16"
        onClick={() => openEditor("add")}
      >
        <MdAdd className="text-[32px] text-white" />
      </button>

      <Modal
        isOpen={openAddEditModal.isShown}
        onRequestClose={closeEditor}
        style={{
          overlay: {
            backgroundColor: "rgba(15, 23, 42, 0.48)",
            backdropFilter: "blur(4px)",
            zIndex: 40,
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          },
        }}
        contentLabel={
          openAddEditModal.type === "edit" ? "Edit note" : "Add note"
        }
        className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl outline-none sm:p-7"
      >
        <AddEditNote
          key={openAddEditModal.data?._id || "new-note"}
          type={openAddEditModal.type}
          noteData={openAddEditModal.data}
          onSaved={() => {
            getAllNotes();
            showToastMessage(
              openAddEditModal.type === "edit"
                ? "Note updated successfully."
                : "Note added successfully.",
              "success",
            );
          }}
          onClose={closeEditor}
        />
      </Modal>

      <Toast
        isShow={ShowToastMsg.isShow}
        message={ShowToastMsg.message}
        type={ShowToastMsg.type}
        onClose={handleCloseToast}
      />
    </>
  );
};

export default Home;
