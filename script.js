async function fetchLatestNews() {
    try {
        const response = await fetch('/api/latest-news');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        displayNews(data.news);
    } catch (error) {
        console.error("Could not fetch news:", error);
        displayNews("Failed to load news.");
    }
}

function displayNews(news) {
    document.getElementById('news-content').innerText = news || 'No news available.';
}

function displayNotification(message) {
    const notificationDiv = document.getElementById('notification-message');
    const newNotification = document.createElement('div');
    newNotification.classList.add('notification');
    newNotification.innerText = message;
    notificationDiv.appendChild(newNotification);
    setTimeout(() => {
        newNotification.remove();
    }, 5000); // Remove notification after 5 seconds
}

// Fetch initial news when the page loads
fetchLatestNews();
