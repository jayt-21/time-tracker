chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_TIME') {
    chrome.storage.local.get(['trackingData'], (result) => {
      const data = result.trackingData || { channels: {}, categories: {} };
      
      const channelId = message.channelId;
      const channelName = message.channelName;
      const category = message.category;
      const timeSpent = message.timeSpent;
      
      // Update channel data
      if (!data.channels[channelId]) {
        data.channels[channelId] = {
          name: channelName,
          totalTime: 0,
          category: category
        };
      }
      data.channels[channelId].totalTime += timeSpent;
      data.channels[channelId].category = category;
      
      // Update category data
      if (!data.categories[category]) {
        data.categories[category] = 0;
      }
      data.categories[category] += timeSpent;
      
      chrome.storage.local.set({ trackingData: data });
    });
  }
});
