document.addEventListener('DOMContentLoaded', function() {
    const genderSelect = document.getElementById('gender');
    const specifiedGenderGroup = document.getElementById('specifiedGenderGroup');
    const registerForm = document.getElementById('registerForm');

    if (genderSelect) {
        genderSelect.addEventListener('change', function() {
            if (this.value === 'Other') {
                specifiedGenderGroup.style.display = 'block';
                document.getElementById('specified_gender').required = true;
            } else {
                specifiedGenderGroup.style.display = 'none';
                document.getElementById('specified_gender').required = false;
                document.getElementById('specified_gender').value = '';
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (!validateRegistrationForm()) {
                return;
            }
            
            const submitBtn = this.querySelector('.auth-btn');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Creating Account...';
            submitBtn.disabled = true;
            
            try {
                const formData = new FormData(this);
                
                const response = await fetch('php/auth/register.php', {
                    method: 'POST',
                    body: formData
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showMessage(data.message, 'success');
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 2000);
                } else {
                    showMessage(data.message || 'Registration failed. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Registration error:', error);
                showMessage('Network error. Please check your connection and try again.', 'error');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

function validateRegistrationForm() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const nickname = document.getElementById('nickname').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    const gender = document.getElementById('gender').value;
    
    showMessage('', 'success');
    showMessage('', 'error');
    
    if (username.length < 3) {
        showMessage('Username must be at least 3 characters long!', 'error');
        return false;
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showMessage('Username can only contain letters, numbers, and underscores!', 'error');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('Please enter a valid email address!', 'error');
        return false;
    }
    
    if (nickname.length < 2) {
        showMessage('Display name must be at least 2 characters long!', 'error');
        return false;
    }
    
    if (!gender) {
        showMessage('Please select your gender!', 'error');
        return false;
    }
    
    if (gender === 'Other') {
        const specifiedGender = document.getElementById('specified_gender').value.trim();
        if (!specifiedGender) {
            showMessage('Please specify your gender!', 'error');
            return false;
        }
    }
    
    if (password.length < 8) {
        showMessage('Password must be at least 8 characters long!', 'error');
        return false;
    }
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match!', 'error');
        return false;
    }
    
    return true;
}

function showMessage(message, type) {
    if (!message) {
        const existingMessages = document.querySelectorAll('.error-message, .success-message');
        existingMessages.forEach(msg => msg.remove());
        return;
    }
    
    const existingMessages = document.querySelectorAll('.error-message, .success-message');
    existingMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
    messageDiv.textContent = message;
    messageDiv.style.display = 'block';
    
    const authCard = document.querySelector('.auth-card');
    if (authCard) {
        authCard.insertBefore(messageDiv, authCard.firstChild);
    }
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}
