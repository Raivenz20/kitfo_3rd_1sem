document.addEventListener('DOMContentLoaded', () => {
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (!forgotPasswordForm) return;

    forgotPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForgotPasswordForm()) return;

        const submitBtn = e.target.querySelector('.auth-btn');
        const originalText = submitBtn.textContent;

        submitBtn.textContent = 'Resetting Password...';
        submitBtn.disabled = true;

        try {
            const formData = new FormData(forgotPasswordForm);

            const response = await fetch('php/auth/forgot-password.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            showMessage(data.message, data.success ? 'success' : 'error');

            if (data.success) {
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            }
        } catch (err) {
            console.error(err);
            showMessage('Network error. Please try again.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
});

function validateForgotPasswordForm() {
    const username = document.getElementById('username').value.trim();
    const newPassword = document.getElementById('new_password').value;
    const confirmPassword = document.getElementById('confirm_new_password').value;

    showMessage('', 'error');
    showMessage('', 'success');

    if (!username) return showError('Please enter your username or email!');
    if (newPassword.length < 8) return showError('New password must be at least 8 characters!');
    if (newPassword !== confirmPassword) return showError('New passwords do not match!');

    return true;
}

function showError(msg) {
    showMessage(msg, 'error');
    return false;
}

function showMessage(msg, type) {
    const old = document.querySelectorAll('.error-message, .success-message');
    old.forEach(o => o.remove());

    if (!msg) return;

    const div = document.createElement('div');
    div.className = type === 'error' ? 'error-message' : 'success-message';
    div.textContent = msg;
    document.querySelector('.auth-card').prepend(div);

    setTimeout(() => div.remove(), 5000);
}
