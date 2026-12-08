/* =========================================================
   RENTCHECK — NOTICES & ANNOUNCEMENTS PAGE
   Connects Legal Notices & Estate Announcements to RentCheckData.
   ========================================================= */

(function () {
    "use strict";

    const rentCheck = window.RentCheckData;
    const grid = document.getElementById("noticesGrid");

    if (!rentCheck || !grid) {
        return;
    }

    const announcementForm = document.getElementById("announcementForm");
    const announcementPop = document.getElementById("announcementPop");
    const estateSelect = document.getElementById("announcementEstate");
    const tenantSelect = document.getElementById("announcementTenant");
    const searchInput = document.getElementById("propertySearch");

    const FIGMA_DEFAULT_NOTICES = {
        "notice-placeholder-001": {
            id: "notice-placeholder-001",
            title: "Notice of Rent Arrears — Flat 3B Ikeja GRA",
            subject: "Notice of Rent Arrears — Flat 3B Ikeja GRA",
            content: "Second Reminder Delivered via WhatsApp & Email",
            secondaryLineLabel: "Grace Expiry",
            secondaryLineText: "Nov 25, 2026 (Formal legal escalation pending)",
            recipientType: "Tenant",
            recipientId: "tenant-funmilayo-adeyinka",
            recipientName: "Funmilayo Adeyinka",
            recipientDetail: "(12 Days Overdue • ₦2,100,000)",
            propertyId: "ikeja-gra-executive-villas",
            noticeType: "Legal Demand Letter",
            status: "OPEN",
            actionLabel: "Resend WhatsApp",
            actionIcon: "ph-paper-plane-tilt",
            actionType: "whatsapp",
            source: "notice-page",
            needsReview: false
        },
        "notice-placeholder-002": {
            id: "notice-placeholder-002",
            title: "Annual Tenancy Renewal Notice (Admiralty Towers)",
            subject: "Annual Tenancy Renewal Notice (Admiralty Towers)",
            content: "Digital Renewal Agreement Attached",
            secondaryLineLabel: "Payment Account",
            secondaryLineText: "GTBank 0123456789",
            recipientType: "Tenant",
            recipientId: "tenant-chinedu-okafor",
            recipientName: "Chinedu Okafor",
            recipientDetail: "(Due in 5 Days • ₦2,800,000)",
            propertyId: "admiralty-towers",
            noticeType: "Renewal Reminder",
            status: "PROGRESS",
            actionLabel: "Send Payment Link",
            actionIcon: "ph-link",
            actionType: "payment-link",
            source: "notice-page",
            needsReview: false
        }
    };

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char]));
    }

    function getHydratedNotices() {
        const stored = rentCheck.getNotices();
        if (rentCheck.isBackendMode?.()) {
            return stored;
        }
        let mutated = false;

        const hydrated = stored.map(item => {
            if (item.status === "Needs Details" && FIGMA_DEFAULT_NOTICES[item.id]) {
                mutated = true;
                return { ...FIGMA_DEFAULT_NOTICES[item.id] };
            }
            return item;
        });

        if (mutated) {
            rentCheck.saveNotices(hydrated);
        }
        return hydrated;
    }

    function getBadgeClasses(noticeType) {
        const type = (noticeType || "").toLowerCase();
        if (type.includes("legal") || type.includes("demand")) {
            return "bg-red-100 text-[#ac0003]";
        }
        if (type.includes("renewal")) {
            return "bg-amber-100 text-[#ef8812]";
        }
        return "bg-emerald-100 text-[#173f35]";
    }

    function renderNotices() {
        const query = (searchInput?.value || "").trim().toLowerCase();
        const notices = getHydratedNotices();

        const filtered = notices.filter(notice => {
            if (!query) return true;
            const haystack = [
                notice.title,
                notice.noticeType,
                notice.recipientName,
                notice.content,
                notice.status
            ].join(" ").toLowerCase();
            return haystack.includes(query);
        });

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                    No notices or announcements found. Click <strong>New Announcement</strong> to send one.
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map(notice => {
            const badgeClass = getBadgeClasses(notice.noticeType);
            const actionLabel = notice.actionLabel || "Resend WhatsApp";
            const actionIcon = notice.actionIcon || "ph-paper-plane-tilt";
            const secondaryLabel = notice.secondaryLineLabel || "Sent";
            const secondaryText = notice.secondaryLineText || notice.dateSent || "Delivered to WhatsApp & Email";

            return `
                <article class="flex min-w-0 flex-col justify-between rounded-xl border border-emerald-900/20 bg-white p-6 shadow-sm" data-notice-id="${escapeHTML(notice.id)}">
                    <div>
                        <div class="mb-3 flex items-center justify-between gap-2">
                            <span class="inline-flex rounded px-2.5 py-0.5 text-xs font-medium ${badgeClass}">
                                ${escapeHTML(notice.noticeType || "Announcement")}
                            </span>
                        </div>

                        <h2 class="text-base font-semibold text-[#111827]">
                            ${escapeHTML(notice.title || notice.subject || "Estate Announcement")}
                        </h2>

                        <p class="mt-2 text-xs text-gray-600">
                            Recipient:
                            <strong class="font-semibold text-gray-900">${escapeHTML(notice.recipientName || "All Tenants")}</strong>
                            ${notice.recipientDetail ? `<span class="text-gray-500"> ${escapeHTML(notice.recipientDetail)}</span>` : ""}
                        </p>

                        <div class="mt-4 rounded-md bg-[#eaf2ec] p-3.5 text-xs text-gray-800 space-y-1">
                            <p><strong class="font-semibold">Status:</strong> ${escapeHTML(notice.content || "Broadcasted")}</p>
                            <p><strong class="font-semibold">${escapeHTML(secondaryLabel)}:</strong> ${escapeHTML(secondaryText)}</p>
                        </div>
                    </div>

                    <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
                        <span class="text-xs font-medium uppercase tracking-wide text-gray-800">
                            STATUS: ${escapeHTML(notice.status || "SENT")}
                        </span>

                        <button
                            type="button"
                            data-notice-action="${escapeHTML(notice.id)}"
                            class="inline-flex items-center gap-2 rounded bg-[#173f35] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#155b4a]">
                            <i class="ph ${escapeHTML(actionIcon)}"></i>
                            ${escapeHTML(actionLabel)}
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    }

    function populateDropdowns() {
        if (estateSelect) {
            const properties = rentCheck.getProperties();
            const allOption = document.createElement("option");
            allOption.value = "all";
            allOption.textContent = "All Estates & Units";

            const propOptions = properties.map(p => {
                const opt = document.createElement("option");
                opt.value = p.id;
                opt.textContent = p.name;
                return opt;
            });
            estateSelect.replaceChildren(allOption, ...propOptions);
        }

        if (tenantSelect) {
            const tenants = rentCheck.getTenants().filter(t => !t.isInvitation);
            const allTenantsOpt = document.createElement("option");
            allTenantsOpt.value = "all";
            allTenantsOpt.textContent = "All tenants";

            const tenantOptions = tenants.map(t => {
                const opt = document.createElement("option");
                opt.value = t.id;
                opt.textContent = t.name;
                return opt;
            });
            tenantSelect.replaceChildren(allTenantsOpt, ...tenantOptions);
        }
    }

    grid.addEventListener("click", async (event) => {
        const btn = event.target.closest("[data-notice-action]");
        if (!btn) return;

        const noticeId = btn.dataset.noticeAction;
        const notices = getHydratedNotices();
        const notice = notices.find(n => n.id === noticeId);
        if (!notice) return;

        if (rentCheck.isBackendMode?.() && window.RentCheckAPI && notice.backendId) {
            const origHtml = btn.innerHTML;
            btn.disabled = true;
            btn.textContent = "Sending...";
            try {
                const res = await window.RentCheckAPI.request(`/notices/${notice.backendId}/resend`, {
                    method: "POST",
                });
                const stats = res.data || {};
                window.RentCheckUI?.showToast(
                    `Notice resend complete (sent: ${stats.resent || 0}, skipped: ${stats.skipped || 0}).`
                );
            } catch (err) {
                window.RentCheckUI?.showToast(err.message || "Could not resend notice.", "error");
            } finally {
                btn.disabled = false;
                btn.innerHTML = origHtml;
            }
            return;
        }

        const isPaymentLink = notice.actionType === "payment-link";
        notice.status = isPaymentLink ? "LINK SENT" : "DELIVERED";
        rentCheck.saveNotices(notices);

        renderNotices();
        window.RentCheckUI?.addNotification({
            title: isPaymentLink ? "Payment Link Dispatched" : "WhatsApp Notice Resent",
            message: `${isPaymentLink ? "Payment link" : "Reminder"} sent to ${notice.recipientName || "tenants"}.`,
            type: "rent"
        });
        window.RentCheckUI?.showToast(
            isPaymentLink
                ? `Payment link sent to ${notice.recipientName || "tenant"}.`
                : `WhatsApp notice resent to ${notice.recipientName || "tenants"}.`
        );
    });

    if (announcementForm) {
        announcementForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const propertyId = estateSelect?.value || "all";
            const tenantId = tenantSelect?.value || "all";
            const noticeType = document.getElementById("announcementType")?.value || "Estate Announcement";
            const message = document.getElementById("announcementMessage")?.value.trim() || "";

            if (!message) {
                window.RentCheckUI?.showToast("Please write an announcement message.", "error");
                return;
            }

            if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                const submitBtn = announcementForm.querySelector('button[type="submit"]');
                const origText = submitBtn?.textContent;
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = "Publishing...";
                }

                try {
                    const category = noticeType.toLowerCase().includes("renewal") || noticeType.toLowerCase().includes("demand")
                        ? "rent"
                        : "general";
                    const selectedTenant = tenantId !== "all" ? rentCheck.getTenantById(tenantId) : null;

                    if (selectedTenant && selectedTenant.tenantUserId) {
                        await window.RentCheckAPI.request("/notices", {
                            method: "POST",
                            body: JSON.stringify({
                                propertyId: Number(selectedTenant.propertyId),
                                title: `${noticeType} — ${selectedTenant.name}`,
                                message,
                                category,
                                targetType: "specific_tenants",
                                targetTenants: [selectedTenant.tenantUserId],
                            }),
                        });
                    } else if (propertyId !== "all") {
                        const prop = rentCheck.getPropertyById(propertyId);
                        await window.RentCheckAPI.request("/notices", {
                            method: "POST",
                            body: JSON.stringify({
                                propertyId: Number(propertyId),
                                title: `${noticeType} — ${prop?.name || "Estate"}`,
                                message,
                                category,
                                targetType: "all_tenants",
                            }),
                        });
                    } else {
                        const properties = rentCheck.getProperties();
                        if (properties.length === 0) {
                            throw new Error("Create a property before publishing an announcement.");
                        }
                        await Promise.all(
                            properties.map(p =>
                                window.RentCheckAPI.request("/notices", {
                                    method: "POST",
                                    body: JSON.stringify({
                                        propertyId: Number(p.backendId || p.id),
                                        title: `${noticeType} — ${p.name}`,
                                        message,
                                        category,
                                        targetType: "all_tenants",
                                    }),
                                })
                            )
                        );
                    }

                    await rentCheck.syncFromBackend({ force: true });
                    announcementForm.reset();
                    if (announcementPop?.hidePopover) announcementPop.hidePopover();
                    renderNotices();
                    window.RentCheckUI?.showToast("Announcement published successfully.");
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Could not publish announcement.", "error");
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = origText || "Make Announcement";
                    }
                }
                return;
            }

            const prop = propertyId !== "all" ? rentCheck.getPropertyById(propertyId) : null;
            const tenant = tenantId !== "all" ? rentCheck.getTenantById(tenantId) : null;

            const propertyName = prop ? prop.name : "All Portfolio Estates";
            const recipientName = tenant ? tenant.name : `All tenants (${propertyName})`;
            const today = new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });

            const newNotice = {
                id: `notice-${Date.now()}`,
                title: `${noticeType} — ${propertyName}`,
                subject: `${noticeType} — ${propertyName}`,
                content: message,
                secondaryLineLabel: "Broadcast Date",
                secondaryLineText: `${today} • Delivered via WhatsApp & Email`,
                recipientType: tenant ? "Tenant" : "Broadcast",
                recipientId: tenant ? tenant.id : null,
                recipientName,
                recipientDetail: tenant && tenant.unit ? `(${tenant.unit})` : "",
                propertyId: prop ? prop.id : null,
                noticeType,
                dateCreated: new Date().toISOString().slice(0, 10),
                dateSent: today,
                status: "SENT",
                actionLabel: "Resend WhatsApp",
                actionIcon: "ph-paper-plane-tilt",
                actionType: "whatsapp",
                source: "notice-page",
                needsReview: false
            };

            const existing = getHydratedNotices();
            rentCheck.saveNotices([newNotice, ...existing]);

            announcementForm.reset();
            if (announcementPop?.hidePopover) announcementPop.hidePopover();

            renderNotices();
            window.RentCheckUI?.syncSidebarAndProfile();
            window.RentCheckUI?.addNotification({
                title: "Announcement Sent",
                message: `Sent to ${recipientName}.`,
                type: "rent"
            });
            window.RentCheckUI?.showToast("Announcement broadcasted successfully.");
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", renderNotices);
    }

    populateDropdowns();
    renderNotices();
    window.addEventListener("rentcheck:notices-updated", renderNotices);
    window.addEventListener("rentcheck:properties-updated", populateDropdowns);
    window.addEventListener("rentcheck:tenants-updated", populateDropdowns);
})();
