// Check if user is logged in and has the required role
function checkAuth(requiredRole = null) {
    const user = JSON.parse(sessionStorage.getItem('user'));
    
    // If no user is logged in, redirect to login
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    
    // If a specific role is required and user doesn't have it
    if (requiredRole && user.role !== requiredRole) {
        showError('Anda tidak memiliki akses ke halaman ini');
        setTimeout(() => {
            redirectToDashboard(user.role);
        }, 2000);
        return false;
    }
    
    return true;
}

// Redirect to appropriate dashboard based on role
function redirectToDashboard(role) {
    switch(role) {
        case 'admin':
            window.location.href = 'admin/dashboard.html';
            break;
        case 'barista':
            window.location.href = 'barista/antrian.html';
            break;
        case 'kasir':
            window.location.href = 'kasir/transaksi.html';
            break;
        default:
            window.location.href = 'index.html';
    }
}

// Show error message
function showError(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: '#6f4e37'
    });
}

// Logout function
function logout() {
    sessionStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Add this to your navigation bar for logout functionality
// <a class="nav-link" href="#" onclick="logout()">Logout</a>
