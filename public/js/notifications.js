console.log('notifications.js loaded');

// Function to show a notification
function showNotification(message, type = 'success') {
    console.log('showNotification called with:', { message, type });
    
    // Create notification container if it doesn't exist
    let container = document.getElementById('notification-container');
    if (!container) {
        console.log('Creating notification container');
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '1000';
        document.body.appendChild(container);
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '5px';
    notification.style.marginBottom = '10px';
    notification.style.color = 'white';
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(120%)';
    notification.style.transition = 'all 0.3s ease-in-out';
    
    // Set background color based on type
    if (type === 'success') {
        notification.style.backgroundColor = '#10B981';
        notification.style.borderLeft = '5px solid #059669';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#EF4444';
        notification.style.borderLeft = '5px solid #DC2626';
    } else {
        notification.style.backgroundColor = '#3B82F6';
        notification.style.borderLeft = '5px solid #2563EB';
    }
    
    // Add to the notification container
    container.appendChild(notification);
    
    // Force reflow
    void notification.offsetWidth;
    
    // Show the notification
    notification.style.opacity = '1';
    notification.style.transform = 'translateX(0)';
    
    // Remove the notification after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(120%)';
        
        // Remove from DOM after animation
        setTimeout(() => {
            if (notification.parentNode === container) {
                container.removeChild(notification);
            }
            
            // Remove container if empty
            if (container.children.length === 0) {
                document.body.removeChild(container);
            }
        }, 300);
    }, 3000);
}

// Check for flash messages when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM fully loaded');
    
    // Check for flash messages in the template
    const successMessage = document.body.getAttribute('data-flash-message') || '';
    const errorMessage = document.body.getAttribute('data-error-message') || '';
    
    console.log('Flash messages:', { successMessage, errorMessage });
    
    if (successMessage) {
        showNotification(successMessage, 'success');
    }
    
    if (errorMessage) {
        showNotification(errorMessage, 'error');
    }
});

// Make the function available globally
window.showNotification = showNotification;

// Test function that can be called from browser console
window.testNotification = function() {
    showNotification('This is a test notification', 'success');
    setTimeout(() => {
        showNotification('This is an error notification', 'error');
    }, 1000);
};
