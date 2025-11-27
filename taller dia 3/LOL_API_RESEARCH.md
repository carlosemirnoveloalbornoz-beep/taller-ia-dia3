# League of Legends Champion Statistics API Research

## Summary
There is **NO official public API from LeagueOfGraphs.com** for accessing their champion statistics. However, there are several reliable alternatives to fetch League of Legends champion data programmatically.

---

## 1. LeagueOfGraphs.com Status

### Official Documentation
- **API Page**: https://www.leagueofgraphs.com/api
- **Status**: The page exists but does not provide public API endpoints for champion statistics
- **Terms of Use**: Explicitly states that scraping is against their ToS (as mentioned in the GitHub project below)

### Reverse-Engineered Approach (NOT RECOMMENDED)
A GitHub project attempted to create an API wrapper using web scraping:
- **Repository**: [BlacKlyExactly/league-of-graphs-stream-overlay](https://github.com/BlacKlyExactly/league-of-graphs-stream-overlay)
- **Method**: Uses **Puppeteer** (headless browser automation) to scrape data from LeagueOfGraphs
- **Stack**: TypeScript, Express backend, Socket.io for real-time updates
- **Status**: Last updated May 2023, **violates LeagueOfGraphs' ToS**
- **Note**: The author explicitly warns not to use this code as it violates their Terms of Use

**Web Scraping is NOT recommended as it:**
- Violates Terms of Service
- May result in IP bans
- Is unstable when website structure changes
- Puts load on their servers

---

## 2. BEST ALTERNATIVE: Riot Games Official API

### Official Documentation
- **Portal**: https://developer.riotgames.com
- **Getting Started**: https://developer.riotgames.com/getting-started.html
- **API Reference**: https://developer.riotgames.com/apis

### What You Get
- **Player Statistics**: Summoner data, ranked ratings, match history
- **Match Data**: Detailed match information including champion picks, bans, win rates
- **Live Game Data**: Current active games with champion picks
- **Champion Performance**: Can aggregate match data to calculate win rates

### Limitations
- **Does NOT provide pre-calculated statistics** like "overall 52% win rate for Jinx"
- You must **build your own statistics aggregation** by collecting match data
- Rate-limited (free tier is restrictive)
- Requires backend server (CORS-protected, can't call from client-side directly)

### Setup Requirements
1. Sign up at https://developer.riotgames.com
2. Get a free development API key
3. For production, register a project (requires application)

---

## 3. Community Dragon (CommunityDragon)

### Overview
- **Website**: https://www.communitydragon.org
- **Purpose**: Community-maintained repository of League of Legends game assets and data
- **Status**: Actively maintained since 2017
- **Scale**: Serves 1,853 million requests (33,990 GB data) per 30 days

### What's Available
- Champion data, skins, items, runes
- Static game assets (images, icons)
- **NOT real-time statistics** - mostly static content

### Access Method
- **Documentation**: https://github.com/communitydragon/docs/blob/master/assets.md
- **Tools**: [Community Dragon Toolbox](https://github.com/communitydragon/cdtb)
- **Community Discord**: https://discord.gg/rZQwuek

---

## 4. Third-Party Analytics Platforms

### **LoLalytics** (RECOMMENDED for display purposes)
- **Website**: https://lolalytics.com
- **Data Available**: Win rates, pick rates, ban rates by rank/region
- **API Status**: No official public API
- **Use Case**: Best for checking real-time statistics through their website

### **U.GG**
- **Website**: https://u.gg
- **Data Available**: Champion statistics, tier lists, matchups
- **API Status**: Has internal APIs (https://api.u.gg) but returns 403 Forbidden for public access
- **Use Case**: Similar to LoLalytics - web-based tool

### **Counterstats**
- **Website**: https://www.counterstats.net
- **Specialization**: Champion matchups and counters

---

## 5. Hextech Docs (Community Developer Resource)

### Overview
- **Website**: https://hextechdocs.dev
- **Purpose**: Community-maintained documentation for Riot APIs and game development
- **Maintains guides on**:
  - Using the official Riot API
  - LCU (League Client Update) API
  - Data Dragon and Community Dragon
  - Best practices for data collection

### Key Insight from Their Guides
- **Collecting Statistics**: You must collect your own match data and aggregate it
- Suggested approach:
  1. Get sample of summoners
  2. Fetch their match history via Riot API
  3. Extract champion picks and outcomes
  4. Aggregate to calculate statistics

---

## RECOMMENDED SOLUTION FOR YOUR PROJECT

### Option 1: Use Riot Official API + Manual Aggregation
**Best for**: Accurate, up-to-date data
```javascript
// Pseudocode
1. Get summoner data from Riot API
2. Fetch their recent matches
3. Filter matches by champion
4. Calculate win/loss/pick rate from collected data
5. Cache results to avoid rate limits
```

### Option 2: Display LoLalytics/U.GG Data via Web View
**Best for**: Easy implementation
```javascript
// Simply embed or link to existing platforms
- Display LoLalytics tier list in your app
- Open champion pages from these sites
- Or create own HTML templates with fetched data
```

### Option 3: Web Scraping with Puppeteer (NOT RECOMMENDED)
**Risks**: ToS violation, IP bans, instability
**Only if**: You have explicit permission or only for personal use
```javascript
// Using Puppeteer (like BlacKlyExactly's project)
const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.goto('https://www.leagueofgraphs.com/champions/...');
const data = await page.evaluate(() => {...});
```

---

## IMPLEMENTATION EXAMPLE: Using Riot API

### Basic Setup (JavaScript/Node.js)
```javascript
const fetch = require('node-fetch');

const RIOT_API_KEY = 'YOUR_KEY_HERE';
const REGION = 'na1'; // North America

// Get summoner info
async function getSummonerData(summonerName) {
  const url = `https://${REGION}.api.riotgames.com/lol/summoner/v4/summoners/by-name/${summonerName}?api_key=${RIOT_API_KEY}`;
  const response = await fetch(url);
  return response.json();
}

// Get match history
async function getMatchHistory(accountId) {
  const url = `https://${REGION}.api.riotgames.com/lol/match/v4/matchlists/by-account/${accountId}?api_key=${RIOT_API_KEY}`;
  const response = await fetch(url);
  return response.json();
}

// Get match details
async function getMatchDetails(matchId) {
  const url = `https://${REGION}.api.riotgames.com/lol/match/v4/matches/${matchId}?api_key=${RIOT_API_KEY}`;
  const response = await fetch(url);
  return response.json();
}
```

---

## Comparison Table

| Source | Statistics | API | Legal | Ease | Recommendations |
|--------|------------|-----|-------|------|-----------------|
| **LeagueOfGraphs** | ✅ Pre-calculated | ❌ No | ⚠️ ToS violation | ⭐⭐ Hard (scraping) | NOT recommended |
| **Riot API** | ⚠️ Must aggregate | ✅ Official | ✅ Legal | ⭐⭐⭐ Moderate | BEST for accuracy |
| **LoLalytics** | ✅ Pre-calculated | ❌ No (forbidden) | ⚠️ TBD | ⭐ Web only | Display only |
| **U.GG** | ✅ Pre-calculated | ❌ No (forbidden) | ⚠️ TBD | ⭐ Web only | Display only |
| **Community Dragon** | ⚠️ Static only | ✅ Yes | ✅ Legal | ⭐⭐⭐ Easy | Good for assets |
| **Hextech Docs** | ℹ️ Guides only | ✅ Guides | ✅ Legal | ⭐⭐⭐ Good | Reference resource |

---

## Final Recommendations

### 🏆 Most Reliable Approach:
1. **Use Riot Official API** to collect real-time match data
2. **Cache aggregated statistics** to avoid rate limits
3. **Update periodically** (e.g., every 6-12 hours)
4. **Combine with Community Dragon** for static assets (champion images, abilities)

### For Quick Prototyping:
- Embed **LoLalytics** or **U.GG** statistics in your pages
- Link to their champion pages
- Use their tier lists as reference

### Absolutely Avoid:
- ❌ Web scraping LeagueOfGraphs (violates ToS)
- ❌ Trying to use U.GG/LoLalytics APIs directly (403 Forbidden)
- ❌ Storing old data without updating

---

## Links Summary

| Resource | URL |
|----------|-----|
| Riot Developer Portal | https://developer.riotgames.com |
| API Reference | https://developer.riotgames.com/apis |
| Hextech Docs | https://hextechdocs.dev |
| Community Dragon | https://www.communitydragon.org |
| LoLalytics | https://lolalytics.com |
| U.GG | https://u.gg |
| Hextechdocs Data Dragon Guide | https://hextechdocs.dev/data-dragon/ |
| Hextechdocs Collecting Data | https://hextechdocs.dev/collecting-data/ |

