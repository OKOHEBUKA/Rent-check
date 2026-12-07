/* =========================================================
   SIGNUP PAGE
   This section runs only when the signup form exists.
   Needs api.js to be loaded first.
   ========================================================= */

const OTP_PAGE = "otp.html"; 

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    const fullNameInput = document.getElementById("fullName");
    const estateTitleInput = document.getElementById("estateTitle");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const submitBtn = document.getElementById("submitBtn");
    const togglePassword = document.getElementById("togglePassword");
    const toggleConfirm = document.getElementById("toggleConfirm");
    const eyeIcon = document.getElementById("eyeIcon");
    const confirmEyeIcon = document.getElementById("confirmEyeIcon");
    const fullNameError = document.getElementById("fullNameError");
    const estateTitleError = document.getElementById("estateTitleError");
    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");
    const confirmPasswordError = document.getElementById("confirmPasswordError");

    if (
        fullNameInput &&
        estateTitleInput &&
        emailInput &&
        passwordInput &&
        confirmPasswordInput &&
        submitBtn &&
        togglePassword &&
        toggleConfirm &&
        eyeIcon &&
        confirmEyeIcon &&
        fullNameError &&
        estateTitleError &&
        emailError &&
        passwordError &&
        confirmPasswordError
    ) {

        const fullNameBox = fullNameInput.parentElement;
        const estateTitleBox = estateTitleInput.parentElement;
        const emailBox = emailInput.parentElement;
        const passwordBox = passwordInput.parentElement;
        const confirmPasswordBox = confirmPasswordInput.parentElement;


        // SHOW ERROR MESSAGE
        function showError(box, errorText, message) {
            box.classList.add("input-error");
            errorText.textContent = message;
        }


        // CLEAR ERROR MESSAGE
        function clearError(box, errorText) {
            box.classList.remove("input-error");
            errorText.textContent = "";
        }


        // VALIDATE FULL NAME
        function validateFullName() {
            const fullName = fullNameInput.value.trim();

            if (fullName === "") {
                showError(fullNameBox, fullNameError, "Full name is required.");
                return false;
            }

            clearError(fullNameBox, fullNameError);
            return true;
        }


        // VALIDATE ESTATE TITLE
        function validateEstateTitle() {
            const estateTitle = estateTitleInput.value.trim();

            if (estateTitle === "") {
                showError(estateTitleBox, estateTitleError, "Estate title is required.");
                return false;
            }

            clearError(estateTitleBox, estateTitleError);
            return true;
        }


        // VALIDATE EMAIL
        function validateEmail() {
            const email = emailInput.value.trim();
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (email === "") {
                showError(emailBox, emailError, "Email address is required.");
                return false;
            }

            if (!emailPattern.test(email)) {
                showError(emailBox, emailError, "Enter a valid email address.");
                return false;
            }

            clearError(emailBox, emailError);
            return true;
        }


        // VALIDATE PASSWORD
        function validatePassword() {
            const password = passwordInput.value;

            if (password === "") {
                showError(passwordBox, passwordError, "Password is required.");
                return false;
            }

            if (password.length < 8) {
                showError(passwordBox, passwordError, "Password must be at least 8 characters.");
                return false;
            }

            clearError(passwordBox, passwordError);
            return true;
        }


        // VALIDATE CONFIRM PASSWORD
        function validateConfirmPassword() {
            const password = passwordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            if (confirmPassword === "") {
                showError(confirmPasswordBox, confirmPasswordError, "Please confirm your password.");
                return false;
            }

            if (confirmPassword !== password) {
                showError(confirmPasswordBox, confirmPasswordError, "Passwords do not match.");
                return false;
            }

            clearError(confirmPasswordBox, confirmPasswordError);
            return true;
        }


        // VALIDATE WHEN USER LEAVES INPUT
        fullNameInput.addEventListener("blur", validateFullName);
        estateTitleInput.addEventListener("blur", validateEstateTitle);
        emailInput.addEventListener("blur", validateEmail);
        passwordInput.addEventListener("blur", validatePassword);
        confirmPasswordInput.addEventListener("blur", validateConfirmPassword);


        // CLEAR ERRORS WHEN USER TYPES
        fullNameInput.addEventListener("input", function () {
            clearError(fullNameBox, fullNameError);
        });

        estateTitleInput.addEventListener("input", function () {
            clearError(estateTitleBox, estateTitleError);
        });

        emailInput.addEventListener("input", function () {
            clearError(emailBox, emailError);
        });

        passwordInput.addEventListener("input", function () {
            clearError(passwordBox, passwordError);
        });

        confirmPasswordInput.addEventListener("input", function () {
            clearError(confirmPasswordBox, confirmPasswordError);
        });


        // SHOW AND HIDE PASSWORD
        function togglePasswordVisibility(input, button, icon) {

            if (input.type === "password") {

                input.type = "text";
                icon.src = "assets/eye-on.svg";
                button.setAttribute("aria-label", "Hide password");

            } else {

                input.type = "password";
                icon.src = "assets/eye-off.svg";
                button.setAttribute("aria-label", "Show password");

            }

        }

        togglePassword.addEventListener("click", function () {
            togglePasswordVisibility(passwordInput, togglePassword, eyeIcon);
        });

        toggleConfirm.addEventListener("click", function () {
            togglePasswordVisibility(confirmPasswordInput, toggleConfirm, confirmEyeIcon);
        });


        // SIGNUP FORM SUBMISSION
        signupForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const fullNameOk = validateFullName();
            const estateTitleOk = validateEstateTitle();
            const emailOk = validateEmail();
            const passwordOk = validatePassword();
            const confirmPasswordOk = validateConfirmPassword();

            if (!fullNameOk) {
                fullNameInput.focus();
                return;
            }

            if (!estateTitleOk) {
                estateTitleInput.focus();
                return;
            }

            if (!emailOk) {
                emailInput.focus();
                return;
            }

            if (!passwordOk) {
                passwordInput.focus();
                return;
            }

            if (!confirmPasswordOk) {
                confirmPasswordInput.focus();
                return;
            }


            // LOADING STATE
            submitBtn.disabled = true;
            submitBtn.textContent = "Please wait...";


            // SEND DETAILS TO THE BACKEND
            // "await" waits for the backend to reply before the next line runs
            try {

                const email = emailInput.value.trim();

                const data = await api("/auth/register", "POST", {
                    fullName: fullNameInput.value.trim(),
                    estateTitle: estateTitleInput.value.trim(),
                    email: email,
                    password: passwordInput.value,
                    role: "landlord"
                });

                // The OTP page needs to know which account to verify
                sessionStorage.setItem("pendingIdentifier", email);

                // In development the backend also returns the code, handy for testing
                if (data.devOtp) {
                    sessionStorage.setItem("devOtp", data.devOtp);
                    console.log("Dev OTP:", data.devOtp);
                }

                submitBtn.textContent = "Account created!";

                setTimeout(function () {
                    window.location.href = OTP_PAGE;
                }, 1000);

            } catch (error) {

                if (error.status === 409) {
                    // Email is already registered
                    showError(emailBox, emailError, error.message);
                    emailInput.focus();
                } else {
                    alert(error.message);
                }

                submitBtn.disabled = false;
                submitBtn.textContent = "Continue to OTP Verification";

            }

        });

    }

}
