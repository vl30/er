/**
 * Login Page - JavaScript
 * Cafe Acumalaka
 */

// Sample user data (in a real app, this would be handled by a backend)
const users = [
    { username: 'admin', password: 'admin123', role: 'admin', name: 'Admin' },
    { username: 'barista', password: 'barista123', role: 'barista', name: 'Barista' },
    { username: 'kasir', password: 'kasir123', role: 'kasir', name: 'Kasir' }
];

let selectedRole = '';

// Select role function
document.selectRole = function(role) {
    selectedRole = role;
    document.getElementById('selectedRole').value = role;
    
    // Update UI
    document.querySelectorAll('.role-option').forEach(option => {
        option.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
};

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const roleOptions = document.querySelectorAll('.role-option');
    const roleInput = document.getElementById('role');
    const loginBtn = document.querySelector('.login-btn');
    const btnText = document.querySelector('.btn-text');
    const btnLoader = document.querySelector('.btn-loader');
    const togglePasswordBtn = document.querySelector('.toggle-password');
    const passwordInputField = document.getElementById('password');

    // Set focus on username input when page loads
    if (usernameInput) {
        usernameInput.focus();
    }

    // Toggle password visibility
    if (togglePasswordBtn && passwordInputField) {
        togglePasswordBtn.addEventListener('click', function() {
            const type = passwordInputField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInputField.setAttribute('type', type);
            this.querySelector('i').classList.toggle('fa-eye');
            this.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }

    // Role selection
    roleOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active class from all options
            roleOptions.forEach(opt => opt.classList.remove('active'));
            
            // Add active class to clicked option
            this.classList.add('active');
            
            // Update hidden input value
            roleInput.value = this.getAttribute('data-role');
            
            // Add animation class
            this.style.animation = 'none';
            void this.offsetWidth; // Trigger reflow
            this.style.animation = 'bounce 0.5s';
        });
    });

    // Form submission
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();
            const role = roleInput.value;
            
            // Basic validation
            if (!username || !password) {
                showError('Please fill in all fields');
                return;
            }
            
            // Show loading state
            loginBtn.classList.add('loading');
            btnText.textContent = 'Authenticating...';
            
            try {
                // Simulate API call (replace with actual API call)
                const response = await fetch('api/auth/login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        username,
                        password,
                        role
                    })
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    // Login successful
                    showSuccess('Login successful! Redirecting...');
                    
                    // Store user data in localStorage
                    localStorage.setItem('user', JSON.stringify(data.user));
                    localStorage.setItem('token', data.token);
                    
                    // Redirect based on role
                    setTimeout(() => {
                        switch(role) {
                            case 'admin':
                                window.location.href = 'admin.html';
                                break;
                            case 'kasir':
                                window.location.href = 'kasir.html';
                                break;
                            case 'barista':
                                window.location.href = 'barista.html';
                                break;
                            default:
                                window.location.href = 'index.html';
                        }
                    }, 1500);
                    
                } else {
                    // Login failed
                    throw new Error(data.message || 'Login failed. Please try again.');
                }
                
            } catch (error) {
                console.error('Login error:', error);
                showError(error.message || 'An error occurred. Please try again.');
            } finally {
                // Reset button state
                loginBtn.classList.remove('loading');
        });
    }
    
    // Add input animation on focus
    const inputs = document.querySelectorAll('.form-control');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
        
        // Check if input has value on page load
        if (input.value) {
            input.parentElement.classList.add('focused');
        }
    });
    
    // Add hover effect to form elements
    const formGroups = document.querySelectorAll('.form-floating');
    formGroups.forEach(group => {
        const input = group.querySelector('.form-control');
        
        input.addEventListener('mouseenter', () => {
            group.style.transform = 'translateX(5px)';
            group.style.transition = 'transform 0.3s ease';
        });
        
        input.addEventListener('mouseleave', () => {
            group.style.transform = 'translateX(0)';
        });
    });
});

// Show success message
function showSuccess(message) {
    Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
    });
}

// Show error message
function showError(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 5000,
        timerProgressBar: true
    });
}

// Add animation on scroll
window.addEventListener('scroll', function() {
    const elements = document.querySelectorAll('.login-card, .form-floating, .role-option, .login-btn');
    
    elements.forEach(element => {
        const elementPosition = element.getBoundingClientRect().top;
        const screenPosition = window.innerHeight / 1.3;
        
        if (elementPosition < screenPosition) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
});
