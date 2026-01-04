import React, { useState, useEffect } from "react";
import "../styles/shoppingListDetail.css";
import { useNavigate, useLocation } from "react-router-dom";
import PieStatusChart from "../components/charts/PieStatusChart";
import { useI18n } from "../contexts/I18nContext";
import { useUser } from "../contexts/UserContext";


const TEMPLATE_SHOPPING_LIST = {
    id: "list-1",
    name: "Red Wedding Feast",
    archived: false,
    owner: {
        id: "u1",
        name: "Arya Stark",
    },
    members: [
        { id: "u1", name: "Arya Stark", initials: "AS" },
        { id: "u2", name: "Daenerys Targaryen", initials: "DT" },
        { id: "u3", name: "Tyrion Lannister", initials: "TL" },
        { id: "u4", name: "Jon Snow", initials: "JS" },
        { id: "u5", name: "Sansa Stark", initials: "SS" },
    ],
    items: [
        {
            id: "i1",
            name: "Lemon Cakes",
            done: false,
            createdById: "u2",
            createdAt: "2025-01-01T10:00:00Z",
            completedById: null,
            completedAt: null,
        },
        {
            id: "i2",
            name: "Roasted Boar",
            done: false,
            createdById: "u3",
            createdAt: "2025-01-02T09:30:00Z",
            completedById: null,
            completedAt: null,
        },
        {
            id: "i3",
            name: "Honeyed Chicken",
            done: false,
            createdById: "u1",
            createdAt: "2025-01-03T14:15:00Z",
            completedById: null,
            completedAt: null,
        },
        {
            id: "i4",
            name: "Fresh Bread & Salt",
            done: true,
            createdById: "u4",
            createdAt: "2025-01-01T08:00:00Z",
            completedById: "u1",
            completedAt: "2025-01-04T12:00:00Z",
        },
        {
            id: "i5",
            name: "Dornish Wine",
            done: true,
            createdById: "u5",
            createdAt: "2025-01-02T11:00:00Z",
            completedById: "u3",
            completedAt: "2025-01-05T18:20:00Z",
        },
        {
            id: "i6",
            name: "Venison Stew",
            done: false,
            createdById: "u2",
            createdAt: "2025-01-03T10:45:00Z",
            completedById: null,
            completedAt: null,
        },
        {
            id: "i7",
            name: "Pigeon Pie",
            done: false,
            createdById: "u1",
            createdAt: "2025-01-04T09:10:00Z",
            completedById: null,
            completedAt: null,
        },
        {
            id: "i8",
            name: "Blackberry Tart",
            done: true,
            createdById: "u5",
            createdAt: "2025-01-01T16:00:00Z",
            completedById: "u2",
            completedAt: "2025-01-06T19:45:00Z",
        },
    ],
};


const DETAIL_STORE = {};

function ShoppingListDetailRoute() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useI18n();
    const { currentUserId, knownUsers, getUserById, getUserNameById } = useUser();

    const listNameFromState = location.state?.listName;
    const listIdFromState = location.state?.id || TEMPLATE_SHOPPING_LIST.id;
    const ownerIdFromState = location.state?.ownerId;
    const ownerNameFromState = location.state?.ownerName;
    const archivedFromState = location.state?.archived;

    const initialId = listIdFromState;
    const initialName = listNameFromState || TEMPLATE_SHOPPING_LIST.name;

    const isTemplateList = initialId === TEMPLATE_SHOPPING_LIST.id;


    const [shoppingList, setShoppingList] = useState(() => {
        const stored = DETAIL_STORE[initialId];
        if (stored) {
            return stored;
        }

        if (isTemplateList) {
            // hlavní ukázkový seznam
            return {
                ...TEMPLATE_SHOPPING_LIST,
                id: initialId,
                name: initialName,
                archived: typeof archivedFromState === "boolean" ? archivedFromState : TEMPLATE_SHOPPING_LIST.archived,
            };
        }

        // nový / jiný seznam – prázdný
        const resolvedOwnerId = ownerIdFromState || currentUserId || "u1";
        const resolvedOwner =
            getUserById(resolvedOwnerId) ||
            (ownerNameFromState ? { id: resolvedOwnerId, name: ownerNameFromState, initials: "" } : null) ||
            { id: "u1", name: "Arya Stark", initials: "AS" };

        return {
            id: initialId,
            name: initialName,
            archived: !!archivedFromState,
            owner: { id: resolvedOwner.id, name: resolvedOwner.name },
            members: [
                {
                    id: resolvedOwner.id,
                    name: resolvedOwner.name,
                    initials: resolvedOwner.initials || "",
                },
            ],
            items: [],
        };
    });

    useEffect(() => {
        DETAIL_STORE[shoppingList.id] = shoppingList;
    }, [shoppingList]);

    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editTitle, setEditTitle] = useState(initialName);

    const [newItemName, setNewItemName] = useState("");
    const [showOnlyUndone, setShowOnlyUndone] = useState(false);

    const [membersOpen, setMembersOpen] = useState(false);
    const [newMemberName, setNewMemberName] = useState("");

    const [selectedItemId, setSelectedItemId] = useState(null);

    useEffect(() => {
        setMembersOpen(false);
        setIsEditingTitle(false);
        setSelectedItemId(null);
    }, [currentUserId]);

    const currentUser =
        knownUsers.find((u) => u.id === currentUserId) || null;

    const isOwner = shoppingList.owner.id === currentUserId;
    const isMember = shoppingList.members.some(
        (m) => m.id === currentUserId
    );
    const isFormerMember = !!currentUser && !isMember && !isOwner;

    const formatDateTime = (isoString) => {
        if (!isoString) return "-";
        try {
            return new Date(isoString).toLocaleString();
        } catch {
            return isoString;
        }
    };


    const visibleItems = shoppingList.items.filter((item) =>
        showOnlyUndone ? !item.done : true
    );

    const totalCount = shoppingList.items.length;
    const doneCount = shoppingList.items.filter((item) => item.done).length;
    const activeCount = totalCount - doneCount;

    const selectedItem =
        shoppingList.items.find((item) => item.id === selectedItemId) ||
        null;

    const handleToggleItem = (itemId) => {
        if (!isMember) return;
        setShoppingList((prev) => ({
            ...prev,
            items: prev.items.map((item) => {
                if (item.id !== itemId) return item;

                if (!item.done) {
                    return {
                        ...item,
                        done: true,
                        completedById: currentUserId,
                        completedAt: new Date().toISOString(),
                    };
                } else {
                    return {
                        ...item,
                        done: false,
                        completedById: null,
                        completedAt: null,
                    };
                }
            }),
        }));
    };

    const handleAddItem = (e) => {
        e.preventDefault();
        if (!isMember) return;

        const trimmed = newItemName.trim();
        if (!trimmed) return;

        const newItem = {
            id: `i-${Date.now()}`,
            name: trimmed,
            done: false,
            createdById: currentUserId,
            createdAt: new Date().toISOString(),
            completedById: null,
            completedAt: null,
        };

        setShoppingList((prev) => ({
            ...prev,
            items: [...prev.items, newItem],
        }));
        setNewItemName("");
    };

    const handleRemoveItem = (itemId) => {
        if (!isMember) return;
        setShoppingList((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== itemId),
        }));

        if (selectedItemId === itemId) {
            setSelectedItemId(null);
        }
    };


    const startEditTitle = () => {
        if (!isOwner) return;
        setEditTitle(shoppingList.name);
        setIsEditingTitle(true);
    };

    const handleTitleSave = () => {
        if (!isOwner) return;
        const trimmed = editTitle.trim();
        if (!trimmed) {
            setIsEditingTitle(false);
            return;
        }
        setShoppingList((prev) => ({ ...prev, name: trimmed }));
        setIsEditingTitle(false);
    };

    const handleTitleCancel = () => {
        setEditTitle(shoppingList.name);
        setIsEditingTitle(false);
    };


    const handleAddMember = (e) => {
        e.preventDefault();
        if (!isOwner) return;

        const trimmed = newMemberName.trim();
        if (!trimmed) return;

        const existingUser = knownUsers.find((u) => u.name === trimmed);

        if (!existingUser) {
            alert(t("error_user_not_found"));
            return;
        }

        const alreadyMember = shoppingList.members.some(
            (m) => m.id === existingUser.id
        );
        if (alreadyMember) {
            alert(t("error_user_already_member"));
            setNewMemberName("");
            return;
        }

        setShoppingList((prev) => ({
            ...prev,
            members: [...prev.members, existingUser],
        }));
        setNewMemberName("");
    };

    const handleRemoveMember = (memberId) => {
        if (!isOwner) return;

        if (memberId === shoppingList.owner.id) {
            alert(t("error_owner_cannot_remove"));
            return;
        }

        setShoppingList((prev) => ({
            ...prev,
            members: prev.members.filter((m) => m.id !== memberId),
        }));
    };

    const handleLeaveList = () => {
        if (!isMember) return;

        if (isOwner) {
            alert(t("error_owner_cannot_leave"));
            return;
        }

        setShoppingList((prev) => ({
            ...prev,
            members: prev.members.filter((m) => m.id !== currentUserId),
        }));
    };

    const handleSelectItemDetails = (itemId) => {
        setSelectedItemId((prev) => (prev === itemId ? null : itemId));
    };

    const handleToggleArchive = () => {
        if (!isOwner) return;
        setShoppingList((prev) => ({ ...prev, archived: !prev.archived }));
    };

    const handleBack = () => {
        const updatedList = {
            id: shoppingList.id,
            name: shoppingList.name,
            itemCount: shoppingList.items.length,
            memberCount: shoppingList.members.length,
            archived: !!shoppingList.archived,
        };

        navigate("/", { state: { updatedList } });
    };

    return (
        <div className="page">
            <div className="card">
                <div className="card-top-row">
                    <div>
                        <button
                            type="button"
                            className="btn small"
                            onClick={handleBack}
                            style={{ marginBottom: 6 }}
                        >
                            {t("back_to_lists")}
                        </button>
                        <div className="breadcrumb">
                            {t("detail_breadcrumb")}
                        </div>
                    </div>

                    <div />
                </div>

                {/* Název seznamu */}
                <div className="title-row">
                    {isEditingTitle && isOwner ? (
                        <>
                            <input
                                className="title-input"
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                            />
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={handleTitleSave}
                                title="Save"
                            >
                                ✔
                            </button>
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={handleTitleCancel}
                                title="Cancel"
                            >
                                ✖
                            </button>
                        </>
                    ) : (
                        <>
                            <h1 className="list-title">{shoppingList.name}</h1>
                            {shoppingList.archived && (
                                <span className="pill" style={{ marginLeft: 10 }}>{t("list_archived")}</span>
                            )}
                            {isOwner && (
                                <>
                                    <button
                                        type="button"
                                        className="icon-btn"
                                        onClick={startEditTitle}
                                        title="Edit name"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        type="button"
                                        className="icon-btn"
                                        onClick={handleToggleArchive}
                                        title={
                                            shoppingList.archived
                                                ? t("unarchive_list")
                                                : t("archive_list")
                                        }
                                    >
                                        {shoppingList.archived ? "📤" : "🗄️"}
                                    </button>
                                </>
                            )}
                        </>
                    )}
                </div>

                {/* Owner +  členové */}
                <div className="owner-row">
                    <div>
                        <div className="owner-label">
                            {t("owner_label")}: <strong>{shoppingList.owner.name}</strong>
                        </div>
                        <div className="members-row">
                            {shoppingList.members.slice(0, 4).map((m) => (
                                <div
                                    key={m.id}
                                    className={
                                        "member-pill" + (m.id === currentUserId ? " you" : "")
                                    }
                                >
                                    {m.initials}
                                </div>
                            ))}

                            <button
                                type="button"
                                className="more-members-btn"
                                onClick={() => setMembersOpen((o) => !o)}
                            >
                                {t("members_label")} ({shoppingList.members.length}){" "}
                                {membersOpen ? "▴" : "▾"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Dropdown se členy */}
                {membersOpen && (
                    <div className="members-dropdown-body">
                        <ul className="members-dropdown-list">
                            {shoppingList.members.map((m) => {
                                const isThisUser = m.id === currentUserId;
                                const isThisOwner = m.id === shoppingList.owner.id;

                                return (
                                    <li key={m.id} className="members-dropdown-item">
                    <span>
                      {m.name}
                        {isThisOwner && ` (${t("owner_suffix")})`}
                        {isThisUser && ` (${t("you")})`}
                    </span>
                                        <div className="member-actions">
                                            {isMember &&
                                                !isOwner &&
                                                isThisUser &&
                                                !isThisOwner && (
                                                    <button
                                                        type="button"
                                                        className="btn small"
                                                        onClick={handleLeaveList}
                                                    >
                                                        {t("leave")}
                                                    </button>
                                                )}

                                            {isOwner && !isThisOwner && (
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    onClick={() => handleRemoveMember(m.id)}
                                                    title={t("remove_member_title")}
                                                >
                                                    🗑️
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        {isOwner && (
                            <form className="add-member-row" onSubmit={handleAddMember}>
                                <input
                                    type="text"
                                    placeholder={t("members_manage_placeholder")}
                                    value={newMemberName}
                                    onChange={(e) => setNewMemberName(e.target.value)}
                                />
                                <button type="submit" className="btn small">
                                    {t("add_member")}
                                </button>
                            </form>
                        )}
                    </div>
                )}

                {/* Info o přihlášeném */}
                <p className="current-user">
                    {t("current_user")}: {" "}
                    <strong>{currentUser ? currentUser.name : t("unknown")}</strong>
                    {isOwner && ` (${t("owner_suffix")})`}
                    {!isOwner && isMember && ` (${t("member_suffix")})`}
                    {isFormerMember && ` (${t("former_suffix")})`}
                </p>

                {/* Leave list */}
                {isMember && !isOwner && (
                    <button
                        type="button"
                        className="btn small leave-btn"
                        onClick={handleLeaveList}
                    >
                        {t("leave_list")}
                    </button>
                )}

                {/* Přidání položky */}
                <form className="add-row" onSubmit={handleAddItem}>
                    <input
                        className="add-input"
                        type="text"
                        placeholder={
                            isMember
                                ? t("add_item_placeholder")
                                : t("add_item_ro")
                        }
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        disabled={!isMember}
                    />
                    <button
                        type="submit"
                        className="btn add-btn"
                        disabled={!isMember}
                    >
                        {t("add_item_btn")}
                    </button>
                </form>

                {/* Filtr */}
                <label className="toggle-row">
                    <input
                        type="checkbox"
                        checked={showOnlyUndone}
                        onChange={(e) => setShowOnlyUndone(e.target.checked)}
                    />
                    <span>{t("show_only_undone")}</span>
                </label>

                {/* Souhrn počtů položek */}
                <div className="items-summary">
                    {t("total")}: <strong>{totalCount}</strong> • {t("active")}: {" "}
                    <strong>{activeCount}</strong> • {t("done")}: {" "}
                    <strong>{doneCount}</strong>
                </div>

                <PieStatusChart
                    done={doneCount}
                    undone={activeCount}
                    labels={{
                        title: t("stats_detail_title"),
                        done: t("stats_done"),
                        undone: t("stats_undone"),
                    }}
                />

                {/* Položky */}
                <div className="items-grid">
                    {visibleItems.map((item) => (
                        <div
                            key={item.id}
                            className={"item-pill" + (item.done ? " done" : "")}
                        >
                            <button
                                type="button"
                                className="item-main"
                                onClick={
                                    isMember ? () => handleToggleItem(item.id) : undefined
                                }
                            >
                                {item.name}
                            </button>

                            <button
                                type="button"
                                className="icon-btn item-info-btn"
                                onClick={() => handleSelectItemDetails(item.id)}
                                title="Show details"
                            >
                                ℹ️
                            </button>

                            {isMember && (
                                <button
                                    type="button"
                                    className="icon-btn"
                                    onClick={() => handleRemoveItem(item.id)}
                                    title="Remove item"
                                >
                                    🗑️
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* Panel s detailem položky */}
                {selectedItem && (
                    <div className="item-details-panel">
                        <div className="item-details-row">
                            <span className="item-details-label">{t("item_label")}:</span>{" "}
                            {selectedItem.name}
                        </div>
                        <div className="item-details-row">
                            <span className="item-details-label">{t("created_label")}:</span>{" "}
                            {formatDateTime(selectedItem.createdAt)} •{" "}
                            {selectedItem.createdById
                                ? getUserNameById(selectedItem.createdById)
                                : t("unknown")}
                        </div>
                        <div className="item-details-row">
                            <span className="item-details-label">{t("status_label")}:</span>{" "}
                            {selectedItem.done ? (
                                <>
                                    {t("completed_on", {
                                        date: formatDateTime(selectedItem.completedAt),
                                        user: selectedItem.completedById
                                            ? getUserNameById(selectedItem.completedById)
                                            : t("unknown"),
                                    })}
                                </>
                            ) : (
                                t("still_active")
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ShoppingListDetailRoute;
