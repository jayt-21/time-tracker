let currentChannel = null;
let currentCategory = null;
let startTime = null;
let checkInterval = null;

function extractChannelInfo() {
  const channelLinkEl = document.querySelector('ytd-channel-name a') || 
                        document.querySelector('#owner a') ||
                        document.querySelector('#channel-name a');
  
  if (!channelLinkEl) return null;
  
  const channelUrl = channelLinkEl.href;
  const channelId = channelUrl.split('/').pop();
  const channelName = channelLinkEl.textContent.trim();
  
  return { channelId, channelName };
}

function detectCategory() {
  // Try to get category from meta tags
  const categoryMeta = document.querySelector('meta[itemprop="genre"]');
  
  // Get title and description
  const titleEl = document.querySelector('h1.ytd-watch-metadata');
  const descEl = document.querySelector('#description');
  
  if (!titleEl) return 'General';
  
  const title = titleEl.textContent.toLowerCase();
  const desc = (descEl?.textContent || '').toLowerCase();
  const text = title + ' ' + desc;
  
  // Priority 1: Study/Educational content (check first before Entertainment)
  if (text.match(/tutorial|how to|learn|course|lecture|study|programming|coding|code|python|javascript|java|c++|development|developer|web dev|software|algorithm|data structure|math|science|physics|chemistry|biology|education|educational|teach|lesson|class|university|college|academic|explained|guide|beginner|advanced|master|bootcamp/)) {
    return 'Study/Tutorial';
  }
  
  // Priority 2: Gaming
  if (text.match(/game|gaming|gameplay|playthrough|walkthrough|let's play|gamer|esports|twitch|stream/)) {
    return 'Gaming';
  }
  
  // Priority 3: Music
  if (text.match(/music|song|album|concert|official video|audio|lyrics|mv|official mv|artist|band|singer/)) {
    return 'Music';
  }
  
  // Priority 4: Tech & Reviews
  if (text.match(/review|unbox|tech|gadget|smartphone|laptop|iphone|android|device|hardware|software|app|technology/)) {
    return 'Tech & Reviews';
  }
  
  // Priority 5: Vlogs & Lifestyle
  if (text.match(/vlog|daily|lifestyle|family|morning routine|day in|my life|shopping|haul/)) {
    return 'Vlogs & Lifestyle';
  }
  
  // Priority 6: Comedy & Entertainment
  if (text.match(/comedy|funny|laugh|humor|prank|meme|stand up|sketch|parody/)) {
    return 'Comedy';
  }
  
  // Priority 7: News & Politics
  if (text.match(/news|politics|current|breaking|election|government|president|debate|interview|report/)) {
    return 'News & Politics';
  }
  
  // Priority 8: Sports
  if (text.match(/sport|football|basketball|soccer|cricket|tennis|nba|nfl|match|game|tournament|champion/)) {
    return 'Sports';
  }
  
  // Priority 9: Food & Cooking
  if (text.match(/cooking|recipe|food|baking|chef|kitchen|meal|cook|restaurant|tasty|delicious/)) {
    return 'Food & Cooking';
  }
  
  // Priority 10: Fitness & Health
  if (text.match(/fitness|workout|exercise|gym|training|health|yoga|meditation|weight|muscle|cardio/)) {
    return 'Fitness & Health';
  }
  
  // Priority 11: Podcast & Talks
  if (text.match(/podcast|talk|discussion|conversation|interview|episode|show/)) {
    return 'Podcast & Talks';
  }
  
  // Default: Entertainment
  return 'Entertainment';
}

function isWatchingVideo() {
  const video = document.querySelector('video');
  const isWatchPage = window.location.pathname === '/watch';
  const isShortsPage = window.location.pathname.startsWith('/shorts/');
  return video && (isWatchPage || isShortsPage) && !video.paused;
}

function startTracking() {
  if (!isWatchingVideo()) return;
  
  const channelInfo = extractChannelInfo();
  if (!channelInfo) return;
  
  const category = detectCategory();
  
  if (currentChannel !== channelInfo.channelId) {
    if (currentChannel && startTime) {
      sendTimeUpdate();
    }
    
    currentChannel = channelInfo.channelId;
    currentChannelName = channelInfo.channelName;
    currentCategory = category;
    startTime = Date.now();
  }
}

function sendTimeUpdate() {
  if (!startTime || !currentChannel) return;
  
  const timeSpent = Math.floor((Date.now() - startTime) / 1000);
  
  if (timeSpent > 0) {
    chrome.runtime.sendMessage({
      type: 'UPDATE_TIME',
      channelId: currentChannel,
      channelName: currentChannelName,
      category: currentCategory,
      timeSpent: timeSpent
    });
  }
  
  startTime = Date.now();
}

function stopTracking() {
  if (startTime && currentChannel) {
    sendTimeUpdate();
  }
  currentChannel = null;
  currentCategory = null;
  startTime = null;
}

// Check every 2 seconds
checkInterval = setInterval(() => {
  if (isWatchingVideo()) {
    startTracking();
  } else {
    stopTracking();
  }
}, 2000);

// Send update every 30 seconds while watching
setInterval(() => {
  if (isWatchingVideo() && startTime) {
    sendTimeUpdate();
    startTime = Date.now();
  }
}, 30000);

// Handle page navigation
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    stopTracking();
  }
}).observe(document, { subtree: true, childList: true });

// Handle page unload
window.addEventListener('beforeunload', stopTracking);