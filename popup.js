function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
}

function loadData() {
  chrome.storage.local.get(['trackingData'], (result) => {
    const data = result.trackingData || { channels: {}, categories: {} };
    
    // Display channels
    const channelsContent = document.getElementById('channels-content');
    const channelsList = Object.entries(data.channels)
      .sort((a, b) => b[1].totalTime - a[1].totalTime);
    
    if (channelsList.length === 0) {
      channelsContent.innerHTML = '<div class="empty">No data yet. Start watching YouTube!</div>';
    } else {
      channelsContent.innerHTML = channelsList.map(([id, info]) => `
        <div class="item">
          <div>
            <div class="item-name">${info.name}</div>
            <div class="item-category">${info.category}</div>
          </div>
          <div class="item-time">${formatTime(info.totalTime)}</div>
        </div>
      `).join('');
    }
    
    // Display categories
    const categoriesContent = document.getElementById('categories-content');
    const categoriesList = Object.entries(data.categories)
      .sort((a, b) => b[1] - a[1]);
    
    if (categoriesList.length === 0) {
      categoriesContent.innerHTML = '<div class="empty">No data yet. Start watching YouTube!</div>';
    } else {
      categoriesContent.innerHTML = categoriesList.map(([category, time]) => `
        <div class="item">
          <div class="item-name">${category}</div>
          <div class="item-time">${formatTime(time)}</div>
        </div>
      `).join('');
    }
  });
}

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    const tabName = tab.dataset.tab;
    document.getElementById('channels-content').style.display = 
      tabName === 'channels' ? 'block' : 'none';
    document.getElementById('categories-content').style.display = 
      tabName === 'categories' ? 'block' : 'none';
  });
});

// Reset button
document.getElementById('reset-btn').addEventListener('click', () => {
  if (confirm('Are you sure you want to reset all tracking data?')) {
    chrome.storage.local.set({ trackingData: { channels: {}, categories: {} } }, () => {
      loadData();
    });
  }
});

loadData();