
/* =====================================================
   RENTCHECK — OTP VERIFICATION
   Supports landlord, caretaker and tenant accounts.
===================================================== */

// ===== 1. GRAB THE ELEMENTS WE NEED =====

const otpForm = document.getElementById("otpForm");
const otpBoxes = document.querySelectorAll(".otp-box");

const otpTarget = document.getElementById("otpTarget");
const otpError = document.getElementById("otpError");

const autofillCheck = document.getElementById("autofill");
const timerText = document.getElementById("timerText");

const resendBtn = document.getElementById("resendBtn");
const verifyBtn = document.getElementById("verifyBtn");

// ===== 2. GET SIGNUP INFORMATION =====

let phone = "";
let email = "";
let devOtp = "";
let signupAccount = {};

try {
    phone = sessionStorage.getItem("signupPhone") || "";
    email = sessionStorage.getItem("signupEmail") || "";
    devOtp = sessionStorage.getItem("signupDevOtp") || "";

    signupAccount = JSON.parse(
        sessionStorage.getItem("signupAccount") || "{}"
    );

} catch (error) {
    console.error("Could not read signup information:", error);
}

// Display where the OTP was sent.

if (phone && email) {
    otpTarget.textContent = phone + " (" + email + ")";
} else if (phone || email) {
    otpTarget.textContent = phone || email;
} else {
    otpTarget.textContent = "your registered email address";
}

// ===== 3. DEVELOPMENT OTP HINT =====

function showDevOtpHint(code) {

    if (!code || !otpForm) return;

    let hint = document.getElementById("devOtpHint");

    if (!hint) {

        hint = document.createElement("p");

        hint.id = "devOtpHint";

        hint.style.cssText =
            "margin-top:8px;padding:8px 12px;border-radius:8px;background:#eaf2ec;color:#173f35;font-size:12px;font-weight:500;";

        otpTarget.parentElement.insertAdjacentElement(
            "afterend",
            hint
        );
    }

    hint.textContent = "Development OTP code: " + code;
}

if (devOtp) {
    showDevOtpHint(devOtp);
}

// ===== 4. OTP BOX HELPERS =====

function fillBoxes(startIndex, digits) {

    for (
        let i = 0;
        i < digits.length && startIndex + i < otpBoxes.length;
        i++
    ) {
        otpBoxes[startIndex + i].value = digits[i];
    }

    const next = Math.min(
        startIndex + digits.length,
        otpBoxes.length - 1
    );

    otpBoxes[next].focus();
}

function clearOtpError() {

    otpError.textContent = "";

    otpBoxes.forEach(function (box) {
        box.classList.remove("input-error");
    });
}

// ===== 5. HANDLE THE SIX OTP BOXES =====

otpBoxes.forEach(function (box, index) {

    box.addEventListener("input", function () {

        const digits = box.value.replace(/\D/g, "");

        clearOtpError();

        // Handle a complete OTP pasted or autofilled into one box.
        if (digits.length > 1) {

            fillBoxes(
                index,
                digits.slice(0, 6 - index)
            );

            return;
        }

        box.value = digits.slice(-1);

        if (box.value !== "" && index < otpBoxes.length - 1) {
            otpBoxes[index + 1].focus();
        }

    });

    box.addEventListener("keydown", function (event) {

        if (
            event.key === "Backspace" &&
            box.value === "" &&
            index > 0
        ) {

            otpBoxes[index - 1].focus();

            otpBoxes[index - 1].value = "";
        }

        if (event.key === "ArrowLeft" && index > 0) {
            otpBoxes[index - 1].focus();
        }

        if (
            event.key === "ArrowRight" &&
            index < otpBoxes.length - 1
        ) {
            otpBoxes[index + 1].focus();
        }

    });

    box.addEventListener("focus", function () {
        box.select();
    });

    box.addEventListener("paste", function (event) {

        event.preventDefault();

        const pasted = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        clearOtpError();

        fillBoxes(index, pasted);

    });

});

// ===== 6. OTP AUTOFILL =====

if (autofillCheck) {

    autofillCheck.addEventListener("change", function () {

        otpBoxes[0].setAttribute(
            "autocomplete",
            autofillCheck.checked ? "one-time-code" : "off"
        );

    });

}

// ===== 7. RESEND TIMER =====

let secondsLeft = 59;
let timerId = null;

function updateTimerText() {

    if (secondsLeft > 0) {

        timerText.textContent =
            "Resend Code in: " + secondsLeft + "s";

    } else {

        timerText.textContent = "Didn't get the code?";

    }

}

function startTimer() {

    clearInterval(timerId);

    secondsLeft = 59;

    resendBtn.disabled = true;

    updateTimerText();

    timerId = setInterval(function () {

        secondsLeft--;

        updateTimerText();

        if (secondsLeft <= 0) {

            clearInterval(timerId);

            resendBtn.disabled = false;

        }

    }, 1000);

}

// ===== 8. RESEND OTP =====

resendBtn.addEventListener("click", async function () {

    const identifier = email || phone;

    if (!identifier) {

        otpError.textContent =
            "Missing signup email or phone. Please sign up again.";

        return;
    }

    resendBtn.disabled = true;

    clearOtpError();

    try {

        const res = await window.RentCheckAPI.request(
            "/auth/resend-otp",
            {
                method: "POST",
                body: JSON.stringify({
                    identifier
                })
            }
        );

        if (res.data?.devOtp) {

            devOtp = String(res.data.devOtp);

            sessionStorage.setItem(
                "signupDevOtp",
                devOtp
            );

            showDevOtpHint(devOtp);

        }

        otpBoxes.forEach(function (box) {
            box.value = "";
        });

        otpBoxes[0].focus();

        startTimer();

    } catch (error) {

        otpError.textContent =
            error.message || "Could not resend OTP.";

        resendBtn.disabled = false;

    }

});

// ===== 9. DETERMINE THE CORRECT DASHBOARD =====

function getDashboardUrl(routing, user) {

    const dashboard = (
        routing?.dashboard ||
        user?.role ||
        signupAccount.role ||
        "landlord"
    ).toLowerCase();

    // If the backend provides a direct HTML path, use it.
    if (
        typeof routing?.url === "string" &&
        routing.url.endsWith(".html")
    ) {
        return routing.url;
    }

    if (
        typeof routing?.path === "string" &&
        routing.path.endsWith(".html")
    ) {
        return routing.path;
    }

    // Map backend dashboard roles to frontend pages.
    const dashboardRoutes = {

        landlord: "dashboard.html",

        caretaker: "dashboard.html",

        tenant: "tenant-dashboard.html"

    };

    return dashboardRoutes[dashboard] || "dashboard.html";

}

// ===== 10. VERIFY OTP =====

otpForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Collect the six digits.
    let code = "";

    otpBoxes.forEach(function (box) {
        code += box.value;
    });

    // Check that all six digits are entered.
    if (!/^\d{6}$/.test(code)) {

        otpError.textContent =
            "Enter all 6 digits of your code.";

        let firstEmpty = null;

        otpBoxes.forEach(function (box) {

            if (box.value === "") {

                box.classList.add("input-error");

                if (firstEmpty === null) {
                    firstEmpty = box;
                }

            }

        });

        if (firstEmpty) {
            firstEmpty.focus();
        }

        return;
    }

    const identifier = email || phone;

    if (!identifier) {

        otpError.textContent =
            "Signup session expired. Please register again.";

        return;
    }

    const originalHtml = verifyBtn.innerHTML;

    verifyBtn.disabled = true;

    verifyBtn.textContent = "Verifying...";

    try {

        // Send OTP to the backend.
        const res = await window.RentCheckAPI.request(
            "/auth/verify-otp",
            {
                method: "POST",
                body: JSON.stringify({
                    identifier,
                    otp: code
                })
            }
        );

        const user = res.data?.user;

        const routing = res.data?.routing || {};

        if (!res.data?.token || !user) {

            throw new Error(
                "Verification succeeded but account session details are missing."
            );

        }

        // Save the authenticated account and backend routing information.
        window.RentCheckAPI.setAuthSession(
            {
                token: res.data.token,
                user: user,
                routing: routing
            },
            true
        );

        // Keep role information available to the frontend.
        const role = (
            user.role ||
            routing.dashboard ||
            signupAccount.role ||
            "landlord"
        ).toLowerCase();

        sessionStorage.setItem("rentcheckUserRole", role);

        // Work out the correct destination.
        const destination = getDashboardUrl(
            routing,
            user
        );

        // Clear temporary signup information.
        sessionStorage.removeItem("signupEmail");
        sessionStorage.removeItem("signupPhone");
        sessionStorage.removeItem("signupAccount");
        sessionStorage.removeItem("signupDevOtp");

        verifyBtn.textContent = "Verified successfully!";

        // Send the user to the appropriate dashboard.
        setTimeout(function () {

            window.location.href = destination;

        }, 500);

    } catch (error) {

        otpError.textContent =
            error.message || "Invalid or expired OTP code.";

        otpBoxes.forEach(function (box) {
            box.classList.add("input-error");
        });

        verifyBtn.disabled = false;

        verifyBtn.innerHTML = originalHtml;

    }

});

// ===== 11. START OTP PAGE =====

startTimer();

if (otpBoxes.length > 0) {
    otpBoxes[0].focus();
}