/* =========================================================
   RENTCHECK — MAINTENANCE PAGE
   Connects Maintenance Triage & Artisan Dispatch to RentCheckData.
   ========================================================= */

(function () {
    "use strict";

    const rentCheck = window.RentCheckData;
    const grid = document.getElementById("maintenanceGrid");

    if (!rentCheck || !grid) {
        return;
    }

    const ticketForm = document.getElementById("maintenanceTicketForm");
    const ticketPop = document.getElementById("maintenanceTicketPop");
    const searchInput = document.getElementById("propertySearch");
    const filterButtons = document.querySelectorAll("[data-maintenance-filter]");

    let activeFilter = "all";

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char]));
    }

    function formatCurrency(amount) {
        const numeric = Number(amount || 0);
        return numeric > 0 ? `₦${numeric.toLocaleString("en-NG")}` : "Quote Pending";
    }

    function getBadgeStyle(ticket) {
        const priority = (ticket.priority || "").toLowerCase();
        const status = (ticket.status || "Open").toLowerCase();

        if (status === "completed") {
            return {
                label: "Completed",
                classes: "bg-green-100 text-green-800"
            };
        }
        if (priority === "urgent" && status === "open") {
            return {
                label: "Urgent",
                classes: "bg-red-100 text-red-700"
            };
        }
        if (status === "in progress") {
            return {
                label: "In Progress",
                classes: "bg-amber-100 text-amber-700"
            };
        }
        if (status === "scheduled") {
            return {
                label: "Scheduled",
                classes: "bg-orange-100 text-orange-700"
            };
        }
        return {
            label: ticket.status || "Open",
            classes: "bg-sky-100 text-sky-700"
        };
    }

    function getActionButtonLabel(status) {
        switch (status) {
            case "Open":
                return "Approve & Dispatch";
            case "In Progress":
                return "Schedule Completion";
            case "Scheduled":
                return "Mark Completed";
            case "Completed":
                return "Completed ✓";
            default:
                return "Approve & Dispatch";
        }
    }

    function getNextStatus(status) {
        switch (status) {
            case "Open":
                return "In Progress";
            case "In Progress":
                return "Scheduled";
            case "Scheduled":
                return "Completed";
            default:
                return "Completed";
        }
    }

    function renderTickets() {
        const query = (searchInput?.value || "").trim().toLowerCase();
        // One maintenance ledger is shared by the dashboard and this page.
        // Do not hide dashboard-originated tickets from the full maintenance view.
        const allTickets = rentCheck.getMaintenanceTickets();

        const filtered = allTickets.filter(ticket => {
            const matchesFilter = activeFilter === "all" ||
                (activeFilter === "urgent" && ticket.priority === "Urgent") ||
                (ticket.status || "").toLowerCase() === activeFilter;

            if (!matchesFilter) return false;
            if (!query) return true;

            const haystack = [
                ticket.title,
                ticket.reportedBy,
                ticket.propertyName,
                ticket.unit,
                ticket.artisan,
                ticket.status
            ].join(" ").toLowerCase();

            return haystack.includes(query);
        });

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                    No maintenance tickets match the current filter.
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map(ticket => {
            const badge = getBadgeStyle(ticket);
            const isCompleted = ticket.status === "Completed";
            const artisanText = ticket.specialty
                ? `${ticket.artisan} (${ticket.specialty})`
                : (ticket.artisan || "Unassigned Artisan");
            const locationMeta = [ticket.propertyName, ticket.unit].filter(Boolean).join(" • ");

            return `
                <article class="min-w-0 rounded-lg border border-gray-200 bg-white p-5 shadow-sm" data-ticket-id="${escapeHTML(ticket.id)}">
                    <div class="mb-3 flex items-center justify-between gap-2">
                        <span class="inline-flex rounded-md px-3 py-1 text-xs font-medium ${badge.classes}">
                            ${escapeHTML(badge.label)}
                        </span>
                        ${locationMeta ? `<span class="text-xs font-medium text-gray-500">${escapeHTML(locationMeta)}</span>` : ""}
                    </div>

                    <h2 class="text-base font-semibold text-[#222D27]">
                        ${escapeHTML(ticket.title)}
                    </h2>

                    <p class="mt-1 text-sm text-gray-600">
                        Tenant / Reporter:
                        <span class="font-medium text-gray-800">${escapeHTML(ticket.reportedBy || "Estate Management")}</span>
                    </p>

                    <div class="mt-4 flex flex-col justify-between gap-3 rounded-md bg-[#eaf3ee] p-4 sm:flex-row sm:items-center">
                        <div>
                            <p class="text-sm font-medium text-gray-800">Artisan Quote</p>
                            <p class="mt-1 text-sm text-gray-600">${escapeHTML(formatCurrency(ticket.estimatedCost))}</p>
                        </div>
                        <p class="text-sm font-semibold text-[#222D27]">
                            ${escapeHTML(artisanText)}
                        </p>
                    </div>

                    <div class="mt-4 flex flex-col justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center">
                        <p class="text-xs font-medium uppercase tracking-wide text-gray-700">
                            Status: ${escapeHTML(ticket.status || "Open")}
                        </p>

                        <button
                            type="button"
                            data-dispatch-ticket="${escapeHTML(ticket.id)}"
                            ${isCompleted ? "disabled" : ""}
                            class="rounded-md px-3 py-2 text-xs font-medium uppercase text-white transition ${
                                isCompleted
                                    ? "cursor-default bg-emerald-700 opacity-80"
                                    : "bg-[#173f35] hover:bg-[#155b4a]"
                            }">
                            ${escapeHTML(getActionButtonLabel(ticket.status))}
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    }

    grid.addEventListener("click", async (event) => {
        const btn = event.target.closest("[data-dispatch-ticket]");
        if (!btn) return;

        const ticketId = btn.dataset.dispatchTicket;
        const allTickets = rentCheck.getMaintenanceTickets();
        const target = allTickets.find(t => t.id === ticketId);
        if (!target || target.status === "Completed") return;

        if (rentCheck.isBackendMode?.() && window.RentCheckAPI && target.backendId) {
            const origText = btn.textContent;
            btn.disabled = true;
            btn.textContent = "Updating...";
            try {
                if (target.rawStatus === "open" || target.rawStatus === "reopened" || target.rawStatus === "acknowledged") {
                    const quoteStr = target.estimatedCost > 0
                        ? String(target.estimatedCost)
                        : window.prompt("Enter approved artisan quote (NGN):", "25000");
                    if (quoteStr === null) {
                        btn.disabled = false;
                        btn.textContent = origText;
                        return;
                    }
                    const quoteAmount = Number(quoteStr);
                    if (!Number.isFinite(quoteAmount) || quoteAmount <= 0) {
                        throw new Error("Please enter a valid quote amount.");
                    }

                    const artisanName = target.externalArtisanName ||
                        window.prompt("Artisan / Technician Name:", target.artisan && target.artisan !== "Pending Artisan" ? target.artisan : "Assigned Technician");
                    if (!artisanName) {
                        btn.disabled = false;
                        btn.textContent = origText;
                        return;
                    }

                    const artisanPhone = target.externalArtisanPhone ||
                        window.prompt("Artisan Phone Number:", "08000000000") || "08000000000";

                    const defaultDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
                    const expectedResolutionDate = target.scheduledDate ||
                        window.prompt("Expected Resolution Date (YYYY-MM-DD):", defaultDate) || defaultDate;

                    await window.RentCheckAPI.request(`/maintenance/${target.backendId}/quote-dispatch`, {
                        method: "POST",
                        body: JSON.stringify({
                            quoteAmount,
                            externalArtisanName: artisanName.trim(),
                            externalArtisanPhone: artisanPhone.trim(),
                            expectedResolutionDate: expectedResolutionDate.trim(),
                        }),
                    });
                    window.RentCheckUI?.showToast(`Dispatched ${artisanName} for ${target.title}.`);
                } else if (target.rawStatus === "in_progress") {
                    await window.RentCheckAPI.request(`/maintenance/${target.backendId}/status`, {
                        method: "PATCH",
                        body: JSON.stringify({
                            status: "resolved",
                            message: "Maintenance issue resolved and verified.",
                        }),
                    });
                    window.RentCheckUI?.showToast(`${target.title} marked as resolved.`);
                }

                await rentCheck.syncFromBackend({ force: true });
                renderTickets();
            } catch (err) {
                window.RentCheckUI?.showToast(err.message || "Could not update ticket.", "error");
                btn.disabled = false;
                btn.textContent = origText;
            }
            return;
        }

        const nextStatus = getNextStatus(target.status);
        target.status = nextStatus;
        rentCheck.saveMaintenanceTickets(allTickets);

        renderTickets();
        window.RentCheckUI?.syncSidebarAndProfile();
        window.RentCheckUI?.addNotification({
            title: "Maintenance Updated",
            message: `${target.title} moved to ${nextStatus}.`,
            type: "maintenance"
        });
        window.RentCheckUI?.showToast(`${target.title} marked as ${nextStatus}.`);
    });

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            activeFilter = btn.dataset.maintenanceFilter || "all";
            filterButtons.forEach(b => {
                b.classList.remove("bg-[#173f35]", "text-white");
                b.classList.add("bg-white", "text-gray-700");
            });
            btn.classList.remove("bg-white", "text-gray-700");
            btn.classList.add("bg-[#173f35]", "text-white");
            renderTickets();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", renderTickets);
    }

    // Populate properties in Log Maintenance Ticket modal
    const ticketPropertySelect = document.getElementById("maintProperty");
    function populateTicketProperties() {
        if (!ticketPropertySelect) return;
        const properties = rentCheck.getProperties();
        const selected = ticketPropertySelect.value;
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select property";
        const opts = properties.map(p => {
            const opt = document.createElement("option");
            opt.value = p.id;
            opt.textContent = p.name;
            return opt;
        });
        ticketPropertySelect.replaceChildren(placeholder, ...opts);
        if (selected) ticketPropertySelect.value = selected;
    }
    populateTicketProperties();

    if (ticketForm) {
        ticketForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const title = document.getElementById("maintTitle")?.value.trim() || "";
            const propertyId = document.getElementById("maintProperty")?.value || "";
            const reportedBy = document.getElementById("maintReporter")?.value.trim() || "Estate Management";
            const artisan = document.getElementById("maintArtisan")?.value.trim() || "Pending Artisan";
            const estimatedCost = Number(document.getElementById("maintCost")?.value || 0);
            const priority = document.getElementById("maintPriority")?.value || "Urgent";

            if (!title) {
                window.RentCheckUI?.showToast("Please enter an issue title.", "error");
                return;
            }

            if (rentCheck.isBackendMode?.() && window.RentCheckAPI) {
                if (!propertyId) {
                    window.RentCheckUI?.showToast("Please select a property for this ticket.", "error");
                    return;
                }

                const submitBtn = ticketForm.querySelector('button[type="submit"]');
                const origText = submitBtn?.textContent;
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = "Logging...";
                }

                try {
                    const urgency = priority === "Low" ? "low" : priority === "Medium" ? "medium" : "high";
                    const createdRes = await window.RentCheckAPI.request("/maintenance", {
                        method: "POST",
                        body: JSON.stringify({
                            propertyId: Number(propertyId),
                            title,
                            description: `${title} (Reported by: ${reportedBy})`,
                            category: "other",
                            urgency,
                        }),
                    });

                    const createdId = createdRes.data?.id;
                    if (createdId && (estimatedCost > 0 || (artisan && artisan !== "Pending Artisan"))) {
                        await window.RentCheckAPI.request(`/maintenance/${createdId}/quote-dispatch`, {
                            method: "POST",
                            body: JSON.stringify({
                                quoteAmount: estimatedCost > 0 ? estimatedCost : 1000,
                                externalArtisanName: artisan,
                                externalArtisanPhone: "08000000000",
                            }),
                        });
                    }

                    await rentCheck.syncFromBackend({ force: true });
                    ticketForm.reset();
                    if (ticketPop?.hidePopover) ticketPop.hidePopover();
                    renderTickets();
                    window.RentCheckUI?.showToast("Maintenance ticket created.");
                } catch (err) {
                    window.RentCheckUI?.showToast(err.message || "Could not create maintenance ticket.", "error");
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = origText || "Create Ticket";
                    }
                }
                return;
            }

            const prop = propertyId ? rentCheck.getPropertyById(propertyId) : null;
            const newTicket = {
                id: `maintenance-${Date.now()}`,
                title,
                description: "",
                reportedBy,
                propertyId: propertyId || null,
                propertyName: prop ? prop.name : null,
                unit: null,
                estimatedCost,
                artisan,
                specialty: null,
                status: priority === "Urgent" ? "Open" : priority,
                priority,
                dateReported: new Date().toISOString().slice(0, 10),
                scheduledDate: null,
                source: "maintenance-page",
                needsReview: false
            };

            const existing = rentCheck.getMaintenanceTickets();
            rentCheck.saveMaintenanceTickets([newTicket, ...existing]);

            ticketForm.reset();
            if (ticketPop?.hidePopover) ticketPop.hidePopover();

            renderTickets();
            window.RentCheckUI?.syncSidebarAndProfile();
            window.RentCheckUI?.addNotification({
                title: "Maintenance Request",
                message: `${title}${prop ? " at " + prop.name : ""} logged.`,
                type: "maintenance"
            });
            window.RentCheckUI?.showToast("Maintenance ticket created.");
        });
    }

    renderTickets();
    window.addEventListener("rentcheck:maintenance-updated", renderTickets);
    window.addEventListener("rentcheck:properties-updated", populateTicketProperties);
})();
