/* =========================================================
   RENTCHECK — SETTINGS & ACCOUNT CONTROLS
   Tabs:
   1. Landlord Profile
   2. Bank Account (NUBAN)
   3. Reminders Engine
   4. Team & Caretakers Sync (with Edit Permissions modal)
   5. Session / Sign Out
   ========================================================= */

(function () {
    "use strict";

    const rentCheck = window.RentCheckData;
    const tabButtons = document.querySelectorAll("[data-settings-tab]");
    const tabPanels = document.querySelectorAll("[data-settings-panel]");

    if (!tabButtons.length || !tabPanels.length) return;

    const PROFILE_KEY = window.RentCheckUI?.PROFILE_STORAGE_KEY || "rentcheckLandlordProfile";
    const BANK_KEY = "rentcheckBankAccounts";
    const REMINDER_KEY = "rentcheckReminderSettings";

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char]));
    }

    /* ---------------- TAB SWITCHING ---------------- */

    function activateTab(tabName) {
        const validTabs = ["profile", "bank", "reminders", "caretakers", "session"];
        const targetTab = validTabs.includes(tabName) ? tabName : "profile";

        tabButtons.forEach(btn => {
            const isActive = btn.dataset.settingsTab === targetTab;
            btn.classList.toggle("bg-white", isActive);
            btn.classList.toggle("shadow-sm", isActive);
            btn.classList.toggle("font-semibold", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });

        tabPanels.forEach(panel => {
            panel.hidden = panel.dataset.settingsPanel !== targetTab;
        });
    }

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const tab = btn.dataset.settingsTab;
            activateTab(tab);
            const url = new URL(window.location.href);
            url.searchParams.set("tab", tab);
            window.history.replaceState({}, "", url);
        });
    });

    const initialTab = new URLSearchParams(window.location.search).get("tab") || "profile";
    activateTab(initialTab);

    /* ---------------- 1. LANDLORD PROFILE ---------------- */

    const profileForm = document.getElementById("landlordProfileForm");
    const fullNameInput = document.getElementById("profileFullName");
    const titleSelect = document.getElementById("profileTitle");
    const phoneInput = document.getElementById("profilePhone");
    const portfolioInput = document.getElementById("profilePortfolio");
    const emailInput = document.getElementById("profileEmail");

    function loadProfileForm() {
        const saved = window.RentCheckUI?.getSavedProfile?.() || {
            title: "Chief",
            fullName: "Babatunde Adeyemi",
            phone: "08012324354",
            email: "babatundeproperties@gmail.com",
            portfolioTitle: "Adeyemi Estate Holdings"
        };

        if (fullNameInput) fullNameInput.value = saved.fullName || "";
        if (titleSelect) titleSelect.value = saved.title || "Chief";
        if (phoneInput) phoneInput.value = saved.phone || "";
        if (portfolioInput) portfolioInput.value = saved.portfolioTitle || "";
        if (emailInput) emailInput.value = saved.email || "";
    }

    if (profileForm) {
        loadProfileForm();
        window.addEventListener("rentcheck:data-updated", loadProfileForm);
        profileForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const updated = {
                fullName: fullNameInput?.value.trim() || "Landlord",
                title: titleSelect?.value || "Chief",
                phone: phoneInput?.value.trim() || "",
                portfolioTitle: portfolioInput?.value.trim() || "Your Portfolio",
                email: emailInput?.value.trim() || ""
            };

            if (rentCheck?.isBackendMode?.() && window.RentCheckAPI) {
                const submitBtn = profileForm.querySelector('button[type="submit"]');
                const origText = submitBtn?.textContent;
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = "Saving...";
                }
                try {
                    const res = await window.RentCheckAPI.request("/auth/users/me", {
                        method: "PATCH",
                        body: JSON.stringify({
                            fullName: updated.fullName,
                            title: updated.title,
                            phone: updated.phone || null,
                            estateTitle: updated.portfolioTitle,
                            email: updated.email,
                        }),
                    });
                    if (res.data?.user) {
                        window.RentCheckAPI.setAuthSession({ user: res.data.user });
                    }
                    window.RentCheckUI?.syncSidebarAndProfile();
                    window.RentCheckUI?.showToast("Landlord profile details saved.");
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Failed to update profile.", "error");
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = origText || "Save Details";
                    }
                }
                return;
            }

            try {
                localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
                const session = JSON.parse(localStorage.getItem("rentcheckSession") || "null");
                if (session && (!session.email || session.email.toLowerCase() === updated.email.toLowerCase())) {
                    const nextSession = { ...session, ...updated };
                    localStorage.setItem("rentcheckSession", JSON.stringify(nextSession));
                }
                const accounts = JSON.parse(localStorage.getItem("rentcheckAccounts") || "[]");
                if (Array.isArray(accounts)) {
                    const nextAccounts = accounts.map(account =>
                        account.email?.toLowerCase() === updated.email.toLowerCase()
                            ? { ...account, ...updated }
                            : account
                    );
                    localStorage.setItem("rentcheckAccounts", JSON.stringify(nextAccounts));
                }
            } catch (error) {}

            window.RentCheckUI?.syncSidebarAndProfile();
            window.RentCheckUI?.showToast("Landlord profile details saved.");
        });
    }

    /* ---------------- 2. BANK ACCOUNTS (NUBAN) ---------------- */

    const defaultBanks = [
        {
            id: "bank-gtb",
            bankName: "Guaranty Trust Bank (GTBank)",
            accountNumber: "0148293012",
            label: "Adeyemi Estate Holdings • Lagos Properties Settlement",
            isPrimary: true
        },
        {
            id: "bank-zenith",
            bankName: "Zenith Bank Plc",
            accountNumber: "1019948271",
            label: "Adeyemi Estate Holdings • Abuja Properties Settlement",
            isPrimary: false
        }
    ];

    const bankList = document.getElementById("bankAccountList");
    const addBankForm = document.getElementById("addBankForm");
    let backendBanks = [];

    function getBanks() {
        if (rentCheck?.isBackendMode?.()) {
            return backendBanks;
        }
        try {
            const raw = localStorage.getItem(BANK_KEY);
            if (!raw) return defaultBanks;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length ? parsed : defaultBanks;
        } catch (error) {
            return defaultBanks;
        }
    }

    function saveBanks(banks) {
        try {
            localStorage.setItem(BANK_KEY, JSON.stringify(banks));
        } catch (error) {}
    }

    async function loadBackendBanks() {
        if (!rentCheck?.isBackendMode?.() || !window.RentCheckAPI) return;
        try {
            const res = await window.RentCheckAPI.request("/settlement-accounts");
            backendBanks = (res.data?.settlementAccounts || []).map(acc => ({
                id: String(acc.id),
                bankName: acc.bank_name,
                accountNumber: acc.account_number,
                label: acc.account_name,
                isPrimary: Boolean(acc.is_primary),
            }));
            renderBanks();
        } catch (err) {
            console.warn("Could not load settlement accounts:", err);
        }
    }

    function renderBanks() {
        if (!bankList) return;
        const banks = getBanks();

        if (banks.length === 0) {
            bankList.innerHTML = `<p class="rounded-md bg-[#eaf2ec] px-4 py-4 text-xs text-gray-600">No NUBAN settlement accounts added yet.</p>`;
            return;
        }

        bankList.innerHTML = banks.map(bank => `
            <div class="flex flex-col justify-between gap-3 rounded-md bg-[#eaf2ec] px-4 py-3.5 sm:flex-row sm:items-center">
                <div>
                    <p class="text-sm font-semibold text-black">
                        ${escapeHTML(bank.bankName)} &bull; ${escapeHTML(bank.accountNumber)}
                    </p>
                    <p class="mt-0.5 text-xs text-gray-700">
                        ${escapeHTML(bank.label)}
                    </p>
                </div>

                ${bank.isPrimary
                    ? `<span class="inline-flex w-fit rounded bg-emerald-600/20 px-3 py-1 text-xs font-medium tracking-wider text-[#20770d]">PRIMARY</span>`
                    : `<button type="button" data-set-primary="${escapeHTML(bank.id)}" class="inline-flex w-fit rounded bg-white px-3 py-1 text-xs font-medium text-[#20770d] shadow-sm transition hover:bg-emerald-50">Active &bull; Set Primary</button>`
                }
            </div>
        `).join("");
    }

    if (bankList) {
        renderBanks();
        loadBackendBanks();
        bankList.addEventListener("click", async (event) => {
            const btn = event.target.closest("[data-set-primary]");
            if (!btn) return;
            const bankId = btn.dataset.setPrimary;

            if (rentCheck?.isBackendMode?.() && window.RentCheckAPI) {
                try {
                    await window.RentCheckAPI.request(`/settlement-accounts/${bankId}`, {
                        method: "PATCH",
                        body: JSON.stringify({ isPrimary: true }),
                    });
                    await loadBackendBanks();
                    window.RentCheckUI?.showToast("Primary NUBAN settlement account updated.");
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Could not update primary bank.", "error");
                }
                return;
            }

            const banks = getBanks().map(b => ({
                ...b,
                isPrimary: b.id === bankId
            }));
            saveBanks(banks);
            renderBanks();
            window.RentCheckUI?.showToast("Primary NUBAN settlement account updated.");
        });
    }

    if (addBankForm) {
        addBankForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const bankName = document.getElementById("newBankName")?.value.trim() || "";
            const accountNumber = document.getElementById("newBankNumber")?.value.trim() || "";
            const label = document.getElementById("newBankLabel")?.value.trim() || "";

            if (!bankName || !/^\d{10}$/.test(accountNumber)) {
                window.RentCheckUI?.showToast("Enter a bank name and 10-digit NUBAN number.", "error");
                return;
            }

            if (rentCheck?.isBackendMode?.() && window.RentCheckAPI) {
                try {
                    const user = window.RentCheckAPI.getStoredUser();
                    await window.RentCheckAPI.request("/settlement-accounts", {
                        method: "POST",
                        body: JSON.stringify({
                            bankName,
                            accountNumber,
                            accountName: label || user?.estateTitle || user?.fullName || "RentCheck Settlement",
                            isPrimary: backendBanks.length === 0,
                        }),
                    });
                    addBankForm.reset();
                    await loadBackendBanks();
                    window.RentCheckUI?.showToast("NUBAN settlement account added.");
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Could not add settlement account.", "error");
                }
                return;
            }

            const banks = getBanks();
            banks.push({
                id: `bank-${Date.now()}`,
                bankName,
                accountNumber,
                label: label || "Adeyemi Estate Holdings • Settlement Account",
                isPrimary: false
            });
            saveBanks(banks);
            addBankForm.reset();
            renderBanks();
            window.RentCheckUI?.showToast("NUBAN settlement account added.");
        });
    }

    /* ---------------- 3. REMINDERS ENGINE ---------------- */

    const remindersForm = document.getElementById("remindersEngineForm");
    const rem14Days = document.getElementById("reminder14Days");
    const remCashNotify = document.getElementById("reminderCashNotify");

    async function loadBackendReminders() {
        if (!rentCheck?.isBackendMode?.() || !window.RentCheckAPI || !remindersForm) return;
        try {
            const res = await window.RentCheckAPI.request("/reminders/settings");
            const data = res.data || {};
            if (rem14Days) {
                rem14Days.checked = Boolean(data.channels?.whatsapp || (Array.isArray(data.reminderDays) && data.reminderDays.includes(14)));
            }
            if (remCashNotify) {
                remCashNotify.checked = Boolean(data.overdueEnabled);
            }
        } catch (err) {
            console.warn("Could not load reminder settings:", err);
        }
    }

    if (remindersForm) {
        if (rentCheck?.isBackendMode?.()) {
            loadBackendReminders();
        } else {
            try {
                const saved = JSON.parse(localStorage.getItem(REMINDER_KEY) || "{}");
                if (typeof saved.whatsapp14Days === "boolean" && rem14Days) {
                    rem14Days.checked = saved.whatsapp14Days;
                }
                if (typeof saved.cashPaymentNotify === "boolean" && remCashNotify) {
                    remCashNotify.checked = saved.cashPaymentNotify;
                }
            } catch (error) {}
        }

        remindersForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (rentCheck?.isBackendMode?.() && window.RentCheckAPI) {
                try {
                    const use14 = Boolean(rem14Days?.checked);
                    await window.RentCheckAPI.request("/reminders/settings", {
                        method: "PATCH",
                        body: JSON.stringify({
                            reminderDays: use14 ? [30, 20, 15, 14, 7, 3] : [30, 20, 15, 7, 3],
                            overdueEnabled: Boolean(remCashNotify?.checked),
                            channels: {
                                in_app: true,
                                email: true,
                                whatsapp: use14,
                            },
                        }),
                    });
                    window.RentCheckUI?.showToast("Reminder triggers saved to backend.");
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Could not update reminder triggers.", "error");
                }
                return;
            }

            const config = {
                whatsapp14Days: Boolean(rem14Days?.checked),
                cashPaymentNotify: Boolean(remCashNotify?.checked)
            };
            try {
                localStorage.setItem(REMINDER_KEY, JSON.stringify(config));
            } catch (error) {}

            window.RentCheckUI?.showToast("Reminder triggers updated.");
        });
    }

    /* ---------------- 4. TEAM & CARETAKERS ACCESS ---------------- */

    const caretakersBody = document.getElementById("settingsCaretakersBody");
    const editModal = document.getElementById("editCaretakerPop");
    const editForm = document.getElementById("editCaretakerForm");
    const editCaretakerId = document.getElementById("editCaretakerId");
    const editCaretakerSummary = document.getElementById("editCaretakerSummary");
    const editCaretakerStatus = document.getElementById("editCaretakerStatus");
    const editPropertiesWrap = document.getElementById("editCaretakerProperties");
    const editPermMaintenance = document.getElementById("editPermMaintenance");
    const editPermCash = document.getElementById("editPermCash");

    function getPropertyNames(propertyIds) {
        if (!rentCheck) return [];
        const properties = rentCheck.getProperties();
        return (propertyIds || []).map(id => {
            const match = properties.find(p => p.id === id);
            return match ? match.name : id;
        });
    }

    function renderSettingsCaretakers() {
        if (!caretakersBody || !rentCheck) return;
        const caretakers = rentCheck.getCaretakers();

        if (caretakers.length === 0) {
            caretakersBody.innerHTML = `
                <tr>
                    <td colspan="6" class="px-4 py-8 text-center text-sm text-gray-500">
                        No caretakers assigned yet. Click <strong>Assign Caretaker To Site</strong> to invite one.
                    </td>
                </tr>
            `;
            return;
        }

        caretakersBody.innerHTML = caretakers.map(caretaker => {
            const propNames = getPropertyNames(caretaker.propertyIds);
            const isActive = caretaker.status === "Active";
            const statusClasses = isActive
                ? "bg-emerald-600/20 text-[#20770d]"
                : "bg-amber-400/30 text-[#a15c0d]";

            return `
                <tr class="border-b border-gray-100 bg-[#eaf2ec] text-xs">
                    <td class="px-4 py-4">
                        <p class="font-semibold text-gray-900">${escapeHTML(caretaker.name)}</p>
                        <p class="text-gray-600">(${escapeHTML(caretaker.email)})</p>
                    </td>
                    <td class="px-4 py-4 font-medium text-[#495e4f]">
                        ${escapeHTML(propNames.join(", ") || "Unassigned")}
                    </td>
                    <td class="px-4 py-4 font-bold text-[#0c120e]">
                        ${escapeHTML(caretaker.role || "Caretaker")}
                    </td>
                    <td class="px-4 py-4">
                        <span class="inline-flex rounded px-2.5 py-1 text-xs font-medium ${statusClasses}">
                            ${escapeHTML(caretaker.status || "Pending")}
                        </span>
                    </td>
                    <td class="px-4 py-4">
                        ${caretaker.isPendingInvitation
                            ? `<span class="text-xs text-gray-500">Awaiting acceptance</span>`
                            : `<button
                                type="button"
                                data-edit-caretaker="${escapeHTML(caretaker.id)}"
                                class="inline-flex items-center gap-1 font-semibold text-[#495e4f] underline underline-offset-2 hover:text-[#173f35]">
                                EDIT PERMISSIONS
                                <i class="ph ph-arrow-right"></i>
                            </button>`}
                    </td>
                    <td class="px-4 py-4">
                        <button
                            type="button"
                            data-view-link="${escapeHTML(caretaker.id)}"
                            class="inline-flex items-center gap-1.5 font-medium text-gray-900 hover:text-[#173f35]">
                            <i class="ph ph-link"></i>
                            View Link
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    }

    function openEditCaretakerModal(caretakerId) {
        if (!rentCheck || !editModal) return;
        const caretaker = rentCheck.getCaretakerById(caretakerId);
        if (!caretaker) return;

        editCaretakerId.value = caretaker.id;
        editCaretakerSummary.innerHTML = `
            <p class="font-semibold text-gray-900">${escapeHTML(caretaker.name)}</p>
            <p class="text-xs text-gray-600">(${escapeHTML(caretaker.email)})${caretaker.phone ? " • " + escapeHTML(caretaker.phone) : ""}</p>
        `;

        if (editCaretakerStatus) {
            editCaretakerStatus.value = caretaker.status || "Pending";
        }

        if (editPropertiesWrap) {
            const properties = rentCheck.getProperties();
            const assigned = new Set(caretaker.propertyIds || []);
            editPropertiesWrap.innerHTML = properties.map(prop => `
                <label class="flex items-center gap-2 text-xs text-gray-800 cursor-pointer">
                    <input
                        type="checkbox"
                        name="assignedProperties"
                        value="${escapeHTML(prop.id)}"
                        ${assigned.has(prop.id) ? "checked" : ""}
                        class="h-4 w-4 accent-[#173f35]">
                    <span>${escapeHTML(prop.name)}</span>
                </label>
            `).join("");
        }

        if (editPermMaintenance) {
            editPermMaintenance.checked = Boolean(caretaker.permissions?.maintenance);
        }
        if (editPermCash) {
            editPermCash.checked = Boolean(caretaker.permissions?.cashPayments);
        }

        if (typeof editModal.showPopover === "function") {
            editModal.showPopover();
        }
    }

    if (caretakersBody) {
        renderSettingsCaretakers();

        caretakersBody.addEventListener("click", (event) => {
            const editBtn = event.target.closest("[data-edit-caretaker]");
            if (editBtn) {
                openEditCaretakerModal(editBtn.dataset.editCaretaker);
                return;
            }

            const linkBtn = event.target.closest("[data-view-link]");
            if (linkBtn && rentCheck) {
                const caretaker = rentCheck.getCaretakerById(linkBtn.dataset.viewLink);
                const inviteUrl = caretaker?.inviteUrl || `${window.location.origin}/signup.html?invite=${encodeURIComponent(caretaker?.token || caretaker?.id || "")}`;
                if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(inviteUrl).catch(() => {});
                }
                window.RentCheckUI?.showToast(`Invite link copied for ${caretaker?.name || "caretaker"}.`, "info");
            }
        });
    }

    if (editForm && rentCheck) {
        editForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const id = editCaretakerId?.value;
            const caretakers = rentCheck.getCaretakers();
            const target = caretakers.find(c => c.id === id);
            if (!target) return;

            const checkedProps = Array.from(
                editPropertiesWrap.querySelectorAll('input[name="assignedProperties"]:checked')
            ).map(input => input.value);

            if (rentCheck.isBackendMode?.() && window.RentCheckAPI && target.caretakerId) {
                try {
                    const statusMap = {
                        Active: "active",
                        Pending: "pending",
                        Suspended: "revoked",
                    };
                    await window.RentCheckAPI.request(`/caretakers/${target.caretakerId}/access`, {
                        method: "PATCH",
                        body: JSON.stringify({
                            status: statusMap[editCaretakerStatus?.value] || "active",
                            assignedPropertyIds: checkedProps.map(Number),
                            canManageMaintenance: Boolean(editPermMaintenance?.checked),
                            canRecordCashPayments: Boolean(editPermCash?.checked),
                        }),
                    });
                    await rentCheck.syncFromBackend({ force: true });
                    renderSettingsCaretakers();
                    if (editModal?.hidePopover) editModal.hidePopover();
                    window.RentCheckUI?.showToast(`Updated access & permissions for ${target.name}.`);
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Could not update caretaker access.", "error");
                }
                return;
            }

            target.status = editCaretakerStatus?.value || target.status;
            target.propertyIds = checkedProps;
            target.permissions = {
                maintenance: Boolean(editPermMaintenance?.checked),
                cashPayments: Boolean(editPermCash?.checked)
            };

            rentCheck.saveCaretakers(caretakers);
            renderSettingsCaretakers();
            window.RentCheckUI?.syncSidebarAndProfile();

            if (editModal?.hidePopover) editModal.hidePopover();
            window.RentCheckUI?.showToast(`Updated access & permissions for ${target.name}.`);
        });
    }

    window.addEventListener("rentcheck:caretakers-updated", renderSettingsCaretakers);

    /* ---------------- 5. SESSION / SIGN OUT ---------------- */

    const settingsSignOutBtn = document.getElementById("settingsSignOutBtn");
    if (settingsSignOutBtn) {
        settingsSignOutBtn.addEventListener("click", () => {
            window.RentCheckUI?.openSignOutModal();
        });
    }
})();
