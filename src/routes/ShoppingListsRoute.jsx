import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import ListsBarChart from "../components/charts/ListsBarChart";
import { useI18n } from "../contexts/I18nContext";
import { useUser } from "../contexts/UserContext";
import "../styles/shoppingListDetail.css";

// Výchozí nákupní seznamy – po reloadu stránky se vrátí výchozí stav
const INITIAL_LISTS = [
    {
        id: "list-1",
        name: "Red Wedding Feast",
        description: "Nákupní seznam pro velkou hostinu.",
        archived: false,
        ownerId: "u1",
        ownerName: "Arya Stark",
        itemCount: 8,
        memberCount: 5,
    },
    {
        id: "list-2",
        name: "Týdenní nákup Winterfell",
        description: "Základní potraviny a zásoby na týden.",
        archived: false,
        ownerId: "u4",
        ownerName: "Jon Snow",
        itemCount: 12,
        memberCount: 4,
    },
    {
        id: "list-3",
        name: "Hostina v Králově přístavišti",
        description: "Větší nákup pro slavnostní hostinu.",
        archived: true,
        ownerId: "u3",
        ownerName: "Tyrion Lannister",
        itemCount: 10,
        memberCount: 3,
    },
];


let listsStore = INITIAL_LISTS;

function ShoppingListsRoute() {
    const location = useLocation();
    const { t } = useI18n();
    const { currentUserId, getUserNameById } = useUser();


    const [lists, setLists] = useState(() => listsStore);
    const [filter, setFilter] = useState("active"); // "active" | "all"

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newName, setNewName] = useState("");
    const [newDescription, setNewDescription] = useState("");

    const [listToDelete, setListToDelete] = useState(null);

    const filteredLists = lists.filter((list) =>
        filter === "active" ? !list.archived : true
    );

    const handleOpenAddModal = () => setIsAddModalOpen(true);

    const handleCloseAddModal = () => {
        setIsAddModalOpen(false);
        setNewName("");
        setNewDescription("");
    };

    const handleAddList = (e) => {
        e.preventDefault();
        const name = newName.trim();
        if (!name) return;

        const newList = {
            id: `list-${Date.now()}`,
            name,
            description: newDescription.trim() || t("default_new_list_desc"),
            archived: false,
            ownerId: currentUserId,
            ownerName: getUserNameById(currentUserId),
            itemCount: 0,
            memberCount: 1, // jen owner
        };

        setLists((prev) => {
            const updated = [newList, ...prev];
            listsStore = updated; // uložíme i do „globální“ proměnné
            return updated;
        });

        handleCloseAddModal();
    };

    const handleToggleArchive = (list) => {
        // archivovat/obnovit může jen vlastník seznamu
        if (list.ownerId !== currentUserId) return;

        setLists((prev) => {
            const updated = prev.map((l) =>
                l.id === list.id ? { ...l, archived: !l.archived } : l
            );
            listsStore = updated;
            return updated;
        });
    };

    const handleRequestDelete = (list) => {
        // smazat může jen vlastník seznamu
        if (list.ownerId !== currentUserId) return;
        setListToDelete(list);
    };

    const handleConfirmDelete = () => {
        if (!listToDelete) return;
        setLists((prev) => {
            const updated = prev.filter((l) => l.id !== listToDelete.id);
            listsStore = updated; // aktualizace úložiště
            return updated;
        });
        setListToDelete(null);
    };

    const handleCancelDelete = () => setListToDelete(null);

    // aktualizace počtu položek/členů
    useEffect(() => {
        const updated = location.state && location.state.updatedList;
        if (!updated) return;

        setLists((prev) => {
            const mapped = prev.map((list) =>
                list.id === updated.id
                    ? {
                        ...list,
                        name: updated.name,
                        itemCount: updated.itemCount,
                        memberCount: updated.memberCount,
                        ...(typeof updated.archived === "boolean" ? { archived: updated.archived } : {}),
                    }
                    : list
            );
            listsStore = mapped;
            return mapped;
        });
    }, [location.state]);

    return (
        <div className="page">
            <div className="card">
                {/* horní řádek – breadcrumb + tlačítko */}
                <div className="card-top-row">
                    <div>
                        <div className="breadcrumb">{t("lists_breadcrumb")}</div>
                        <h1 className="list-title">{t("lists_title")}</h1>
                    </div>
                    <button
                        type="button"
                        className="btn add-btn"
                        onClick={handleOpenAddModal}
                    >
                        {t("lists_new")}
                    </button>
                </div>

                {/* filtr */}
                <div className="items-summary" style={{ marginBottom: 12 }}>
                    <button
                        type="button"
                        className={"btn small filter-btn" + (filter === "active" ? " active" : "")}
                        style={{ marginRight: 8 }}
                        onClick={() => setFilter("active")}
                    >
                        {t("lists_filter_active")}
                    </button>
                    <button
                        type="button"
                        className={"btn small filter-btn" + (filter === "all" ? " active" : "")}
                        onClick={() => setFilter("all")}
                    >
                        {t("lists_filter_all")}
                    </button>
                </div>

                <ListsBarChart
                    title={t("stats_lists_title")}
                    data={filteredLists.map((l) => ({ key: l.id, label: l.name, value: l.itemCount }))}
                />


                <div className="lists-grid">
                    {filteredLists.map((list) => {
                        const isOwner = list.ownerId === currentUserId;
                        const isNew = list.itemCount === 0 && list.memberCount === 1;

                        return (
                            <Link
                                key={list.id}
                                to={`/shopping-list/${list.id}`}
                                state={{
                                    listName: list.name,
                                    isNew,
                                    id: list.id,
                                    ownerId: list.ownerId,
                                    ownerName: list.ownerName,
                                    archived: list.archived,
                                }}
                                className="list-tile-link"
                            >
                                <div className="list-tile">
                                    <div className="list-tile-header">
                                        <h2 className="list-tile-title">{list.name}</h2>
                                        {isOwner && (
                                            <button
                                                type="button"
                                                className="icon-btn"
                                                title={list.archived ? t("unarchive_list") : t("archive_list")}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleToggleArchive(list);
                                                }}
                                            >
                                                {list.archived ? "📤" : "🗄️"}
                                            </button>
                                        )}
                                        {isOwner && (
                                            <button
                                                type="button"
                                                className="icon-btn"
                                                title={t("delete_list")}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleRequestDelete(list);
                                                }}
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>
                                    <p className="list-tile-description">{list.description}</p>
                                    <div className="list-tile-meta">
                    <span>
                      {t("list_owner")}: <strong>{list.ownerName}</strong>
                        {isOwner && ` (${t("you")})`}
                    </span>
                                        <span>
                      {t("list_items")}: <strong>{list.itemCount}</strong>
                    </span>
                                        <span>
                      {t("list_members")}: <strong>{list.memberCount}</strong>
                    </span>
                                    </div>
                                    {list.archived && (
                                        <div className="list-tile-badge">{t("list_archived")}</div>
                                    )}
                                </div>
                            </Link>
                        );
                    })}

                    {filteredLists.length === 0 && (
                        <p style={{ fontSize: 14, color: "#6b7280" }}>
                            {t("lists_none")}
                        </p>
                    )}
                </div>
            </div>

            {/* modal – nový seznam */}
            {isAddModalOpen && (
                <div className="modal-backdrop">
                    <div className="card modal-card">
                        <h2 className="list-title">{t("modal_new_title")}</h2>
                        <form onSubmit={handleAddList}>
                            <div className="add-row">
                                <input
                                    className="add-input"
                                    type="text"
                                    placeholder={t("modal_name_placeholder")}
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="add-row">
                <textarea
                    className="add-input"
                    rows={3}
                    placeholder={t("modal_desc_placeholder")}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                />
                            </div>
                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn small"
                                    onClick={handleCloseAddModal}
                                >
                                    {t("modal_cancel")}
                                </button>
                                <button type="submit" className="btn add-btn small">
                                    {t("modal_save")}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* potvrzovací dialog smazání */}
            {listToDelete && (
                <div className="modal-backdrop">
                    <div className="card modal-card">
                        <h3 className="list-title">{t("modal_delete_title")}</h3>
                        <p className="modal-text">
                            {t("modal_delete_text", { name: listToDelete.name })}
                        </p>
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn small"
                                onClick={handleCancelDelete}
                            >
                                {t("modal_delete_no")}
                            </button>
                            <button
                                type="button"
                                className="btn small danger"
                                onClick={handleConfirmDelete}
                            >
                                {t("modal_delete_yes")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ShoppingListsRoute;
