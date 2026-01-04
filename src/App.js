import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ShoppingListsRoute from "./routes/ShoppingListsRoute";
import ShoppingListDetailRoute from "./routes/ShoppingListDetailRoute";
import { ThemeProvider } from "./contexts/ThemeContext";
import { I18nProvider } from "./contexts/I18nContext";
import { UserProvider } from "./contexts/UserContext";
import AppShell from "./components/AppShell";
import "./styles/shoppingListDetail.css";

function App() {
    return (
        <ThemeProvider>
            <I18nProvider>
                <UserProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route element={<AppShell />}>
                                {/* Úvodní obrazovka – přehled seznamů */}
                                <Route path="/" element={<ShoppingListsRoute />} />

                                {/* Detail jednoho seznamu */}
                                <Route
                                    path="/shopping-list/:id"
                                    element={<ShoppingListDetailRoute />}
                                />
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </UserProvider>
            </I18nProvider>
        </ThemeProvider>
    );
}

export default App;
