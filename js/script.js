
/* =========================================================
   1. LOGIN PAGE ELEMENTS
   This section runs only when the login form exists.
   ========================================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const rememberMe = document.getElementById("remember-me");
    const submitBtn = document.getElementById("submitBtn");
    const togglePassword = document.getElementById("togglePassword");
    const eyeIcon = document.getElementById("eyeIcon");
    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");

    if (
        emailInput &&
        passwordInput &&
        rememberMe &&
        submitBtn &&
        togglePassword &&
        eyeIcon &&
        emailError &&
        passwordError
    ) {

        const emailBox = emailInput.parentElement;
        const passwordBox = passwordInput.parentElement;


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


        // VALIDATE WHEN USER LEAVES INPUT
        emailInput.addEventListener("blur", validateEmail);
        passwordInput.addEventListener("blur", validatePassword);


        // CLEAR ERRORS WHEN USER TYPES
        emailInput.addEventListener("input", function () {
            clearError(emailBox, emailError);
        });

        passwordInput.addEventListener("input", function () {
            clearError(passwordBox, passwordError);
        });


        // SHOW AND HIDE PASSWORD
        togglePassword.addEventListener("click", function () {

            if (passwordInput.type === "password") {

                passwordInput.type = "text";
                eyeIcon.src = "assets/eye-on.svg";
                togglePassword.setAttribute("aria-label", "Hide password");

            } else {

                passwordInput.type = "password";
                eyeIcon.src = "assets/eye-off.svg";
                togglePassword.setAttribute("aria-label", "Show password");

            }

        });


        // REMEMBER EMAIL ADDRESS
        try {

            const savedEmail = localStorage.getItem("rentcheckEmail");

            if (savedEmail) {
                emailInput.value = savedEmail;
                rememberMe.checked = true;
            }

        } catch (error) {
            // Login page still works if browser storage is unavailable.
        }


        // LOGIN FORM SUBMISSION
        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const emailOk = validateEmail();
            const passwordOk = validatePassword();

            if (!emailOk) {
                emailInput.focus();
                return;
            }

            if (!passwordOk) {
                passwordInput.focus();
                return;
            }

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            try {
                if (rememberMe.checked) localStorage.setItem("rentcheckEmail", email);
                else localStorage.removeItem("rentcheckEmail");
            } catch (error) {
                // Ignore storage restrictions
            }

            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.textContent = "Signing in...";

            try {
                const res = await window.RentCheckAPI.request("/auth/login", {
                    method: "POST",
                    body: JSON.stringify({ identifier: email, password }),
                });

                window.RentCheckAPI.setAuthSession(
                    {
                        token: res.data?.token,
                        user: res.data?.user,
                        routing: res.data?.routing,
                    },
                    rememberMe.checked
                );

                submitBtn.textContent = "Signed in successfully!";
                setTimeout(function () {
                    window.location.href = "dashboard.html";
                }, 400);
            } catch (error) {
                showError(passwordBox, passwordError, error.message || "Invalid email or password.");
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                passwordInput.focus();
            }

        });

    }

}
