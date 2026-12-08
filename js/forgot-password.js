/* =========================================================
   RENTCHECK — PASSWORD RECOVERY FLOW
   Step 1: Email or +234 Phone -> Step 2: 6-digit OTP ->
   Step 3: New Password -> Step 4: Success -> Sign In
   ========================================================= */

(function () {
    "use strict";

    const headerCard = document.getElementById("recoveryHeaderCard");
    const headerTitle = document.getElementById("recoveryHeaderTitle");

    const step1 = document.getElementById("recoveryStep1");
    const step2 = document.getElementById("recoveryStep2");
    const step3 = document.getElementById("recoveryStep3");
    const step4 = document.getElementById("recoveryStep4");

    const contactInput = document.getElementById("recoveryContact");
    const contactWrap = document.getElementById("contactWrap");
    const contactError = document.getElementById("contactError");
    const sendRecoveryBtn = document.getElementById("sendRecoveryBtn");

    const recoveryTarget = document.getElementById("recoveryTarget");
    const otpBoxes = step2 ? Array.from(step2.querySelectorAll(".otp-box")) : [];
    const otpError = document.getElementById("recoveryOtpError");
    const autofillCheck = document.getElementById("recoveryAutofill");
    const timerText = document.getElementById("recoveryTimerText");
    const resendBtn = document.getElementById("recoveryResendBtn");
    const verifyRecoveryBtn = document.getElementById("verifyRecoveryBtn");

    const newPasswordInput = document.getElementById("newPassword");
    const confirmNewPasswordInput = document.getElementById("confirmNewPassword");
    const newPasswordWrap = document.getElementById("newPasswordWrap");
    const confirmNewPasswordWrap = document.getElementById("confirmNewPasswordWrap");
    const newPasswordError = document.getElementById("newPasswordError");
    const confirmNewPasswordError = document.getElementById("confirmNewPasswordError");
    const toggleNewPassword = document.getElementById("toggleNewPassword");
    const newPasswordEye = document.getElementById("newPasswordEye");
    const toggleConfirmNewPassword = document.getElementById("toggleConfirmNewPassword");
    const confirmNewPasswordEye = document.getElementById("confirmNewPasswordEye");
    const changePasswordBtn = document.getElementById("changePasswordBtn");

    let secondsLeft = 59;
    let timerId = null;
    let recoveryIdentifier = "";
    let verifiedRecoveryOtp = "";

    function showRecoveryDevOtp(code) {
        if (!code || !step2) return;
        let hint = document.getElementById("recoveryDevOtpHint");
        if (!hint) {
            hint = document.createElement("p");
            hint.id = "recoveryDevOtpHint";
            hint.style.cssText = "margin:6px 0 10px;padding:8px 12px;border-radius:8px;background:#eaf2ec;color:#173f35;font-size:12px;font-weight:500;";
            recoveryTarget.parentElement.insertAdjacentElement("afterend", hint);
        }
        hint.textContent = "Development OTP code: " + code;
    }

    function showStep(stepNumber) {
        step1.hidden = stepNumber !== 1;
        step2.hidden = stepNumber !== 2;
        step3.hidden = stepNumber !== 3;
        step4.hidden = stepNumber !== 4;

        if (stepNumber === 4) {
            headerCard.hidden = true;
        } else {
            headerCard.hidden = false;
            headerTitle.textContent = stepNumber === 3
                ? "Create New Password"
                : "Forgot Password?";
        }
    }

    /* ---------------- STEP 1 ---------------- */

    function validateContact() {
        const value = contactInput.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phonePattern = /^\+?\d[\d\s-]{7,15}$/;

        if (!value) {
            contactWrap.classList.add("input-error");
            contactError.textContent = "Enter your email address or Nigerian phone number.";
            return false;
        }

        if (!emailPattern.test(value) && !phonePattern.test(value)) {
            contactWrap.classList.add("input-error");
            contactError.textContent = "Enter a valid email address or phone number.";
            return false;
        }

        contactWrap.classList.remove("input-error");
        contactError.textContent = "";
        return true;
    }

    contactInput.addEventListener("input", () => {
        contactWrap.classList.remove("input-error");
        contactError.textContent = "";
    });

    step1.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!validateContact()) {
            contactInput.focus();
            return;
        }

        const target = contactInput.value.trim();
        sendRecoveryBtn.disabled = true;
        sendRecoveryBtn.querySelector("span").textContent = "Sending code...";

        try {
            const res = await window.RentCheckAPI.request("/auth/forgot-password", {
                method: "POST",
                body: JSON.stringify({ identifier: target }),
            });
            recoveryIdentifier = target;
            recoveryTarget.textContent = target;
            if (res.data?.devOtp) {
                showRecoveryDevOtp(res.data.devOtp);
            }
            sendRecoveryBtn.disabled = false;
            sendRecoveryBtn.querySelector("span").textContent = "Send Recovery OTP Code";
            showStep(2);
            startTimer();
            if (otpBoxes[0]) otpBoxes[0].focus();
        } catch (error) {
            contactWrap.classList.add("input-error");
            contactError.textContent = error.message || "Could not send recovery OTP.";
            sendRecoveryBtn.disabled = false;
            sendRecoveryBtn.querySelector("span").textContent = "Send Recovery OTP Code";
        }
    });

    /* ---------------- STEP 2 ---------------- */

    function fillBoxes(startIndex, digits) {
        for (let i = 0; i < digits.length && startIndex + i < otpBoxes.length; i++) {
            otpBoxes[startIndex + i].value = digits[i];
        }
        const next = Math.min(startIndex + digits.length, otpBoxes.length - 1);
        if (otpBoxes[next]) otpBoxes[next].focus();
    }

    function clearOtpError() {
        otpError.textContent = "";
        otpBoxes.forEach(box => box.classList.remove("input-error"));
    }

    otpBoxes.forEach((box, index) => {
        box.addEventListener("input", () => {
            const digits = box.value.replace(/\D/g, "");
            clearOtpError();

            if (digits.length > 2) {
                fillBoxes(index, digits.slice(0, 6 - index));
                return;
            }

            box.value = digits.slice(-1);
            if (box.value !== "" && index < otpBoxes.length - 1) {
                otpBoxes[index + 1].focus();
            }
        });

        box.addEventListener("keydown", (event) => {
            if (event.key === "Backspace" && box.value === "" && index > 0) {
                otpBoxes[index - 1].focus();
                otpBoxes[index - 1].value = "";
            }
            if (event.key === "ArrowLeft" && index > 0) {
                otpBoxes[index - 1].focus();
            }
            if (event.key === "ArrowRight" && index < otpBoxes.length - 1) {
                otpBoxes[index + 1].focus();
            }
        });

        box.addEventListener("focus", () => box.select());

        box.addEventListener("paste", (event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            clearOtpError();
            fillBoxes(index, pasted);
        });
    });

    if (autofillCheck && otpBoxes[0]) {
        autofillCheck.addEventListener("change", () => {
            otpBoxes[0].setAttribute("autocomplete", autofillCheck.checked ? "one-time-code" : "off");
        });
    }

    function updateTimerText() {
        timerText.textContent = secondsLeft > 0
            ? `Resend Code in: ${secondsLeft}s`
            : "Didn't get the code?";
    }

    function startTimer() {
        clearInterval(timerId);
        secondsLeft = 59;
        resendBtn.disabled = true;
        updateTimerText();

        timerId = setInterval(() => {
            secondsLeft -= 1;
            updateTimerText();
            if (secondsLeft <= 0) {
                clearInterval(timerId);
                resendBtn.disabled = false;
            }
        }, 1000);
    }

    resendBtn.addEventListener("click", async () => {
        if (!recoveryIdentifier) return;
        resendBtn.disabled = true;
        clearOtpError();
        try {
            const res = await window.RentCheckAPI.request("/auth/forgot-password", {
                method: "POST",
                body: JSON.stringify({ identifier: recoveryIdentifier }),
            });
            if (res.data?.devOtp) {
                showRecoveryDevOtp(res.data.devOtp);
            }
            otpBoxes.forEach(box => {
                box.value = "";
            });
            if (otpBoxes[0]) otpBoxes[0].focus();
            startTimer();
        } catch (error) {
            otpError.textContent = error.message || "Failed to resend recovery OTP.";
            resendBtn.disabled = false;
        }
    });

    step2.addEventListener("submit", async (event) => {
        event.preventDefault();

        const code = otpBoxes.map(box => box.value).join("");
        if (!/^\d{6}$/.test(code)) {
            otpError.textContent = "Enter all 6 digits of your recovery code.";
            let firstEmpty = null;
            otpBoxes.forEach(box => {
                if (!box.value) {
                    box.classList.add("input-error");
                    if (!firstEmpty) firstEmpty = box;
                }
            });
            if (firstEmpty) firstEmpty.focus();
            return;
        }

        verifyRecoveryBtn.disabled = true;
        verifyRecoveryBtn.querySelector("span").textContent = "Verifying...";

        try {
            await window.RentCheckAPI.request("/auth/verify-recovery-otp", {
                method: "POST",
                body: JSON.stringify({ identifier: recoveryIdentifier, otp: code }),
            });
            verifiedRecoveryOtp = code;
            clearInterval(timerId);
            verifyRecoveryBtn.disabled = false;
            verifyRecoveryBtn.querySelector("span").textContent = "Verify Code & Reset Password";
            showStep(3);
            newPasswordInput.focus();
        } catch (error) {
            otpError.textContent = error.message || "Invalid or expired recovery code.";
            otpBoxes.forEach(box => box.classList.add("input-error"));
            verifyRecoveryBtn.disabled = false;
            verifyRecoveryBtn.querySelector("span").textContent = "Verify Code & Reset Password";
        }
    });

    /* ---------------- STEP 3 ---------------- */

    function setupEye(button, icon, input) {
        button.addEventListener("click", () => {
            if (input.type === "password") {
                input.type = "text";
                icon.src = "assets/eye-on.svg";
                button.setAttribute("aria-label", "Hide password");
            } else {
                input.type = "password";
                icon.src = "assets/eye-off.svg";
                button.setAttribute("aria-label", "Show password");
            }
        });
    }

    setupEye(toggleNewPassword, newPasswordEye, newPasswordInput);
    setupEye(toggleConfirmNewPassword, confirmNewPasswordEye, confirmNewPasswordInput);

    function validateNewPassword() {
        const value = newPasswordInput.value;
        if (!value) {
            newPasswordWrap.classList.add("input-error");
            newPasswordError.textContent = "New password is required.";
            return false;
        }
        if (value.length < 8) {
            newPasswordWrap.classList.add("input-error");
            newPasswordError.textContent = "Password must be at least 8 characters.";
            return false;
        }
        newPasswordWrap.classList.remove("input-error");
        newPasswordError.textContent = "";
        return true;
    }

    function validateConfirmPassword() {
        if (!confirmNewPasswordInput.value) {
            confirmNewPasswordWrap.classList.add("input-error");
            confirmNewPasswordError.textContent = "Please confirm your new password.";
            return false;
        }
        if (confirmNewPasswordInput.value !== newPasswordInput.value) {
            confirmNewPasswordWrap.classList.add("input-error");
            confirmNewPasswordError.textContent = "Passwords do not match.";
            return false;
        }
        confirmNewPasswordWrap.classList.remove("input-error");
        confirmNewPasswordError.textContent = "";
        return true;
    }

    newPasswordInput.addEventListener("input", () => {
        newPasswordWrap.classList.remove("input-error");
        newPasswordError.textContent = "";
        if (confirmNewPasswordInput.value !== "") {
            validateConfirmPassword();
        }
    });

    confirmNewPasswordInput.addEventListener("input", () => {
        confirmNewPasswordWrap.classList.remove("input-error");
        confirmNewPasswordError.textContent = "";
    });

    step3.addEventListener("submit", async (event) => {
        event.preventDefault();

        const newOk = validateNewPassword();
        const confirmOk = validateConfirmPassword();

        if (!newOk) {
            newPasswordInput.focus();
            return;
        }
        if (!confirmOk) {
            confirmNewPasswordInput.focus();
            return;
        }

        changePasswordBtn.disabled = true;
        changePasswordBtn.querySelector("span").textContent = "Updating password...";

        try {
            await window.RentCheckAPI.request("/auth/reset-password", {
                method: "POST",
                body: JSON.stringify({
                    identifier: recoveryIdentifier,
                    otp: verifiedRecoveryOtp,
                    newPassword: newPasswordInput.value,
                    confirmPassword: confirmNewPasswordInput.value,
                }),
            });
            changePasswordBtn.disabled = false;
            changePasswordBtn.querySelector("span").textContent = "Change Password";
            showStep(4);
        } catch (error) {
            newPasswordWrap.classList.add("input-error");
            newPasswordError.textContent = error.message || "Could not update password.";
            changePasswordBtn.disabled = false;
            changePasswordBtn.querySelector("span").textContent = "Change Password";
        }
    });

    showStep(1);
})();
