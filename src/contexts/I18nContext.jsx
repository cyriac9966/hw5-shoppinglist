import React, { createContext, useContext, useMemo, useState } from "react";

const I18nContext = createContext(null);

const STORAGE_KEY = "shoppinglist.lang"; // "cs" | "en"

const MESSAGES = {
  cs: {
    lists_breadcrumb: "Nákupní seznamy",
    lists_title: "Přehled nákupních seznamů",
    lists_new: "+ Nový nákupní seznam",
    lists_filter_active: "Pouze aktivní seznamy",
    lists_filter_all: "Všechny seznamy",
    lists_none: "Žádné nákupní seznamy k zobrazení.",
    list_owner: "Vlastník",
    list_items: "Položky",
    list_members: "Členové",
    list_archived: "Archivovaný seznam",
    modal_new_title: "Nový nákupní seznam",
    modal_name_placeholder: "Název seznamu (např. Týdenní nákup)",
    modal_desc_placeholder: "Krátký popis seznamu (např. běžný nákup, velká hostina...)",
    modal_cancel: "Zrušit",
    modal_save: "Uložit seznam",
    modal_delete_title: "Smazat nákupní seznam?",
    modal_delete_text: "Opravdu chceš nenávratně smazat seznam {name}?",
    modal_delete_no: "Ne, ponechat",
    modal_delete_yes: "Ano, smazat",
    delete_list: "Smazat seznam",
    archive_list: "Archivovat seznam",
    unarchive_list: "Obnovit z archivu",
    default_new_list_desc: "Nový nákupní seznam.",
    stats_lists_title: "Statistika – počet položek v seznamech",
    detail_breadcrumb: "Nákupní seznamy / Detail seznamu",
    back_to_lists: "← Zpět na přehled",
    user_label: "Uživatel",
    owner_label: "Vlastník",
    members_label: "Členové",
    you: "ty",
    owner_suffix: "vlastník",
    member_suffix: "člen",
    former_suffix: "už nejseš člen – jen pro čtení",
    leave_list: "Odejít ze seznamu",
    add_item_placeholder: "Přidat novou položku...",
    add_item_ro: "Nemůžeš přidávat položky (jen pro čtení)",
    add_item_btn: "+ Přidat",
    show_only_undone: "Zobrazit jen nevyřešené",
    total: "Celkem",
    active: "Aktivní",
    done: "Vyřešené",
    item_details_title: "Detail položky",
    item_label: "Položka",
    created_label: "Vytvořeno",
    status_label: "Stav",
    completed_on: "Vyřešeno {date} uživatelem {user}",
    still_active: "Stále aktivní",
    members_manage_placeholder: "Jméno existujícího uživatele...",
    add_member: "Přidat",
    remove_member_title: "Odebrat člena",
    leave: "Odejít",
    stats_detail_title: "Statistika – vyřešené vs. nevyřešené",
    stats_done: "Vyřešené",
    stats_undone: "Nevyřešené",
    theme_light: "Světlý",
    theme_dark: "Tmavý",
    language: "Jazyk",
    current_user: "Jsi",
    unknown: "Neznámý",
    error_user_not_found: "Uživatel s tímto jménem neexistuje – nelze přidat.",
    error_user_already_member: "Tento uživatel už je členem seznamu.",
    error_owner_cannot_remove: "Vlastníka seznamu nelze odebrat.",
    error_owner_cannot_leave: "Vlastník nemůže opustit svůj vlastní seznam.",
  },
  en: {
    lists_breadcrumb: "Shopping lists",
    lists_title: "Shopping lists overview",
    lists_new: "+ New shopping list",
    lists_filter_active: "Only active lists",
    lists_filter_all: "All lists",
    lists_none: "No shopping lists to display.",
    list_owner: "Owner",
    list_items: "Items",
    list_members: "Members",
    list_archived: "Archived list",
    modal_new_title: "New shopping list",
    modal_name_placeholder: "List name (e.g. Weekly groceries)",
    modal_desc_placeholder: "Short description (e.g. weekly basics, big dinner...)",
    modal_cancel: "Cancel",
    modal_save: "Save list",
    modal_delete_title: "Delete shopping list?",
    modal_delete_text: "Do you really want to permanently delete {name}?",
    modal_delete_no: "No, keep it",
    modal_delete_yes: "Yes, delete",
    delete_list: "Delete list",
    archive_list: "Archive list",
    unarchive_list: "Unarchive list",
    default_new_list_desc: "New shopping list.",
    stats_lists_title: "Stats – items per list",
    detail_breadcrumb: "Shopping lists / List detail",
    back_to_lists: "← Back to overview",
    user_label: "User",
    owner_label: "Owner",
    members_label: "Members",
    you: "you",
    owner_suffix: "owner",
    member_suffix: "member",
    former_suffix: "not a member anymore – read only",
    leave_list: "Leave list",
    add_item_placeholder: "Add a new item...",
    add_item_ro: "You cannot add items (read only)",
    add_item_btn: "+ Add",
    show_only_undone: "Show only undone items",
    total: "Total",
    active: "Active",
    done: "Done",
    item_details_title: "Item details",
    item_label: "Item",
    created_label: "Created",
    status_label: "Status",
    completed_on: "Completed on {date} by {user}",
    still_active: "Still active",
    members_manage_placeholder: "Existing user name...",
    add_member: "Add",
    remove_member_title: "Remove member",
    leave: "Leave",
    stats_detail_title: "Stats – done vs. undone",
    stats_done: "Done",
    stats_undone: "Undone",
    theme_light: "Light",
    theme_dark: "Dark",
    language: "Language",
    current_user: "You are",
    unknown: "Unknown",
    error_user_not_found: "A user with this name does not exist – cannot be added.",
    error_user_already_member: "This user is already a member of the list.",
    error_owner_cannot_remove: "The list owner cannot be removed.",
    error_owner_cannot_leave: "The owner cannot leave their own list.",
  },
};

function formatMessage(template, vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    return vars[key] ?? `{${key}}`;
  });
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "en" ? "en" : "cs";
  });

  const value = useMemo(() => {
    const dict = MESSAGES[lang] || MESSAGES.cs;
    return {
      lang,
      setLang: (next) => {
        const normalized = next === "en" ? "en" : "cs";
        window.localStorage.setItem(STORAGE_KEY, normalized);
        setLang(normalized);
      },
      t: (key, vars) => formatMessage(dict[key] || key, vars),
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
