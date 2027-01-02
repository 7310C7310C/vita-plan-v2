// 在文件开头定义版本号和变量
const jsonVersion = '20270102184816';
/* 图片与曲目数据共用发布版本：admin 每次发布都会更新 jsonVersion，
   替换同名图片后 URL 变化，避免浏览器按 max-age 继续显示旧图 */
window.VP_IMAGE_VERSION = jsonVersion;
let songsData = {};

// 離線更新後讓瀏覽器 HTTP/memory cache 失效；SW 的 cache key 會忽略 query。
function versionedImageUrl(path) {
    const version = window.VP_IMAGE_VERSION;
    if (!version) return path;
    return path + (path.indexOf('?') === -1 ? '?' : '&') + 'v=' + encodeURIComponent(version);
}

// 加载数据的函数
function loadSongsData() {
    return __vpAsync(function* () {
        /* 先等首页内联脚本清掉旧 SW/CacheStorage，确保本次拿到最新曲目数据 */
        try{
            if (window.__vpCachePurge) yield window.__vpCachePurge;
        }catch(e){}
        fetch(`data/songs.json?v=${jsonVersion}`, {cache:'no-cache'})
            .then(response => {
                if (!response.ok) {
                    throw new Error('网络响应错误');
                }
                return response.json();
            })
            .then(data => {
                songsData = data;
                // 数据加载完成后，调用所有初始化函数
                initApp();
                /* 深链载入：先把当前条目标记为锚点，再让 handleRoute 正常 push 路由条目。
                   这样 × / 页内返回 / 浏览器后退都会先落到锚点，由 syncViewFromUrl 转成首页，
                   既不会卡在同址条目，也不会直接离站。 */
                if (window.VP2UI && VP2UI.handleRoute) {
                    try {
                        if (isV2DeepLink()) history.replaceState({v2: true, view: 'anchor', depth: 0}, '');
                    } catch (e) {}
                    VP2UI.handleRoute(data);
                }
            })
            .catch(error => {
                console.error('加载歌曲数据失败:', error);
                document.body.innerHTML = '<p>无法加载歌曲数据，请刷新页面重试。</p>';
            });
    }).catch(function (error) {
        console.error('加载歌曲数据失败:', error);
        try { document.body.innerHTML = '<p>无法加载歌曲数据，请刷新页面重试。</p>'; } catch (e) {}
    });
}

// 语言配置
const translations = {
    'zh': {
        // 标题和导航
        'mainTitle': '复活计划乐队',
        'weeklyButton': '♪ 本周歌曲',
        'backButton': '返回',
        'searchPlaceholder': '搜索歌曲……',
        'preferredVersion': '优先显示：',
        'updateDate': '适用日期：',
        'clearSearch': '×',
        'nightModeTitle': '切换夜间模式',
        
        // 乐谱查看器
        'loadingText': '加载中……',
        'versionText': '版本',
        'sheetMusic': '乐谱',
        'prevSong': '上一首',
        'nextSong': '下一首',
        
        // 历史和收藏
        'historyPanelTitle': '历史与收藏',
        'recentTab': '最近查看',
        'favoritesTab': '收藏',
        'clearButton': '清空',
        'noRecords': '暂无记录',
        'noFavorites': '暂无收藏',
        
        // 搜索结果
        'searchResults': '搜索结果',
        'noMatchingSongs': '没有找到匹配的歌曲',
        
        // 确认消息
        'confirmClearHistory': '确定要清空最近查看记录吗？',
        
        // 分类名称
        'categories': {
            '进堂咏': '进堂咏',
            '垂怜曲': '垂怜曲',
            '光荣颂': '光荣颂',
            '答唱咏（朱健仁）': '答唱咏（朱健仁）',
            '福音前欢呼': '福音前欢呼',
            '奉献咏': '奉献咏',
            '天主经': '天主经',
            '领主咏': '领主咏',
            '礼成咏': '礼成咏',
            '圣诞': '圣诞',
            '圣神': '圣神'
        },
        
        // 子分类名称
        'subCategories': {
            '通用': '通用',
            '甲年': '甲年',
            '乙年': '乙年',
            '丙年': '丙年'
        },
        
        // 版本名称
        'versions': {
            '原谱': '原谱',
            '贝司': '贝司',
            '吉他': '吉他',
            '备选': '备选'
        },
        
        // 歌曲数量文本
        'songsCount': '首歌曲',
        
        // 涂改相关按钮
        'doodle': '涂改',
        'doodleSave': '保存涂改',
        'doodleClear': '清空涂改',
        'eraser': '橡皮擦',
        'pen': '画笔',
        'penMode': '画笔模式',
        'eraserMode': '橡皮擦模式',
        'selectPreferredVersion': '请选择优先显示版本',
    },
    'en': {
        // 标题和导航
        'mainTitle': 'Vita Plan',
        'weeklyButton': '♪ Weekly Songs',
        'backButton': 'Back',
        'searchPlaceholder': 'Search songs...',
        'preferredVersion': 'Preferred Version: ',
        'updateDate': 'Service Date: ',
        'clearSearch': '×',
        'nightModeTitle': 'Toggle night mode',
        
        // 乐谱查看器
        'loadingText': 'Loading...',
        'versionText': 'Version',
        'sheetMusic': 'Sheet Music',
        'prevSong': 'Prev',
        'nextSong': 'Next',
        
        // 历史和收藏
        'historyPanelTitle': 'History & Favorites',
        'recentTab': 'Recently Viewed',
        'favoritesTab': 'Favorites',
        'clearButton': 'Clear',
        'noRecords': 'No Records',
        'noFavorites': 'No Favorites',
        
        // 搜索结果
        'searchResults': 'Search Results',
        'noMatchingSongs': 'No matching songs found',
        
        // 确认消息
        'confirmClearHistory': 'Clear recently viewed history?',
        
        // 分类名称
        'categories': {
            '进堂咏': 'Entrance',
            '垂怜曲': 'Kyrie',
            '光荣颂': 'Gloria',
            '答唱咏（朱健仁）': 'Responsorial Psalm(Zhu Jianren)',
            '福音前欢呼': 'Gospel Acclamation',
            '奉献咏': 'Offertory',
            '天主经': 'The Lord\'s Prayer',
            '领主咏': 'Communion',
            '礼成咏': 'Recessional',
            '圣诞': 'Christmas',
            '圣神': 'Holy Spirit',
            '备用': 'Reserve',
            '其他': 'Others'
        },
        
        // 子分类名称
        'subCategories': {
            '通用': 'Common',
            '甲年': 'Year A',
            '乙年': 'Year B',
            '丙年': 'Year C'
        },
        
        // 版本名称
        'versions': {
            '原谱': 'Original',
            '贝司': 'Bass',
            '吉他': 'Guitar',
            '备选': 'Reserve'
        },
        
        // 歌曲数量文本
        'songsCount': 'songs',
        
        // 涂改相关按钮
        'doodle': 'Doodle',
        'doodleSave': 'Save',
        'doodleClear': 'Clear',
        'eraser': 'Eraser',
        'pen': 'Pen',
        'penMode': 'Pen Mode',
        'eraserMode': 'Eraser Mode',
        'selectPreferredVersion': 'Select preferred version',
    }
};

// 当前语言
let currentLanguage = 'zh';

// 当前状态
let currentState = {
    currentCategory: null,
    currentSong: null,
    currentPage: 1,
    totalPages: 1,
    currentVersion: "原谱",
    preferredVersion: "原谱",
    availableVersions: [],
    isSearchActive: false,
    lastSearchQuery: "",
    openedFrom: null,
    currentSongList: [], // 用于存储当前显示的歌曲列表
    isSubCategoryView: false, // 标记是否在子分类视图
    parentCategory: null, // 存储父分类名称
    currentSubCategory: null, // 存储当前子分类名称
    v2Score: null,
    v2ImageMode: false
};

// 预加载相关变量
let weeklyPreloadTimer = null;
let weeklySongsPreloaded = false;

// 本地存储管理
const storageManager = {
    // 键名
    keys: {
        recentlyViewed: 'fhj_recently_viewed',
        favorites: 'fhj_favorites'
    },
    
    // 初始化存储
    initialize() {
        // 如果本地存储中没有数据，创建初始结构
        if (!localStorage.getItem(this.keys.recentlyViewed)) {
            localStorage.setItem(this.keys.recentlyViewed, JSON.stringify({
                items: [],
                maxItems: 10
            }));
        }
        
        if (!localStorage.getItem(this.keys.favorites)) {
            localStorage.setItem(this.keys.favorites, JSON.stringify({
                items: []
            }));
        }
        
        // 旧代码已移除 - 不再需要临时收藏迁移逻辑
    },
    
    // 获取最近查看记录
    getRecentlyViewed() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.recentlyViewed));
        } catch (e) {
            console.error('获取最近查看记录失败', e);
            return { items: [], maxItems: 10 };
        }
    },
    
    // 添加最近查看记录
    addToRecentlyViewed(song, category) {
        try {
            const recentlyViewed = this.getRecentlyViewed();
            
            // 检查是否已存在，如果存在则删除旧记录
            const existingIndex = recentlyViewed.items.findIndex(
                item => item.id === song.id && item.category === category
            );
            
            if (existingIndex !== -1) {
                recentlyViewed.items.splice(existingIndex, 1);
            }
            
            // 添加新记录到开头
            recentlyViewed.items.unshift({
                id: song.id,
                title: song.title,
                category: category,
                timestamp: Date.now()
            });
            
            // 如果超过最大数量，删除最旧的
            if (recentlyViewed.items.length > recentlyViewed.maxItems) {
                recentlyViewed.items.pop();
            }
            
            // 保存到本地存储
            localStorage.setItem(this.keys.recentlyViewed, JSON.stringify(recentlyViewed));
            return true;
        } catch (e) {
            console.error('添加最近查看记录失败', e);
            return false;
        }
    },
    
    // 清空最近查看记录
    clearRecentlyViewed() {
        try {
            localStorage.setItem(this.keys.recentlyViewed, JSON.stringify({
                items: [],
                maxItems: 10
            }));
            return true;
        } catch (e) {
            console.error('清空最近查看记录失败', e);
            return false;
        }
    },
    
    // 获取收藏
    getFavorites() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.favorites));
        } catch (e) {
            console.error('获取收藏失败', e);
            return { items: [] };
        }
    },
    
    // 添加/移除收藏
    toggleFavorite(song, category) {
        try {
            const favorites = this.getFavorites();
            
            // 检查是否已经收藏
            const existingIndex = favorites.items.findIndex(
                item => item.id === song.id && item.category === category
            );
            
            // 如果已存在，则移除
            if (existingIndex !== -1) {
                favorites.items.splice(existingIndex, 1);
                localStorage.setItem(this.keys.favorites, JSON.stringify(favorites));
                return false; // 返回false表示已取消收藏
            }
            
            // 如果不存在，添加到收藏
            favorites.items.push({
                id: song.id,
                title: song.title,
                category: category,
                timestamp: Date.now()
            });
            
            // 保存到本地存储
            localStorage.setItem(this.keys.favorites, JSON.stringify(favorites));
            return true; // 返回true表示已添加收藏
        } catch (e) {
            console.error('切换收藏状态失败', e);
            return null;
        }
    },
    
    // 清空收藏
    clearFavorites() {
        try {
            localStorage.setItem(this.keys.favorites, JSON.stringify({
                items: []
            }));
            return true;
        } catch (e) {
            console.error('清空收藏失败', e);
            return false;
        }
    },
    
    // 检查是否已收藏
    isFavorite(songId, category) {
        try {
            const favorites = this.getFavorites();
            return favorites.items.some(
                item => item.id === songId && item.category === category
            );
        } catch (e) {
            console.error('检查收藏状态失败', e);
            return false;
        }
    }
};

// DOM元素
const mainView = document.getElementById('main-view');
const categoryView = document.getElementById('category-view');
const weeklyView = document.getElementById('weekly-view');
const viewerView = document.getElementById('viewer-view');
const viewerContent = document.getElementById('viewerContent');
const categoriesContainer = document.getElementById('categoriesContainer');
const categoryTitle = document.getElementById('categoryTitle');
const weeklyTitle = document.getElementById('weeklyTitle');
const updateDate = document.getElementById('updateDate');
const songsContainer = document.getElementById('songsContainer');
const weeklySongsContainer = document.getElementById('weeklySongsContainer');
const backButton = document.getElementById('backButton');
const backButtonWeekly = document.getElementById('backButtonWeekly');
const closeViewerButton = document.getElementById('close-viewer');
const sheetImage = document.getElementById('sheet-image');
const prevPageButton = document.getElementById('prev-page');
const nextPageButton = document.getElementById('next-page');
const pageIndicator = document.getElementById('page-indicator');
const versionButtonsContainer = document.getElementById('versionButtons');
const versionToggleButton = document.getElementById('versionToggleButton');
const versionButtonText = document.getElementById('versionButtonText');
const versionPreferenceContainer = document.getElementById('versionPreference');
const weeklyButton = document.getElementById('weeklyButton');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingIndicator = document.getElementById('loadingIndicator');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const searchResultsList = document.getElementById('searchResultsList');
const clearSearchButton = document.getElementById('clearSearch');
const favoriteButton = document.getElementById('favoriteButton');
const viewerBreadcrumb = document.getElementById('viewer-breadcrumb');
const recentlyViewedContainer = document.getElementById('recentlyViewedContainer');
const recentlyViewedList = document.getElementById('recentlyViewedList');
const favoritesList = document.getElementById('favoritesList');
const clearRecentlyViewed = document.getElementById('clearRecentlyViewed');
const clearFavorites = document.getElementById('clearFavorites');
const historyButton = document.getElementById('historyButton');
const nightModeButton = document.getElementById('nightModeButton');
const historyPanel = document.getElementById('historyPanel');
const historyPanelClose = document.getElementById('historyPanelClose');
const recentTab = document.getElementById('recentTab');
const favoritesTab = document.getElementById('favoritesTab');
const recentPanel = document.getElementById('recentPanel');
const favoritesPanel = document.getElementById('favoritesPanel');
let historyPanelBaseState = null;

function openHistoryPanel() {
    if (historyPanel.classList.contains('show')) return;
    historyPanelBaseState = history.state;
    const base = Object.assign({}, history.state || {});
    history.pushState(Object.assign(base, {
        v2: true,
        view: 'history',
        vpHistoryPanel: true,
        depth: (typeof base.depth === 'number' ? base.depth : 0) + 1
    }), '', location.href);
    historyPanel.classList.add('show');
    renderRecentlyViewed();
    renderFavorites();
}

function closeHistoryPanel(goBack) {
    const panelState = !!(history.state && history.state.vpHistoryPanel);
    historyPanel.classList.remove('show');
    if (goBack && panelState) history.back();
}

function releaseHistoryPanelState() {
    if (history.state && history.state.vpHistoryPanel) {
        try { history.replaceState(historyPanelBaseState, '', location.href); } catch (e) {}
    }
}

const prevSongButton = document.getElementById('prev-song');
const nextSongButton = document.getElementById('next-song');

/* 轻触反馈：点按控件/卡片时轻微振动；不支持或被权限拒绝时静默忽略 */
function setupHaptics() {
    if (!('vibrate' in navigator)) return;
    const selector = 'a,button,[role="button"],input,select,textarea,label,' +
        '.category-card,.song-item,.song-nav,.dash-card,.history-item,.history-tab,.version-option,' +
        '.clear-search,.page-nav';
    let lastAt = 0;
    document.addEventListener('click', function (e) {
        const node = e.target;
        if (!node || !node.closest) return;
        const hit = node.closest(selector);
        if (!hit || hit.disabled || hit.closest('[data-no-haptic]')) return;
        const now = Date.now();
        if (now - lastAt < 60) return;
        lastAt = now;
        try { navigator.vibrate(8); } catch (err) {}
    }, true);
}

/* ---------- 夜间模式（右下角按钮；只在非看谱时可见可用） ---------- */
const NIGHT_MODE_KEY = 'vp_night_mode';

function nightModeEnabled() {
    return !!(document.documentElement.classList.contains('night-mode') ||
        document.body.classList.contains('night-mode'));
}

function updateNightModeButton() {
    if (!nightModeButton) return;
    const on = nightModeEnabled();
    const title = t('nightModeTitle');
    nightModeButton.title = title;
    nightModeButton.setAttribute('aria-label', title);
    nightModeButton.setAttribute('aria-pressed', on ? 'true' : 'false');
}

function applyNightMode(on, persist) {
    on = !!on;
    const root = document.documentElement;
    const body = document.body;
    if (on) {
        root.classList.add('night-mode');
        if (body) body.classList.add('night-mode');
    } else {
        root.classList.remove('night-mode');
        if (body) body.classList.remove('night-mode');
    }
    root.setAttribute('data-night', on ? '1' : '0');
    updateNightModeButton();
    if (persist) {
        try { localStorage.setItem(NIGHT_MODE_KEY, on ? '1' : '0'); } catch (e) {}
    }
}

function scoreViewerIsOpen() {
    return !!(viewerView && viewerView.style.display === 'flex');
}

/* 看谱时按钮不可见也不可用；关闭查看器（含淡出结束）后恢复。 */
function syncNightModeVisibility() {
    if (!nightModeButton) return;
    const viewing = scoreViewerIsOpen();
    nightModeButton.hidden = viewing;
    if (viewing) nightModeButton.setAttribute('aria-hidden', 'true');
    else nightModeButton.removeAttribute('aria-hidden');
}

function initNightMode() {
    if (!nightModeButton) return;
    let saved = false;
    try { saved = localStorage.getItem(NIGHT_MODE_KEY) === '1'; } catch (e) {}
    /* boot-theme.js 已在首屏前套用；这里再同步一次，保证 html/body class 与按钮状态一致 */
    applyNightMode(saved || nightModeEnabled(), false);
    nightModeButton.addEventListener('click', function (e) {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        if (scoreViewerIsOpen()) return;
        applyNightMode(!nightModeEnabled(), true);
    });
    syncNightModeVisibility();
}

// 初始化应用
function initApp() {
    // 初始添加一个历史记录
    history.replaceState(null, null);
    
    // 初始化本地存储
    storageManager.initialize();
    
    // 初始化主题设置
    initTheme();
    
    // 初始化夜间模式（按钮点击 + 持久化设置）
    initNightMode();

    // 注意：initLanguage 现在会在数据加载完成后调用
    initLanguage();
    
    renderCategories();
    try {
        const wb = document.getElementById('weeklyButton');
        if (wb && window.VP2UI) wb.href = VP2UI.basePath() + 'weekly';
    } catch (e) {}
    renderVersionPreference();
    setupEventListeners();
    setupHaptics();
    setupSearchFunction();
    
    // 渲染最近查看和收藏
    renderRecentlyViewed();
    renderFavorites();
    
    loadingOverlay.style.display = 'none';
    loadingIndicator.style.display = 'none';
    
    // 更新首页本周歌曲按钮的日期
    document.getElementById('weeklyButtonDate').textContent = 
        `${t('updateDate')}${songsData.weeklySongs.updateDate}`;
    
    if (!isV2DeepLink()) showVersionModal();
}

/* ---- 统一的视图/历史导航：网址与视图始终一致（tech debt #1） ---- */
let v2SyncingFromUrl = false;

function v2BasePath() {
    try { return (window.VP2UI && VP2UI.basePath) ? VP2UI.basePath() : '/'; }
    catch (e) { return '/'; }
}
function v2Depth() {
    try { return (history.state && typeof history.state.depth === 'number') ? history.state.depth : 0; }
    catch (e) { return 0; }
}
/* 连点页内返回时只允许一个 history.back() 在途；第二次点击排队，
   等 popstate 后再退一层（已在首页则不再退，避免退站）。 */
let v2BackInFlight = false;
let v2BackQueued = false;
let v2BackRetried = false;
let v2BackTimer = 0;
function v2HistoryBack() {
    if (v2BackInFlight) { v2BackQueued = true; return false; }
    if (v2Depth() <= 0) return false;
    const href = location.href;
    const depth = v2Depth();
    v2BackInFlight = true;
    history.back();
    /* 旧版本 iframe 条目可能吃掉一次 history.back 而不触发 popstate。
       若 1.2s 后网址/层级完全没变，自动重试一次；仍失败则释放锁。 */
    v2BackTimer = setTimeout(function () {
        v2BackTimer = 0;
        if (!v2BackInFlight) return;
        const unchanged = location.href === href && v2Depth() === depth;
        v2BackInFlight = false;
        if (unchanged && !v2BackRetried) {
            v2BackRetried = true;
            v2HistoryBack();
            return;
        }
        v2BackRetried = false;
        if (v2BackQueued) { v2BackQueued = false; v2HistoryBack(); }
    }, 1200);
    return true;
}
function v2BackLanded() {
    if (v2BackTimer) { clearTimeout(v2BackTimer); v2BackTimer = 0; }
    v2BackInFlight = false;
    v2BackRetried = false;
    const queued = v2BackQueued;
    v2BackQueued = false;
    syncViewFromUrl();
    if (queued && v2Depth() > 0) v2HistoryBack();
}
function v2Push(url, view) {
    history.pushState({v2: true, view: view, depth: v2Depth() + 1}, '', url);
}
function v2Replace(url, view) {
    history.replaceState({v2: true, view: view, depth: v2Depth()}, '', url);
}
let v2ViewerScrollY = 0, v2ViewerScrollLocked = false;
let v2ViewerRestoreY = null, v2ViewerRestoreTimer = 0;
/* 查看器打开时锁住背后的曲目列表。iOS Safari 会把固定层上的滑动手势交给背后
   可滚动的文档，导致第一下只滚背景、第二下才滚谱面；body 固定 + html 隐藏
   溢出可让所有滑动都落在 .viewer-content 里。关闭时恢复原来的列表位置。 */
function setViewerScrollLock(lock) {
    lock = !!lock;
    if (lock === v2ViewerScrollLocked) return;
    v2ViewerScrollLocked = lock;
    if (lock) {
        v2ViewerRestoreY = null;   /* 重新进谱：取消尚未执行的恢复 */
        if (v2ViewerRestoreTimer){ clearTimeout(v2ViewerRestoreTimer); v2ViewerRestoreTimer = 0; }
        v2ViewerScrollY = window.scrollY || 0;
        document.documentElement.classList.add('v2-viewer-open');
        document.body.classList.add('v2-viewer-open');
        document.body.style.top = `-${v2ViewerScrollY}px`;
    } else {
        v2ViewerRestoreY = v2ViewerScrollY;
        document.documentElement.classList.remove('v2-viewer-open');
        document.body.classList.remove('v2-viewer-open');
        document.body.style.top = '';
    }
}
/* 关闭查看器后，等目标列表/路由渲染完再恢复位置。
   关闭会触发 history.back→popstate→showCategory（其内有 scrollTo(0,0)），
   恢复放在 syncViewFromUrl 末尾；WebKit 还会在 popstate 处理完后执行浏览器
   自己的 history 滚动恢复，所以同一事件循环末尾再补一次（不是延时抢时序）。 */
function restoreViewerScroll() {
    if (v2ViewerRestoreY === null) return;
    window.scrollTo(0, v2ViewerRestoreY);
    if (v2ViewerRestoreTimer) clearTimeout(v2ViewerRestoreTimer);
    v2ViewerRestoreTimer = setTimeout(function(){
        v2ViewerRestoreTimer = 0;
        const y = v2ViewerRestoreY;
        v2ViewerRestoreY = null;
        if (y !== null) window.scrollTo(0, y);
    }, 0);
}
function v2CloseViewerUI() {
    stopDoodleIfActive();
    if (window.VP2UI) VP2UI.leave();
    setViewerScrollLock(false);
    hideViewerAnimated();
    doodleCanvas.style.display = 'none';
    loadingOverlay.style.display = 'none';
    loadingIndicator.style.display = 'none';
    cancelWeeklyPreloadTimer();
}

/* ---------- 查看器开关 / 切歌的轻量过渡 ---------- */
let viewerOpenTimer = 0;
let viewerCloseTimer = 0;
let scoreSwitchTimer = 0;
let pendingScoreSwitchDir = 0;

function viewerReduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function showViewerAnimated() {
    if (viewerCloseTimer) {
        clearTimeout(viewerCloseTimer);
        viewerCloseTimer = 0;
    }
    viewerView.classList.remove('viewer-closing');
    viewerView.style.display = 'flex';
    syncNightModeVisibility();
    viewerView.classList.remove('viewer-opening');
    if (!viewerReduceMotion()) {
        void viewerView.offsetWidth;
        viewerView.classList.add('viewer-opening');
        if (viewerOpenTimer) clearTimeout(viewerOpenTimer);
        viewerOpenTimer = setTimeout(function () {
            viewerOpenTimer = 0;
            viewerView.classList.remove('viewer-opening');
        }, 280);
    }
}

function hideViewerAnimated(immediate) {
    if (viewerOpenTimer) {
        clearTimeout(viewerOpenTimer);
        viewerOpenTimer = 0;
    }
    viewerView.classList.remove('viewer-opening');
    if (immediate || viewerReduceMotion() || !viewerView.style.display ||
        viewerView.style.display === 'none') {
        if (viewerCloseTimer) {
            clearTimeout(viewerCloseTimer);
            viewerCloseTimer = 0;
        }
        viewerView.classList.remove('viewer-closing');
        viewerView.style.display = 'none';
        syncNightModeVisibility();
        return;
    }
    if (viewerView.classList.contains('viewer-closing')) return;
    viewerView.classList.add('viewer-closing');
    viewerCloseTimer = setTimeout(function () {
        viewerCloseTimer = 0;
        viewerView.classList.remove('viewer-closing');
        viewerView.style.display = 'none';
        syncNightModeVisibility();
    }, 210);
}

function animateScoreSwitch(dir) {
    if (viewerReduceMotion()) return;
    const el = document.querySelector('.viewer-content');
    if (!el) return;
    el.classList.remove('score-switch-next', 'score-switch-prev');
    void el.offsetWidth;
    el.classList.add(dir < 0 ? 'score-switch-prev' : 'score-switch-next');
    if (scoreSwitchTimer) clearTimeout(scoreSwitchTimer);
    scoreSwitchTimer = setTimeout(function () {
        scoreSwitchTimer = 0;
        el.classList.remove('score-switch-next', 'score-switch-prev');
    }, 300);
}

let homeCardsExitTimer = 0;

function s12CardAnimationEnabled() {
    return document.body.classList.contains('scheme-s12') &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function cancelHomeCardsOut() {
    if (homeCardsExitTimer) {
        clearTimeout(homeCardsExitTimer);
        homeCardsExitTimer = 0;
    }
    document.body.classList.remove('s12-home-exiting');
}

function animateHomeCardsOut(done) {
    if (!s12CardAnimationEnabled() || mainView.style.display === 'none') {
        done();
        return;
    }
    if (homeCardsExitTimer) {
        cancelHomeCardsOut();
        done();
        return;
    }
    document.body.classList.add('s12-home-exiting');
    homeCardsExitTimer = setTimeout(function () {
        homeCardsExitTimer = 0;
        done();
        document.body.classList.remove('s12-home-exiting');
    }, 170);
}

function animateHomeCardsIn() {
    if (!s12CardAnimationEnabled()) return;
    cancelHomeCardsOut();
    document.body.classList.remove('s12-home-entering');
    void document.body.offsetWidth;
    document.body.classList.add('s12-home-entering');
    setTimeout(function () {
        document.body.classList.remove('s12-home-entering');
    }, 520);
}

function animatePageIn(el) {
    if (!s12CardAnimationEnabled() || !el) return;
    el.classList.remove('page-entering');
    void el.offsetWidth;
    el.classList.add('page-entering');
    setTimeout(function () { el.classList.remove('page-entering'); }, 420);
}

function showHomeView() {
    cancelHomeCardsOut();
    var wasHidden = mainView.style.display === 'none';
    v2CloseViewerUI();
    categoryView.style.display = 'none';
    weeklyView.style.display = 'none';
    mainView.style.display = 'block';
    historyButton.style.display = 'flex';
    document.getElementById('languageButton').style.display = 'flex';
    if (wasHidden) animateHomeCardsIn();
    if (document.body.classList.contains('christmas-theme')) showChristmasDecorations();
    currentState.openedFrom = null;
    currentState.isSearchActive = false;
    currentState.isSubCategoryView = false;
    currentState.parentCategory = null;
    currentState.currentSubCategory = null;
    document.title = '复活计划乐队';
    restoreViewerScroll();
}
/* 页内返回：优先用浏览器 back 收回本 app 推入的历史；深链进入则 replace 回首頁 */
function goHome() {
    if (v2Depth() > 0) { v2HistoryBack(); return; }
    v2Replace(v2BasePath(), 'home');
    showHomeView();
}
function syncViewFromUrl() {
    /* 深链锚点：后退到最初条目时改写成首页，不按深链网址重开同一视图 */
    try {
        if (history.state && history.state.view === 'anchor') {
            v2Replace(v2BasePath(), 'home');
            showHomeView();
            restoreViewerScroll();
            return;
        }
    } catch (e) {}
    v2SyncingFromUrl = true;
    try {
        v2CloseViewerUI();
        const handled = (window.VP2UI && VP2UI.handleRoute) ? VP2UI.handleRoute(songsData) : false;
        if (!handled) showHomeView();
    } catch (e) {
        showHomeView();
    } finally {
        v2SyncingFromUrl = false;
        restoreViewerScroll();
    }
}

function isV2DeepLink() {
    try {
        let p = location.pathname;
        const b = window.VP2UI ? VP2UI.basePath() : '/';
        if (p.indexOf(b) === 0) p = p.slice(b.length);
        p = p.replace(/^\/+|\/+$/g, '');
        return p.split('/').filter(Boolean).length > 0;
    } catch (e) { return false; }
}

// 站点主题：默认 / 圆笺 / 圣诞（新，以圆笺为基） / 圣诞经典（旧深绿红卡）
// 切换只改 body class；新圣诞与圆笺共用 theme-s12.css，经典圣诞只带 christmas-theme。
const SCHEME_CLASSES = ['scheme-s12'];

function clearSchemeTheme() {
    document.body.classList.remove('scheme-theme');
    for (let i = 0; i < SCHEME_CLASSES.length; i++) document.body.classList.remove(SCHEME_CLASSES[i]);
    for (let i = 1; i <= 20; i++) document.body.classList.remove('scheme-s' + i);
}

function applySchemeTheme(scheme) {
    document.body.classList.remove('christmas-theme', 'magazine-theme', 'warm-theme',
        'serene-theme', 'editorial-theme', 'amber-theme', 'qinglan-theme');
    clearSchemeTheme();
    removeChristmasDecorations();
    document.body.classList.add('scheme-theme', scheme || 'scheme-s12');
    document.body.dataset.siteTheme = 'scheme';
    return scheme || 'scheme-s12';
}

function applySiteTheme(theme) {
    const normalized = (theme === 'christmas' || theme === 'christmas-classic') ? theme : 'default';
    clearSchemeTheme();
    document.body.classList.remove('christmas-theme', 'magazine-theme', 'warm-theme',
        'serene-theme', 'editorial-theme', 'amber-theme', 'qinglan-theme',
        'christmas-decor-hidden');
    if (normalized === 'christmas') {
        // 新圣诞以圆笺为基：保留 scheme-theme/scheme-s12，再叠加 christmas-theme。
        document.body.classList.add('scheme-theme', 'scheme-s12', 'christmas-theme');
    } else if (normalized === 'christmas-classic') {
        // 经典圣诞：旧版深绿底红卡，只带 christmas-theme，不叠加圆笺。
        document.body.classList.add('christmas-theme');
    }
    if (normalized === 'default') {
        removeChristmasDecorations();
    } else if (!document.querySelector('.christmas-decoration') &&
               !document.querySelector('.snowflake-container')) {
        // 重复调用时不要叠加装饰或第二个雪花 interval
        addChristmasDecorations();
    }
    if (normalized !== 'default') showChristmasDecorations();
    document.body.dataset.siteTheme = normalized;
    return normalized;
}

// 初始化主题设置
// ?theme=s12 圆笺；?theme=christmas|1 新圣诞；?theme=classic|2 经典圣诞；?theme=default|0 关闭。
// 无参数时沿用 HTML body 上的主题类（后台选择的结果）。
function initTheme() {
    const urlParams = new URLSearchParams(window.location.search);
    const themeParam = (urlParams.get('theme') || '').toLowerCase();
    if (themeParam === 's12') {
        applySchemeTheme('scheme-s12');
        return;
    }
    let theme;
    if (themeParam === '1' || themeParam === 'christmas') theme = 'christmas';
    else if (themeParam === '2' || themeParam === 'classic' || themeParam === 'christmas-classic') theme = 'christmas-classic';
    else if (themeParam === '0' || themeParam === 'default' || themeParam === 'off') theme = 'default';
    // 新圣诞同时带 scheme-s12，经典圣诞只带 christmas-theme；先判圣诞再判圆笺
    else if (document.body.classList.contains('christmas-theme')) {
        theme = document.body.classList.contains('scheme-s12') ? 'christmas' : 'christmas-classic';
    }
    else if (document.body.classList.contains('scheme-s12')) {
        applySchemeTheme('scheme-s12');
        return;
    }
    else theme = 'default';
    applySiteTheme(theme);
}

// 聖誕裝飾全部用 inline SVG：舊 Windows（Win10 1511 的 Segoe UI Emoji）缺部分 emoji 字形，
// 且 EdgeHTML 13 與 Chrome 共用系統字型；SVG 不依賴字型。
const CHRISTMAS_SANTA_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<ellipse cx="32" cy="35" rx="16" ry="14" fill="#f2c9a0"></ellipse>' +
    '<path d="M16 37 C17 51 24 58 32 58 C40 58 47 51 48 37 C43 41 39 42 32 42 C25 42 21 41 16 37 Z" fill="#ffffff" stroke="#d8c8b0" stroke-width="1"></path>' +
    '<path d="M32 41 C27 37 21 38 18 42 C23 45 29 45 32 42 Z" fill="#ffffff"></path>' +
    '<path d="M32 41 C37 37 43 38 46 42 C41 45 35 45 32 42 Z" fill="#ffffff"></path>' +
    '<circle cx="25" cy="32" r="2.1" fill="#2b1d12"></circle>' +
    '<circle cx="39" cy="32" r="2.1" fill="#2b1d12"></circle>' +
    '<circle cx="32" cy="38" r="3" fill="#e58f7a"></circle>' +
    '<path d="M14 25 C17 11 35 4 48 12 C44 15 40 20 39 25 Z" fill="#c62828"></path>' +
    '<path d="M12 23 C22 17 42 16 52 24 C50 29 16 30 12 23 Z" fill="#ffffff" stroke="#d8c8b0" stroke-width="1"></path>' +
    '<circle cx="49" cy="11" r="5" fill="#ffffff" stroke="#d8c8b0" stroke-width="1"></circle>' +
    '</svg>';

const CHRISTMAS_DEER_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<g fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M22 25 C18 20 14 16 15 8"></path>' +
    '<path d="M19 19 C15 17 11 16 8 13"></path>' +
    '<path d="M16 11 C19 11 21 9 22 6"></path>' +
    '<path d="M42 25 C46 20 50 16 49 8"></path>' +
    '<path d="M45 19 C49 17 53 16 56 13"></path>' +
    '<path d="M48 11 C45 11 43 9 42 6"></path>' +
    '</g>' +
    '<ellipse cx="14" cy="30" rx="6" ry="3.2" fill="#a86a33" transform="rotate(-25 14 30)"></ellipse>' +
    '<ellipse cx="50" cy="30" rx="6" ry="3.2" fill="#a86a33" transform="rotate(25 50 30)"></ellipse>' +
    '<ellipse cx="32" cy="35" rx="16" ry="14" fill="#b9793f"></ellipse>' +
    '<ellipse cx="32" cy="43" rx="10" ry="7" fill="#e8c39e"></ellipse>' +
    '<circle cx="25" cy="33" r="2.2" fill="#2b1d12"></circle>' +
    '<circle cx="39" cy="33" r="2.2" fill="#2b1d12"></circle>' +
    '<circle cx="25.6" cy="32.4" r="0.8" fill="#ffffff"></circle>' +
    '<circle cx="39.6" cy="32.4" r="0.8" fill="#ffffff"></circle>' +
    '<circle cx="32" cy="41" r="3.2" fill="#c8322e"></circle>' +
    '</svg>';

const CHRISTMAS_GIFT_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<rect x="11" y="29" width="42" height="27" rx="2" fill="#c62828"></rect>' +
    '<rect x="11" y="29" width="42" height="5" fill="#a81f1f"></rect>' +
    '<rect x="8" y="22" width="48" height="10" rx="2" fill="#d93b3b"></rect>' +
    '<rect x="29" y="22" width="6" height="34" fill="#e8b54b"></rect>' +
    '<path d="M32 22 C24 20 18 15 20 10 C22 6 29 9 32 22 Z" fill="#e8b54b"></path>' +
    '<path d="M32 22 C40 20 46 15 44 10 C42 6 35 9 32 22 Z" fill="#e8b54b"></path>' +
    '<circle cx="32" cy="21" r="3" fill="#f5cd6f"></circle>' +
    '</svg>';

const CHRISTMAS_SNOWMAN_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<circle cx="32" cy="44" r="17" fill="#ffffff" stroke="#d7d2c6" stroke-width="1.5"></circle>' +
    '<circle cx="32" cy="24" r="12" fill="#ffffff" stroke="#d7d2c6" stroke-width="1.5"></circle>' +
    '<rect x="22" y="7" width="20" height="11" rx="1.5" fill="#2b2b2b"></rect>' +
    '<rect x="17" y="16" width="30" height="4.5" rx="2" fill="#2b2b2b"></rect>' +
    '<circle cx="27.5" cy="21" r="1.6" fill="#2b2b2b"></circle>' +
    '<circle cx="36.5" cy="21" r="1.6" fill="#2b2b2b"></circle>' +
    '<path d="M32 24 L43 27 L32 29 Z" fill="#e8842c"></path>' +
    '<circle cx="32" cy="39" r="1.8" fill="#2b2b2b"></circle>' +
    '<circle cx="32" cy="46" r="1.8" fill="#2b2b2b"></circle>' +
    '<circle cx="32" cy="53" r="1.8" fill="#2b2b2b"></circle>' +
    '<path d="M20 32 C26 36 38 36 45 31 L46 36 C38 41 26 41 19 37 Z" fill="#c62828"></path>' +
    '<path d="M38 37 L41 49 L46 48 L43 36 Z" fill="#c62828"></path>' +
    '</svg>';

const CHRISTMAS_TREE_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<rect x="29" y="52" width="6" height="8" rx="1.5" fill="#8a5a2b"></rect>' +
    '<path d="M32 6 L20 22 H27 L15 39 H25 L11 54 H53 L39 39 H49 L37 22 H44 Z" fill="#2f7d4a"></path>' +
    '<path d="M32 6 L20 22 H27 L15 39 H25 L11 54 H32 Z" fill="#3f9960" opacity=".5"></path>' +
    '<path d="M32 1 L34.1 5.2 L38.8 5.9 L35.4 9.2 L36.2 13.9 L32 11.7 L27.8 13.9 L28.6 9.2 L25.2 5.9 L29.9 5.2 Z" fill="#e8b54b"></path>' +
    '<circle cx="27" cy="22" r="2" fill="#c8322e"></circle>' +
    '<circle cx="38" cy="30" r="2" fill="#e8b54b"></circle>' +
    '<circle cx="24" cy="39" r="2" fill="#e8b54b"></circle>' +
    '<circle cx="41" cy="46" r="2" fill="#c8322e"></circle>' +
    '</svg>';

const CHRISTMAS_SNOWFLAKE_SVGS = [
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"></path><path d="M12 5l-2-2M12 5l2-2M12 19l-2 2M12 19l2 2M4.9 9.3L2 9M4.9 9.3l.2-2.9M19.1 14.7l2.9.3M19.1 14.7l-.2 2.9M19.1 9.3l2.9-.3M19.1 9.3l-.2-2.9M4.9 14.7L2 15M4.9 14.7l.2 2.9"></path></g></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><path d="M11 2h2v4.2l2.4-1.4 1 1.7L13 8.6v2.2l3.8-2.2 1 1.7L13 13v2.3l4.7-2.7 1 1.7L13 17v4.5h-2V17l-5.7-3.3 1-1.7L11 15.3V13L6.2 10.3l1-1.7L11 10.8V8.6L6.6 6.5l1-1.7L11 6.2V2z"></path></g></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"></path></g><circle cx="12" cy="12" r="2.2" fill="currentColor"></circle></svg>'
];

// 添加圣诞装饰
function addChristmasDecorations() {
    // 添加圣诞装饰元素
    const decorations = [
        { svg: CHRISTMAS_SANTA_SVG, position: 'top-left' },
        { svg: CHRISTMAS_DEER_SVG, position: 'top-right' },
        { svg: CHRISTMAS_GIFT_SVG, position: 'bottom-left' },
        { svg: CHRISTMAS_SNOWMAN_SVG, position: 'bottom-right' }
    ];
    
    decorations.forEach((decoration, index) => {
        const decorElement = document.createElement('div');
        decorElement.className = 'christmas-decoration deco-' + decoration.position;
        decorElement.innerHTML = decoration.svg;
        decorElement.style.cssText = `
            position: fixed;
            font-size: 3rem;
            z-index: 90;
            pointer-events: none;
            animation: float 3s ease-in-out infinite;
            animation-delay: ${index * 0.5}s;
        `;
        
        switch (decoration.position) {
            case 'top-left':
                decorElement.style.top = '80px';
                decorElement.style.left = '80px';
                break;
            case 'top-right':
                decorElement.style.top = '80px';
                decorElement.style.right = '80px';
                break;
            case 'bottom-left':
                decorElement.style.bottom = '80px';
                decorElement.style.left = '80px';
                break;
            case 'bottom-right':
                decorElement.style.bottom = '80px';
                decorElement.style.right = '80px';
                break;
        }
        
        document.body.appendChild(decorElement);
    });
    
    // 确保标题有圣诞树装饰
    ensureChristmasTrees();
    
    // 添加独立雪花
    addSnowflakes();
}

// 确保标题有圣诞树装饰
function ensureChristmasTrees() {
    const mainTitle = document.querySelector('.main-title');
    if (mainTitle && !mainTitle.querySelector('.christmas-tree-left')) {
        // 如果还没有圣诞树，添加它们
        const leftTree = document.createElement('span');
        leftTree.className = 'christmas-tree-left';
        leftTree.innerHTML = CHRISTMAS_TREE_SVG;
        
        const rightTree = document.createElement('span');
        rightTree.className = 'christmas-tree-right';
        rightTree.innerHTML = CHRISTMAS_TREE_SVG;
        
        // 获取当前标题文本
        const titleText = mainTitle.textContent || t('mainTitle');
        
        // 清空标题内容并重新构建
        mainTitle.innerHTML = '';
        mainTitle.appendChild(leftTree);
        mainTitle.appendChild(document.createTextNode(titleText));
        mainTitle.appendChild(rightTree);
    }
}

// 重新设计的动态下雪系统
let snowflakeInterval;

function addSnowflakes() {
    const snowflakes = CHRISTMAS_SNOWFLAKE_SVGS;
    const snowflakeContainer = document.createElement('div');
    snowflakeContainer.className = 'snowflake-container';
    document.body.appendChild(snowflakeContainer);
    
    // 开始动态生成雪花
    snowflakeInterval = setInterval(() => {
        createSnowflake(snowflakeContainer, snowflakes);
    }, 200); // 每200ms生成一个雪花
}

function createSnowflake(container, snowflakes) {
    const snowflake = document.createElement('div');
    snowflake.className = 'snowflake';
    snowflake.innerHTML = snowflakes[Math.floor(Math.random() * snowflakes.length)];
    
    // 随机大小 (6px - 14px)
    const size = Math.random() * 8 + 6;
    snowflake.style.fontSize = size + 'px';
    
    // 随机起始位置 (屏幕顶部)
    snowflake.style.left = Math.random() * 120 - 10 + '%'; // -10%到110%
    snowflake.style.top = '-10px';
    
    // 随机动画时长 (4s - 12s)
    const duration = Math.random() * 8 + 4;
    snowflake.style.animationDuration = duration + 's';
    
    // 随机水平漂移
    const driftX = (Math.random() - 0.5) * 100; // -50px到50px
    snowflake.style.setProperty('--drift-x', driftX + 'px');
    
    // 随机旋转
    const rotation = Math.random() * 360;
    snowflake.style.setProperty('--rotation', rotation + 'deg');
    
    container.appendChild(snowflake);
    
    // 动画结束后移除雪花
    setTimeout(() => {
        if (snowflake.parentNode) {
            snowflake.parentNode.removeChild(snowflake);
        }
    }, duration * 1000);
}

// 隐藏圣诞装饰（在查看乐谱时）
function hideChristmasDecorations() {
    document.body.classList.add('christmas-decor-hidden');
    const decorations = document.querySelectorAll('.christmas-decoration');
    decorations.forEach(decor => {
        decor.style.display = 'none';
    });
    
    // 停止动态生成雪花
    if (snowflakeInterval) {
        clearInterval(snowflakeInterval);
        snowflakeInterval = null;
    }
    
    // 隐藏雪花
    const snowflakeContainer = document.querySelector('.snowflake-container');
    if (snowflakeContainer) {
        snowflakeContainer.style.display = 'none';
    }
}

// 显示圣诞装饰（离开乐谱查看时）
function showChristmasDecorations() {
    document.body.classList.remove('christmas-decor-hidden');
    const decorations = document.querySelectorAll('.christmas-decoration');
    decorations.forEach(decor => {
        decor.style.display = 'block';
    });
    
    // 重新开始动态生成雪花
    const snowflakeContainer = document.querySelector('.snowflake-container');
    if (snowflakeContainer && !snowflakeInterval) {
        const snowflakes = CHRISTMAS_SNOWFLAKE_SVGS;
        snowflakeInterval = setInterval(() => {
            createSnowflake(snowflakeContainer, snowflakes);
        }, 200);
    }
    
    // 显示雪花
    if (snowflakeContainer) {
        snowflakeContainer.style.display = 'block';
    }
}

// 移除圣诞装饰
function removeChristmasDecorations() {
    document.body.classList.remove('christmas-decor-hidden');
    const decorations = document.querySelectorAll('.christmas-decoration');
    decorations.forEach(decor => decor.remove());
    
    // 移除标题中的圣诞树
    const mainTitle = document.querySelector('.main-title');
    if (mainTitle) {
        // 获取纯文本内容（不包含圣诞树）
        const titleText = mainTitle.textContent || t('mainTitle');
        // 移除所有圣诞树元素，只保留文本
        const treeElements = mainTitle.querySelectorAll('.christmas-tree-left, .christmas-tree-right');
        treeElements.forEach(element => element.remove());
        // 确保标题只包含文本
        if (!mainTitle.textContent.trim()) {
            mainTitle.textContent = titleText;
        }
    }
    
    // 停止动态生成雪花
    if (snowflakeInterval) {
        clearInterval(snowflakeInterval);
        snowflakeInterval = null;
    }
    
    // 移除雪花容器
    const snowflakeContainer = document.querySelector('.snowflake-container');
    if (snowflakeContainer) {
        snowflakeContainer.remove();
    }
}

// 初始化语言设置
function initLanguage() {
    // 尝试从本地存储加载语言设置
    const savedLang = localStorage.getItem('fhj_language');
    if (savedLang && (savedLang === 'zh' || savedLang === 'en')) {
        currentLanguage = savedLang;
    }
    
    // 应用翻译
    applyTranslations();
}

// 切换语言：先让主内容淡出，再换文案淡入；固定按钮保持稳定
let languageSwitchTimer = 0;
function toggleLanguage() {
    if (languageSwitchTimer) return;
    const commit = () => {
        currentLanguage = currentLanguage === 'zh' ? 'en' : 'zh';
        localStorage.setItem('fhj_language', currentLanguage);
        applyTranslations();
        // 重新渲染分类列表以更新"首歌曲"/"songs"显示
        renderCategories();
        // 通知离线歌谱区更新文字
        document.dispatchEvent(new CustomEvent('languagechange'));
    };
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        commit();
        return;
    }
    document.body.classList.add('lang-switching');
    languageSwitchTimer = setTimeout(() => {
        try {
            commit();
        } finally {
            requestAnimationFrame(() => {
                document.body.classList.remove('lang-switching');
                languageSwitchTimer = 0;
            });
        }
    }, 170);
}

// 获取翻译
function t(key, section) {
    if (section === undefined) section = null;
    if (section) {
        return translations[currentLanguage][section][key] || key;
    }
    return translations[currentLanguage][key] || key;
}

// 应用翻译到UI
function applyTranslations() {
    // 更新主标题（保持圣诞树装饰）
    const mainTitle = document.querySelector('.main-title');
    if (mainTitle) {
        const leftTree = mainTitle.querySelector('.christmas-tree-left');
        const rightTree = mainTitle.querySelector('.christmas-tree-right');
        
        // 清空标题内容
        mainTitle.innerHTML = '';
        
        // 重新添加圣诞树和翻译后的文本
        if (leftTree) mainTitle.appendChild(leftTree);
        mainTitle.appendChild(document.createTextNode(t('mainTitle')));
        if (rightTree) mainTitle.appendChild(rightTree);
    }
    
    // 更新搜索框
    searchInput.placeholder = t('searchPlaceholder');
    
    // 更新本周歌曲按钮
    document.querySelector('#weeklyButton h2').textContent = t('weeklyButton');
    
    // 更新返回按钮
    const backButtons = document.querySelectorAll('.back-button');
    backButtons.forEach(btn => {
        const textNode = Array.from(btn.childNodes).find(node => 
            node.nodeType === Node.TEXT_NODE && node.textContent.trim()
        );
        if (textNode) {
            textNode.textContent = t('backButton');
        }
    });
    
    // 更新加载文本
    document.querySelector('#loadingIndicator div:last-child').textContent = t('loadingText');
    
    // 更新历史面板
    document.querySelector('.history-panel-title').textContent = t('historyPanelTitle');
    document.querySelector('#recentTab').textContent = t('recentTab');
    document.querySelector('#favoritesTab').textContent = t('favoritesTab');
    document.querySelectorAll('.clear-button').forEach(btn => {
        btn.textContent = t('clearButton');
    });
    
    // 更新面板内标题
    const recentPanelTitle = document.querySelector('#recentPanel .section-title');
    if (recentPanelTitle) {
        recentPanelTitle.textContent = t('recentTab');
    }
    
    const favoritesPanelTitle = document.querySelector('#favoritesPanel .section-title');
    if (favoritesPanelTitle) {
        favoritesPanelTitle.textContent = t('favoritesTab');
    }
    
    // 更新无记录提示
    const updateEmptyMessages = () => {
        const recentList = document.querySelector('#recentlyViewedList');
        const favoritesList = document.querySelector('#favoritesList');
        
        if (recentList && recentList.querySelector('.empty-list-message')) {
            recentList.querySelector('.empty-list-message').textContent = t('noRecords');
        }
        
        if (favoritesList && favoritesList.querySelector('.empty-list-message')) {
            favoritesList.querySelector('.empty-list-message').textContent = t('noFavorites');
        }
    };
    updateEmptyMessages();
    
    // 更新搜索结果标题
    document.querySelector('.search-results-title').textContent = t('searchResults');
    
    // 更新优先显示文本
    document.querySelector('#versionPreference span').textContent = t('preferredVersion');
    
    // 更新版本按钮文本
    if (versionButtonText) {
        const version = currentState.currentVersion || '原谱';
        versionButtonText.textContent = t(version, 'versions');
    }
    
    // 更新乐谱图片alt属性
    const sheetImage = document.getElementById('sheet-image');
    if (sheetImage) {
        sheetImage.alt = t('sheetMusic');
    }
    
    // 更新分类列表
    updateCategoryNames();
    
    // 更新周歌曲标题
    document.querySelector('#weeklyTitle').textContent = t('weeklyButton');
    
    // 更新分类标题
    if (currentState.currentCategory) {
        // 检查是否包含子分类信息（包含" - "分隔符）
        if (categoryTitle.textContent.includes(" - ")) {
            const parts = categoryTitle.textContent.split(" - ");
            const categoryName = parts[0];
            const subCategoryName = parts[1];
            
            // 从状态中获取当前子分类名称，以便正确翻译
            if (currentState.currentSubCategory) {
                categoryTitle.textContent = `${t(currentState.currentCategory, 'categories')} - ${t(currentState.currentSubCategory, 'subCategories')}`;
            } else {
                categoryTitle.textContent = `${t(currentState.currentCategory, 'categories')} - ${subCategoryName}`;
            }
        } else {
            categoryTitle.textContent = t(currentState.currentCategory, 'categories');
        }
    }
    
    // 更新版本切换按钮文本
    if (versionButtonText) {
        const version = currentState.currentVersion || '原谱';
        versionButtonText.textContent = t(version, 'versions');
    }
    
    // 更新版本选择下拉菜单中的选项
    updateVersionSelect();
    
    // 更新歌曲导航按钮文本
    const prevSongText = document.querySelector('#prev-song .song-nav-text');
    const nextSongText = document.querySelector('#next-song .song-nav-text');
    if (prevSongText) prevSongText.textContent = t('prevSong');
    if (nextSongText) nextSongText.textContent = t('nextSong');
    
    // 更新首页本周歌曲按钮的日期
    document.getElementById('weeklyButtonDate').textContent = `${t('updateDate')}${songsData.weeklySongs.updateDate}`;
    
    // 涂改相关按钮
    if (doodleEnterBtn) doodleEnterBtn.textContent = t('doodle');
    if (doodleExitBtn) doodleExitBtn.textContent = t('doodleSave');
    if (doodleClearBtn) doodleClearBtn.textContent = t('doodleClear');
    if (doodleEraserBtn) doodleEraserBtn.textContent = isEraser ? t('pen') : t('eraser');
    
    // 更新子分类卡片
    const subcategoryCards = document.querySelectorAll('.category-card h2[data-subcategory]');
    subcategoryCards.forEach(card => {
        const subcategoryName = card.getAttribute('data-subcategory');
        if (subcategoryName) {
            card.textContent = t(subcategoryName, 'subCategories');
        }
    });

    // 更新夜间模式按钮文案/提示
    updateNightModeButton();
}

// 更新分类名称（在列表中和显示歌曲时）
function updateCategoryNames() {
    // 更新分类卡片
    const categoryCards = document.querySelectorAll('.category-card:not(#weeklyButton)');
    categoryCards.forEach(card => {
        const titleElement = card.querySelector('h2');
        if (titleElement) {
            const originalName = titleElement.getAttribute('data-original-name') || titleElement.textContent;
            titleElement.setAttribute('data-original-name', originalName);
            titleElement.textContent = t(originalName, 'categories');
        }
    });
    
    // 更新歌曲列表中的分类标签
    const categoryLabels = document.querySelectorAll('.song-category');
    categoryLabels.forEach(label => {
        const text = label.textContent;
        const parts = text.split(' ');
        if (parts.length >= 2) {
            const categoryName = parts[0];
            const songId = parts.slice(1).join(' ');
            label.textContent = `${t(categoryName, 'categories')} ${songId}`;
        }
    });
}

// 更新版本选择下拉菜单
function updateVersionSelect() {
    const versionSelect = document.getElementById('versionSelect');
    if (!versionSelect) return;
    
    // 保存当前选中的值
    const selectedValue = versionSelect.value;
    
    // 清空并重新填充选项
    versionSelect.innerHTML = '';
    
    // 添加原谱选项
    const originalOption = document.createElement('option');
    originalOption.value = "原谱";
    originalOption.textContent = t('原谱', 'versions');
    originalOption.selected = selectedValue === '原谱';
    versionSelect.appendChild(originalOption);
    
    // 获取所有版本并添加到下拉菜单
    const allVersions = getAllVersions();
    allVersions.forEach(version => {
        if (version !== '原谱') {
            const option = document.createElement('option');
            option.value = version;
            option.textContent = t(version, 'versions');
            option.selected = selectedValue === version;
            versionSelect.appendChild(option);
        }
    });
}

// 获取所有可用的版本名称
function getAllVersions() {
    const allVersions = new Set(['原谱']);
    Object.keys(songsData.categories).forEach(categoryName => {
        const category = songsData.categories[categoryName];
        Object.keys(category.songs).forEach(id => {
            const song = category.songs[id];
            (song.versions || []).forEach(version => {
                allVersions.add(version);
            });
        });
    });
    return Array.from(allVersions);
}

// 渲染分类列表
function renderCategories() {
    categoriesContainer.innerHTML = '';
    Object.keys(songsData.categories).forEach(categoryName => {
        const category = songsData.categories[categoryName];
        const songCount = Object.keys(category.songs).length;
        const categoryElement = document.createElement('a');
        categoryElement.className = 'category-card';
        let catHref = null;
        try { catHref = window.VP2UI && VP2UI.routeForCategory ? VP2UI.routeForCategory(categoryName) : null; } catch (e) {}
        if (catHref) categoryElement.href = catHref;
        categoryElement.innerHTML = `
            <h2 data-original-name="${categoryName}">${t(categoryName, 'categories')}</h2>
            <p>${songCount} ${t('songsCount')}</p>
        `;
        categoryElement.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            showCategory(categoryName);
        });
        categoriesContainer.appendChild(categoryElement);
    });
}

// 渲染版本偏好选项
function renderVersionPreference() {
    // 收集所有可用的版本
    const allVersions = getAllVersions();
    
    const versionSelect = document.getElementById('versionSelect');
    versionSelect.innerHTML = '';
    
    // 添加原谱选项
    const originalOption = document.createElement('option');
    originalOption.value = "原谱";
    originalOption.textContent = t('原谱', 'versions');
    originalOption.selected = currentState.preferredVersion === '原谱';
    versionSelect.appendChild(originalOption);
    
    // 添加其他版本选项
    Array.from(allVersions).forEach(version => {
        if (version !== '原谱') {
            const option = document.createElement('option');
            option.value = version;
            option.textContent = t(version, 'versions');
            option.selected = currentState.preferredVersion === version;
            versionSelect.appendChild(option);
        }
    });
    
    // 更新"优先显示"文本
    document.querySelector('#versionPreference span').textContent = t('preferredVersion');
    
    // 添加事件监听
    versionSelect.addEventListener('change', () => {
        currentState.preferredVersion = versionSelect.value;
    });
}

// 修改showCategory函数，添加"答唱咏（朱健仁）"的子分类处理
function showCategory(categoryName, skipHistoryPush) {
    const category = songsData.categories[categoryName];
    if (!category) return;
    /* 子分类返回父分类时 URL 未变，不能再 push 一条相同记录；否则下一次返回会退回复分类页 */
    if (window.VP2UI && VP2UI.routeForCategory && !v2SyncingFromUrl && !skipHistoryPush) {
        try { v2Push(VP2UI.routeForCategory(categoryName), 'category'); } catch (e) {}
    }
    currentState.isSubCategoryView = false;
    currentState.parentCategory = null;
    currentState.currentSubCategory = null;

    // 对"答唱咏（朱健仁）"卡片进行特殊处理
    if (categoryName === "答唱咏（朱健仁）") {
        // 创建子分类视图
        songsContainer.innerHTML = '';
        animateHomeCardsOut(function () {
            mainView.style.display = 'none';
            window.scrollTo(0, 0);
            categoryView.style.display = 'block';
            animatePageIn(categoryView);
            historyButton.style.display = 'none';
            document.getElementById('languageButton').style.display = 'none';
        });
        categoryTitle.textContent = t(categoryName, 'categories');
        if (document.body.classList.contains('christmas-theme')) showChristmasDecorations();
        // 创建四个子分类：通用、甲年、乙年、丙年
        const subCategories = ["通用", "甲年", "乙年", "丙年"];
        // 将歌曲按标题分类
        const songsBySubCategory = {
            "甲年": [],
            "乙年": [],
            "丙年": [],
            "通用": []
        };
        Object.keys(category.songs).forEach(id => {
            const song = category.songs[id];
            const songWithId = Object.assign({}, song, {id: id});
            if (song.title.startsWith("甲年")) songsBySubCategory["甲年"].push(songWithId);
            else if (song.title.startsWith("乙年")) songsBySubCategory["乙年"].push(songWithId);
            else if (song.title.startsWith("丙年")) songsBySubCategory["丙年"].push(songWithId);
            else songsBySubCategory["通用"].push(songWithId);
        });
        subCategories.forEach(subCat => {
            const subCategoryElement = document.createElement('div');
            subCategoryElement.className = 'category-card';
            subCategoryElement.innerHTML = `
                <h2 data-subcategory="${subCat}">${t(subCat, 'subCategories')}</h2>
                <p>${songsBySubCategory[subCat].length} ${t('songsCount')}</p>
            `;
            subCategoryElement.addEventListener('click', () => showSubCategory(categoryName, subCat, songsBySubCategory[subCat]));
            songsContainer.appendChild(subCategoryElement);
        });
        return;
    }
    currentState.currentCategory = categoryName;
    categoryTitle.textContent = t(categoryName, 'categories');
    songsContainer.innerHTML = '';
    currentState.currentSongList = Object.keys(category.songs).map(id => Object.assign(
        {},
        category.songs[id],
        {id: id, category: categoryName}
    ));
    Object.keys(category.songs).forEach(id => {
        const song = category.songs[id];
        const songElement = makeSongLink(categoryName, Object.assign({}, song, {id: id}), `
            <div class="song-number">${id}</div>
            <div class="song-title">${song.title}</div>
        `);
        songsContainer.appendChild(songElement);
    });
    animateHomeCardsOut(function () {
        mainView.style.display = 'none';
        window.scrollTo(0, 0);
        categoryView.style.display = 'block';
        animatePageIn(categoryView);
        historyButton.style.display = 'none';
        document.getElementById('languageButton').style.display = 'none';
    });
    if (document.body.classList.contains('christmas-theme')) showChristmasDecorations();
}

            // 新增函数：显示子分类下的歌曲
    function showSubCategory(categoryName, subCategoryName, songs) {
        currentState.currentCategory = categoryName;
        categoryTitle.textContent = `${t(categoryName, 'categories')} - ${t(subCategoryName, 'subCategories')}`;
        songsContainer.innerHTML = '';
        
        // 存储当前歌曲列表，用于导航
        currentState.currentSongList = songs.map(song => Object.assign({}, song, {
            category: categoryName
        }));

        songs.forEach((song) => {
            const songElement = makeSongLink(categoryName, song, `
                <div class="song-number">${song.id}</div>
                <div class="song-title">${song.title}</div>
            `);
            songsContainer.appendChild(songElement);
        });
        
                        // 修改返回按钮行为：标记当前是子分类视图
        currentState.isSubCategoryView = true;
        currentState.parentCategory = categoryName;
        
        // 记录当前子分类名称，用于键盘导航限制
        currentState.currentSubCategory = subCategoryName;
        
        // 滚动到顶部
        window.scrollTo(0, 0);
    }

// 显示本周歌曲
function showWeeklySongs() {
    if (!v2SyncingFromUrl) v2Push(v2BasePath() + 'weekly', 'weekly');
    currentState.openedFrom = null;
    updateDate.textContent = `${t('updateDate')}${songsData.weeklySongs.updateDate}`;
    weeklySongsContainer.innerHTML = '';
    currentState.currentSongList = songsData.weeklySongs.songs.map(item => {
        const category = songsData.categories[item.category];
        if (!category) return null;
        const song = category.songs[item.id];
        if (!song) return null;
        return Object.assign({}, song, {
            id: item.id,
            category: item.category
        });
    }).filter(Boolean);
    songsData.weeklySongs.songs.forEach((song, index) => {
        const category = songsData.categories[song.category];
        if (!category) return;
        const fullSong = category.songs[song.id];
        if (!fullSong) return;
        const songElement = makeSongLink(song.category, Object.assign({}, fullSong, {id: song.id}), `
            <div class="song-category">${t(song.category, 'categories')} ${song.id}</div>
            <div class="song-title">${fullSong.title}</div>
        `);
        weeklySongsContainer.appendChild(songElement);
    });
    animateHomeCardsOut(function () {
        mainView.style.display = 'none';
        window.scrollTo(0, 0);
        weeklyView.style.display = 'block';
        animatePageIn(weeklyView);
        historyButton.style.display = 'none';
        document.getElementById('languageButton').style.display = 'none';
    });
    
    // 重置预加载状态（当重新进入本周歌曲时）
    weeklySongsPreloaded = false;
    if (document.body.classList.contains('christmas-theme')) showChristmasDecorations();
}

// 显示乐谱

// 生成可分享的歌曲链接（v2 路由），同时保留原来的点击打开行为
function makeSongLink(category, song, html) {
    const a = document.createElement('a');
    a.className = 'song-item';
    let href = null;
    try { href = window.VP2UI && VP2UI.routeFor ? VP2UI.routeFor(category, song.id) : null; } catch (e) {}
    if (href) a.href = href;
    a.innerHTML = html;
    a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        showSong(category, song);
    });
    return a;
}

function versionCode(version) {
    return ({ '原谱': 'o', '贝司': 'b', '吉他': 'g', '备选': 'a' })[version] || 'o';
}

// 实际优先版本：首选不在该曲目里时，贝司偏好回落到吉他，其余回落原谱
function effectivePreferredVersion(song) {
    const pref = currentState.preferredVersion;
    const avail = ['原谱'].concat(song.versions || []);
    if (avail.includes(pref)) return pref;
    if (pref === '贝司' && avail.includes('吉他')) return '吉他';
    return '原谱';
}

function showSong(categoryName, song) {
    /* 先记录并锁住当前列表位置，再隐藏列表；否则隐藏后文档变短，滚动位置会被浏览器归零 */
    setViewerScrollLock(true);
    const viewerWasOpen = viewerView.style.display === 'flex' && !viewerView.classList.contains('viewer-closing');
    loadingOverlay.style.display = 'none';
    loadingIndicator.style.display = 'none';
    
// 记录是从哪个界面打开的，并设置对应的歌曲列表
if (weeklyView.style.display === 'block') {
    currentState.openedFrom = 'weekly';
    // 设置当前歌曲列表为本周歌曲
    currentState.currentSongList = songsData.weeklySongs.songs.map(item => {
        const category = songsData.categories[item.category];
        if (!category) return null;
        const fullSong = category.songs[item.id];
        if (!fullSong) return null;
        return Object.assign({}, fullSong, {
            id: item.id,
            category: item.category
        });
    }).filter(Boolean);
    
    // 每次从本周歌曲进入时都检查并启动预加载计时器
    startWeeklyPreloadTimer();
} else if (currentState.openedFrom === 'weekly') {
    // 如果当前是从本周歌曲进入的，继续检查预加载状态
    startWeeklyPreloadTimer();
} else if (categoryView.style.display === 'block') {
    currentState.openedFrom = 'category';
    
    // 特殊处理：如果是从子分类视图点击了歌曲，保持isSubCategoryView标记
    // 这样在使用键盘上下键导航时可以知道是在子分类视图中
    
    // 如果是从子分类视图进入，保持当前子分类的歌曲列表
    if (currentState.isSubCategoryView && currentState.currentSubCategory) {
        // 保持当前子分类的歌曲列表，不重新设置
        // currentState.currentSongList 已经在 showSubCategory 中设置
    } else {
        // 设置当前歌曲列表为当前分类下的歌曲
        const category = songsData.categories[categoryName];
        currentState.currentSongList = Object.keys(category.songs).map(id => Object.assign(
            {},
            category.songs[id],
            {id: id, category: categoryName}
        ));
    }
} else if (searchResults.classList.contains('show')) {
    currentState.openedFrom = 'search';
    // 搜索列表已经在performSearch中设置
} else if (historyPanel.classList.contains('show')) {
    currentState.openedFrom = 'history';
    // 根据当前激活的标签页设置歌曲列表
    if (recentPanel.classList.contains('active')) {
        // 设置当前歌曲列表为最近查看的歌曲
        const recentData = storageManager.getRecentlyViewed();
        currentState.currentSongList = recentData.items.map(item => {
            const category = songsData.categories[item.category];
            if (!category) return null;
            const fullSong = category.songs[item.id];
            if (!fullSong) return null;
            return Object.assign({}, fullSong, {
                id: item.id,
                category: item.category
            });
        }).filter(Boolean);
    } else {
        // 设置当前歌曲列表为收藏的歌曲
        const favoritesData = storageManager.getFavorites();
        currentState.currentSongList = favoritesData.items.map(item => {
            const category = songsData.categories[item.category];
            if (!category) return null;
            const fullSong = category.songs[item.id];
            if (!fullSong) return null;
            return Object.assign({}, fullSong, {
                id: item.id,
                category: item.category
            });
        }).filter(Boolean);
    }
}
    
    // 添加到最近查看记录
    storageManager.addToRecentlyViewed(song, categoryName);
    
    currentState.currentCategory = categoryName;
    currentState.currentSong = song;
    document.title = song.title || '复活计划乐队';
    currentState.currentPage = 1;
    currentState.totalPages = song.pages;
    currentState.availableVersions = ['原谱'].concat(song.versions || []);
    
    // 根据偏好设置当前版本（无贝司版时贝司偏好优先看吉他版）
    currentState.currentVersion = effectivePreferredVersion(song);
    // 分享链接里的 ?v=o|b|g|a 直接指定版本
    try {
        const qv = new URLSearchParams(location.search).get('v');
        const vmap = {o:'原谱', b:'贝司', g:'吉他', a:'备选'};
        if (qv && vmap[qv] && currentState.availableVersions.includes(vmap[qv])) {
            currentState.currentVersion = vmap[qv];
        }
    } catch (e) {}

    const v2Base = (window.VP2UI && VP2UI.has(categoryName, song.id))
        ? VP2UI.scoreFor(categoryName, song.id) : null;
    const v2Ver = v2Base ? VP2UI.versionScore(categoryName, song.id, versionCode(currentState.currentVersion)) : null;
    currentState.v2Base = v2Base;
    currentState.v2Score = v2Ver || v2Base;
    currentState.v2ImageMode = false;
    if (currentState.v2Score) {
        VP2UI.enter(categoryName, song, currentState.v2Score, versionCode(currentState.currentVersion));
    } else {
        if (window.VP2UI) VP2UI.leave();
        /* 纯图片谱：沿用 v2-image-mode 隐藏底栏按钮，并让 isImage() 与画面一致 */
        document.body.classList.add('v2-image-mode');
        if (window.VP2UI && VP2UI.setExternalImageMode) VP2UI.setExternalImageMode(true);
        loadImage(currentState.currentPage);
    }
    document.title = song.title || '复活计划乐队';
    updatePageIndicator();
    renderVersionButtons();
    updateSongNavButtons();
    updateBreadcrumb();
    
    // 检查是否已收藏并更新收藏按钮状态
    if (storageManager.isFavorite(song.id, categoryName)) {
        favoriteButton.classList.add('active');
    } else {
        favoriteButton.classList.remove('active');
    }

    categoryView.style.display = 'none';
    weeklyView.style.display = 'none';
    if (viewerWasOpen) {
        viewerView.style.display = 'flex';
        syncNightModeVisibility();
        animateScoreSwitch(pendingScoreSwitchDir);
    } else {
        showViewerAnimated();
    }
    pendingScoreSwitchDir = 0;
    
    // 无论从哪个界面打开，在查看乐谱时都隐藏历史按钮
    historyButton.style.display = 'none';
    
    // 在查看乐谱时隐藏圣诞装饰
    if (document.body.classList.contains('christmas-theme')) {
        hideChristmasDecorations();
    }
    
    // 滚动到顶部
    document.querySelector('.viewer-content').scrollTop = 0;
    
    // 添加历史记录（v2 用可分享路由）；从 popstate 还原时不再推入
    if (!v2SyncingFromUrl) {
        if (viewerWasOpen && window.VP2UI && VP2UI.replaceRoute) {
            /* 谱内切上一首/下一首只替换当前条目，关闭时一次后退即回分类 */
            VP2UI.replaceRoute(categoryName, song.id, currentState.currentVersion);
        } else {
            const before = v2Depth();
            if (window.VP2UI) VP2UI.pushRoute(categoryName, song.id, currentState.currentVersion);
            else history.pushState({v2: true}, '', v2BasePath());
            try { history.replaceState({v2: true, view: 'song', depth: before + 1}, ''); } catch (e) {}
        }
    }
}

// 加载乐谱图片
function loadImage(page) {
    // 显示加载指示器
    loadingOverlay.style.display = 'block';
    loadingIndicator.style.display = 'block';
    
    // 先清除图片源
    sheetImage.src = '';
    
    let imagePath;
    // 动态拼接文件名：分类名_编号_标题
    const base = `${currentState.currentCategory}_${currentState.currentSong.id}_${currentState.currentSong.title}`;
    if (currentState.currentVersion === '原谱') {
        imagePath = `img/${currentState.currentCategory}/${base}_${page}.jpeg`;
    } else {
        imagePath = `img/${currentState.currentCategory}/${base}_${currentState.currentVersion}_${page}.jpeg`;
    }
    
    // 图片加载完成时隐藏指示器
    sheetImage.onload = function() {
        loadingOverlay.style.display = 'none';
        loadingIndicator.style.display = 'none';
        // 同步canvas尺寸
        syncDoodleCanvasSize();
    };
    
    // 图片加载出错时也隐藏指示器
    sheetImage.onerror = function() {
        loadingOverlay.style.display = 'none';
        loadingIndicator.style.display = 'none';
        // 可以在这里添加错误处理，比如显示一个错误消息
    };
    
    sheetImage.src = versionedImageUrl(imagePath);
    
    // 预加载相邻页面（保持原有逻辑）
    if (page < currentState.totalPages) {
        const nextImage = new Image();
        if (currentState.currentVersion === '原谱') {
            nextImage.src = versionedImageUrl(`img/${currentState.currentCategory}/${base}_${page + 1}.jpeg`);
        } else {
            nextImage.src = versionedImageUrl(`img/${currentState.currentCategory}/${base}_${currentState.currentVersion}_${page + 1}.jpeg`);
        }
    }
    if (page > 1) {
        const prevImage = new Image();
        if (currentState.currentVersion === '原谱') {
            prevImage.src = versionedImageUrl(`img/${currentState.currentCategory}/${base}_${page - 1}.jpeg`);
        } else {
            prevImage.src = versionedImageUrl(`img/${currentState.currentCategory}/${base}_${currentState.currentVersion}_${page - 1}.jpeg`);
        }
    }
}

// 渲染版本切换按钮
function renderVersionButtons() {
    versionButtonsContainer.innerHTML = '';
    
    // 总是显示版本切换按钮，即使只有原谱
    currentState.availableVersions.forEach(version => {
        const button = document.createElement('button');
        button.className = 'version-button';
        button.textContent = t(version, 'versions');
        if (version === currentState.currentVersion) {
            button.classList.add('active');
        }
        button.addEventListener('click', () => {
            if (version !== currentState.currentVersion) {
                currentState.currentVersion = version;
                currentState.currentPage = 1;
                const vKey = versionCode(version);
                const base = (window.VP2UI && VP2UI.has(currentState.currentCategory, currentState.currentSong.id))
                    ? VP2UI.scoreFor(currentState.currentCategory, currentState.currentSong.id) : null;
                const entry = base ? VP2UI.versionScore(currentState.currentCategory, currentState.currentSong.id, vKey) : null;
                /* 原谱或该版本已有 JSON → 播放器；该版本只有图片 → 回落到图片谱 */
                const jsonEntry = vKey === 'o' ? base : entry;
                currentState.v2Base = base;
                if (jsonEntry) {
                    currentState.v2Score = jsonEntry;
                    currentState.v2ImageMode = false;
                    VP2UI.enter(currentState.currentCategory, currentState.currentSong, jsonEntry, vKey);
                } else {
                    currentState.v2Score = base;
                    currentState.v2ImageMode = true;
                    document.body.classList.add('v2-image-mode');
                    if (base && VP2UI.isActive()) VP2UI.setImageMode(true);
                    else if (window.VP2UI && VP2UI.setExternalImageMode) VP2UI.setExternalImageMode(true);
                    loadImage(currentState.currentPage);
                    updatePageIndicator();
                }
                renderVersionButtons();
                if (window.VP2UI && VP2UI.setVersionQuery) VP2UI.setVersionQuery(currentState.currentVersion);
                // 关闭折叠菜单
                versionButtonsContainer.classList.remove('show');
                // 更新箭头方向
                document.querySelector('.version-toggle-button .arrow').textContent = '▼';
            }
        });
        versionButtonsContainer.appendChild(button);
    });
    
    // 更新切换按钮文本
    versionButtonText.textContent = t(currentState.currentVersion, 'versions');
    const arrow = versionToggleButton.querySelector('.arrow') || document.createElement('span');
    arrow.className = 'arrow';
    arrow.textContent = '▼';
    versionToggleButton.appendChild(arrow);
    
    // 总是显示版本切换按钮
    versionToggleButton.style.display = 'flex';
}

// 更新页码指示器
function updatePageIndicator() {
    pageIndicator.textContent = `${currentState.currentPage} / ${currentState.totalPages}`;
    
    // 更新翻页按钮状态
    prevPageButton.style.opacity = currentState.currentPage > 1 ? '0.7' : '0.3';
    nextPageButton.style.opacity = currentState.currentPage < currentState.totalPages ? '0.7' : '0.3';
}

// 更新歌曲导航按钮状态
function updateSongNavButtons() {
    if (!currentState.currentSongList || currentState.currentSongList.length === 0) {
        prevSongButton.classList.add('disabled');
        nextSongButton.classList.add('disabled');
        return;
    }
    
    const currentIndex = currentState.currentSongList.findIndex(
        song => song.id === currentState.currentSong.id && song.category === currentState.currentCategory
    );
    
    // 如果在子分类视图中，需要过滤出当前子分类的歌曲
    let filteredSongList = currentState.currentSongList;
    if (currentState.isSubCategoryView && currentState.currentSubCategory) {
        const getCurrentPrefix = (title) => {
            if (title.startsWith('甲年')) return '甲年';
            if (title.startsWith('乙年')) return '乙年';
            if (title.startsWith('丙年')) return '丙年';
            return 'other'; // 通用类别
        };
        
        const currentPrefix = getCurrentPrefix(currentState.currentSong.title);
        filteredSongList = currentState.currentSongList.filter(song => {
            const songPrefix = getCurrentPrefix(song.title);
            return songPrefix === currentPrefix;
        });
        
        // 重新计算在当前子分类中的索引
        const subCategoryIndex = filteredSongList.findIndex(
            song => song.id === currentState.currentSong.id && song.category === currentState.currentCategory
        );
        
        // 上一首按钮状态
        if (subCategoryIndex > 0) {
            prevSongButton.classList.remove('disabled');
            prevSongButton.style.opacity = '0.7';
        } else {
            prevSongButton.classList.add('disabled');
            prevSongButton.style.opacity = '0.3';
        }
        
        // 下一首按钮状态
        if (subCategoryIndex < filteredSongList.length - 1) {
            nextSongButton.classList.remove('disabled');
            nextSongButton.style.opacity = '0.7';
        } else {
            nextSongButton.classList.add('disabled');
            nextSongButton.style.opacity = '0.3';
        }
        return;
    }
    
    // 上一首按钮状态
    if (currentIndex > 0) {
        prevSongButton.classList.remove('disabled');
        prevSongButton.style.opacity = '0.7';
    } else {
        prevSongButton.classList.add('disabled');
        prevSongButton.style.opacity = '0.3';
    }
    
    // 下一首按钮状态
    if (currentIndex < currentState.currentSongList.length - 1) {
        nextSongButton.classList.remove('disabled');
        nextSongButton.style.opacity = '0.7';
    } else {
        nextSongButton.classList.add('disabled');
        nextSongButton.style.opacity = '0.3';
    }
}

function updateBreadcrumb() {
    if (!viewerBreadcrumb || !currentState.currentSong) return;
    const cat = t(currentState.currentCategory, 'categories');
    const id = currentState.currentSong.id;
    let text;
    if (currentState.isSubCategoryView && currentState.currentSubCategory) {
        const sub = t(currentState.currentSubCategory, 'subCategories');
        text = `${cat} / ${sub} / ${id}`;
    } else {
        text = `${cat} / ${id}`;
    }
    viewerBreadcrumb.textContent = text;
}

// 导航到上一首歌曲
function goToPrevSong() {
    if (!currentState.currentSongList || currentState.currentSongList.length === 0) return;
    
    // 如果在子分类视图中，需要过滤出当前子分类的歌曲
    let filteredSongList = currentState.currentSongList;
    let currentIndex;
    
    if (currentState.isSubCategoryView && currentState.currentSubCategory) {
        const getCurrentPrefix = (title) => {
            if (title.startsWith('甲年')) return '甲年';
            if (title.startsWith('乙年')) return '乙年';
            if (title.startsWith('丙年')) return '丙年';
            return 'other'; // 通用类别
        };
        
        const currentPrefix = getCurrentPrefix(currentState.currentSong.title);
        filteredSongList = currentState.currentSongList.filter(song => {
            const songPrefix = getCurrentPrefix(song.title);
            return songPrefix === currentPrefix;
        });
        
        currentIndex = filteredSongList.findIndex(
            song => song.id === currentState.currentSong.id && song.category === currentState.currentCategory
        );
    } else {
        currentIndex = currentState.currentSongList.findIndex(
            song => song.id === currentState.currentSong.id && song.category === currentState.currentCategory
        );
    }
    
    if (currentIndex > 0) {
        const prevSong = filteredSongList[currentIndex - 1];
        
        // 取消预加载计时器（如果是从本周歌曲进入的）
        if (currentState.openedFrom === 'weekly') {
            cancelWeeklyPreloadTimer();
        }
        
        pendingScoreSwitchDir = -1;
        showSong(prevSong.category, prevSong);
    }
}

// 导航到下一首歌曲
function goToNextSong() {
    if (!currentState.currentSongList || currentState.currentSongList.length === 0) return;
    
    // 如果在子分类视图中，需要过滤出当前子分类的歌曲
    let filteredSongList = currentState.currentSongList;
    let currentIndex;
    
    if (currentState.isSubCategoryView && currentState.currentSubCategory) {
        const getCurrentPrefix = (title) => {
            if (title.startsWith('甲年')) return '甲年';
            if (title.startsWith('乙年')) return '乙年';
            if (title.startsWith('丙年')) return '丙年';
            return 'other'; // 通用类别
        };
        
        const currentPrefix = getCurrentPrefix(currentState.currentSong.title);
        filteredSongList = currentState.currentSongList.filter(song => {
            const songPrefix = getCurrentPrefix(song.title);
            return songPrefix === currentPrefix;
        });
        
        currentIndex = filteredSongList.findIndex(
            song => song.id === currentState.currentSong.id && song.category === currentState.currentCategory
        );
    } else {
        currentIndex = currentState.currentSongList.findIndex(
            song => song.id === currentState.currentSong.id && song.category === currentState.currentCategory
        );
    }
    
    if (currentIndex < filteredSongList.length - 1) {
        const nextSong = filteredSongList[currentIndex + 1];
        
        // 取消预加载计时器（如果是从本周歌曲进入的）
        if (currentState.openedFrom === 'weekly') {
            cancelWeeklyPreloadTimer();
        }
        
        pendingScoreSwitchDir = 1;
        showSong(nextSong.category, nextSong);
    }
}

// 关闭查看器
function stopDoodleIfActive() {
    if (document.body.classList.contains('doodle-active')) {
        const btn = document.getElementById('doodleExitBtn');
        if (btn) btn.click();
    }
    document.body.classList.remove('doodle-active');
}
function closeViewer() {
    /* 淡出期间重复点关闭会重复后退历史，直接忽略 */
    if (viewerView.classList.contains('viewer-closing')) return;
    stopDoodleIfActive();
    if (window.VP2UI) VP2UI.leave();
    setViewerScrollLock(false);
    loadingOverlay.style.display = 'none';
    loadingIndicator.style.display = 'none';
    hideViewerAnimated();
    doodleCanvas.style.display = 'none';
    
    // 取消预加载计时器
    cancelWeeklyPreloadTimer();
    
    // 添加一个状态标记来记录是从哪个界面打开的查看器
    if (currentState.openedFrom === 'weekly') {
        weeklyView.style.display = 'block';
        // 周歌曲界面不显示历史按钮
        historyButton.style.display = 'none';
    } else if (currentState.openedFrom === 'category') {
        categoryView.style.display = 'block';
        // 分类界面不显示历史按钮
        historyButton.style.display = 'none';
    } else if (currentState.openedFrom === 'search') {
        // 从搜索结果回来，保持搜索结果显示
        searchResults.classList.add('show');
        categoriesContainer.style.display = 'none';
        weeklyButton.style.display = 'none';
        versionPreferenceContainer.style.display = 'none';
        mainView.style.display = 'block';
        currentState.isSearchActive = true;
        
        // 确保搜索框仍然有值
        if (searchInput.value.trim() === '' && currentState.lastSearchQuery) {
            searchInput.value = currentState.lastSearchQuery;
        }
        
        // 搜索结果界面不显示历史按钮和语言切换按钮
        historyButton.style.display = 'none';
        document.getElementById('languageButton').style.display = 'none';
        
        // 添加搜索激活标志
        document.body.classList.add('search-active');
        
    } else if (currentState.openedFrom === 'history') {
        // 从历史/收藏面板回来，返回主界面
        mainView.style.display = 'block';
        // 主界面显示历史按钮
        historyButton.style.display = 'flex';
    } else {
        mainView.style.display = 'block';
        // 主界面显示历史按钮
        historyButton.style.display = 'flex';
    }
    
    // 更新最近查看和收藏列表
    renderRecentlyViewed();
    renderFavorites();
    
    // 关闭后保留分类/本周上下文
    let backUrl = (window.VP2UI ? VP2UI.basePath() : '/');
    if (window.VP2UI) {
        if (currentState.openedFrom === 'category' && currentState.currentCategory && VP2UI.routeForCategory) {
            backUrl = VP2UI.routeForCategory(currentState.currentCategory) || backUrl;
        } else if (currentState.openedFrom === 'weekly') {
            backUrl = VP2UI.basePath() + 'weekly';
        }
    }
    const backView = currentState.openedFrom === 'weekly' ? 'weekly'
                   : (currentState.openedFrom === 'category' ? 'category' : 'home');
    currentState.openedFrom = null;
    /* 关闭乐谱时优先退回上一笔历史（分类/本周），避免堆出重复的网址；
       深链直接进歌曲时没有上一笔 app 历史，才用 replaceState 回退网址 */
    if (v2Depth() > 0) v2HistoryBack();
    else {
        v2Replace(backUrl, backView);
        restoreViewerScroll();
    }
    // 退出时恢复图片适应模式为宽度适应
    isFitHeight = false;
    updateSheetFitMode();
    
    // 离开乐谱查看时显示圣诞装饰
    if (document.body.classList.contains('christmas-theme')) {
        showChristmasDecorations();
    }
    document.title = '复活计划乐队';
}

// 设置事件监听器
function setupEventListeners() {
    // 返回按钮
    backButton.addEventListener('click', () => {
        // 检查是否在子分类视图
        if (currentState.isSubCategoryView) {
            // 返回上级分类，而不是返回首页；URL 未变，不能再 push 历史记录
            const parentCategory = currentState.parentCategory;
            showCategory(parentCategory, true);
        } else {
            // 常规返回首页行为
            categoryView.style.display = 'none';
            mainView.style.display = 'block';
            // 返回主界面时显示历史按钮和语言切换按钮
            historyButton.style.display = 'flex';
            document.getElementById('languageButton').style.display = 'flex';
            animateHomeCardsIn();
            goHome();
        }
    });
    
    // 本周歌曲返回按钮
    backButtonWeekly.addEventListener('click', () => {
        weeklyView.style.display = 'none';
        mainView.style.display = 'block';
        // 返回主界面时显示历史按钮和语言切换按钮
        historyButton.style.display = 'flex';
        document.getElementById('languageButton').style.display = 'flex';
        animateHomeCardsIn();
        goHome();
    });

    // 关闭查看器按钮
    closeViewerButton.addEventListener('click', closeViewer);

    // 点击乐谱外区域关闭查看器
    viewerContent.addEventListener('click', (e) => {
        if (e.target === viewerContent) {
            closeViewer();
        }
    });

    // 翻页按钮
    prevPageButton.addEventListener('click', () => {
        goToPrevPage();
    });

    nextPageButton.addEventListener('click', () => {
        goToNextPage();
    });
    
    // 歌曲导航按钮
    prevSongButton.addEventListener('click', () => {
        if (!prevSongButton.classList.contains('disabled')) {
            goToPrevSong();
        }
    });
    
    nextSongButton.addEventListener('click', () => {
        if (!nextSongButton.classList.contains('disabled')) {
            goToNextSong();
        }
    });

    // 版本切换按钮点击事件
    versionToggleButton.addEventListener('click', (e) => {
        e.stopPropagation();
        versionButtonsContainer.classList.toggle('show');
        const arrow = versionToggleButton.querySelector('.arrow');
        if (versionButtonsContainer.classList.contains('show')) {
            arrow.textContent = '▲';
        } else {
            arrow.textContent = '▼';
        }
    });

    // 点击页面其他地方关闭版本选择菜单
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.version-buttons-container') && 
            !e.target.closest('.version-buttons')) {
            versionButtonsContainer.classList.remove('show');
            const arrow = versionToggleButton.querySelector('.arrow');
            if (arrow) arrow.textContent = '▼';
        }
    });

    // 本周歌曲按钮点击事件
    weeklyButton.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        showWeeklySongs();
    });

    // 为"本周歌曲"标题添加彩蛋：点击复制歌曲列表
    weeklyTitle.addEventListener('click', () => {
        const songList = songsData.weeklySongs.songs;
        if (!songList || songList.length === 0) {
            showToast('没有可复制的歌曲');
            return;
        }

        let clipboardText = '';
        try {
            songList.forEach(songInfo => {
                const category = songInfo.category;
                const songId = songInfo.id;
                // 确保歌曲数据存在
                if (songsData.categories[category] && songsData.categories[category].songs[songId]) {
                    const title = songsData.categories[category].songs[songId].title;
                    clipboardText += `${t(category, 'categories')} ${songId} ${title}\n`;
                }
            });

            clipboardText = clipboardText.trim();

            if (clipboardText) {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(clipboardText).then(() => {
                        showToast('歌曲列表已复制到剪贴板');
                    }).catch(err => {
                        console.error('无法复制到剪贴板:', err);
                        showToast('复制失败');
                    });
                } else {
                    const ta = document.createElement('textarea');
                    ta.value = clipboardText;
                    ta.setAttribute('readonly', '');
                    ta.style.position = 'fixed';
                    ta.style.top = '-1000px';
                    document.body.appendChild(ta);
                    ta.select();
                    let copied = false;
                    try { copied = document.execCommand('copy'); } catch (e) {}
                    document.body.removeChild(ta);
                    showToast(copied ? '歌曲列表已复制到剪贴板' : '复制失败');
                }
            }
        } catch (error) {
            console.error('生成歌曲列表时出错:', error);
            showToast('处理歌曲列表时出错');
        }
    });

    // 语言切换按钮点击事件
    document.getElementById('languageButton').addEventListener('click', () => {
        toggleLanguage();
    });

    // 浏览器后退/前进：一律按当前网址还原视图，不再 pushState(document.URL)
    window.addEventListener('popstate', function () {
        if (historyPanel.classList.contains('show') &&
            !(history.state && history.state.vpHistoryPanel)) {
            historyPanel.classList.remove('show');
        }
        v2BackLanded();
    });

    // 上一页函数
    function goToPrevPage() {
        if (isDoodleMode) return; // 涂改时禁止翻页
        if (currentState.currentPage > 1) {
            currentState.currentPage--;
            loadImage(currentState.currentPage);
            updatePageIndicator();
            // 滚动到顶部
            document.querySelector('.viewer-content').scrollTop = 0;
        }
    }

    // 下一页函数
    function goToNextPage() {
        if (isDoodleMode) return; // 涂改时禁止翻页
        if (currentState.currentPage < currentState.totalPages) {
            currentState.currentPage++;
            loadImage(currentState.currentPage);
            updatePageIndicator();
            // 滚动到顶部
            document.querySelector('.viewer-content').scrollTop = 0;
        }
    }

    // 触摸滑动翻页
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, false);
    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }, false);
    function handleSwipe() {
        if (!viewerView.style.display || viewerView.style.display === 'none') return;
        if (isDoodleMode) return; // 涂改时禁止滑动翻页
        const threshold = 50; // 最小横向滑动距离
        const verticalLimit = 40; // 允许的最大纵向偏移
        const diffX = touchStartX - touchEndX;
        const diffY = Math.abs(touchStartY - touchEndY);
        if (diffY > verticalLimit) return; // 纵向偏移大，不触发翻页
        if (diffX > threshold) {
            goToNextPage();
        } else if (diffX < -threshold) {
            goToPrevPage();
        }
    }

    // 键盘事件监听
    document.addEventListener('keydown', (e) => {
        // 涂改时禁止所有翻页/切歌/退出
        if (isDoodleMode) {
            if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Escape"].includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
        }
        // ESC键退出查看器
        if (e.key === 'Escape' && viewerView.style.display === 'flex') {
            closeViewer();
        }
        // F键切换适应模式（全屏/退出全屏）
        if ((e.key === 'f' || e.key === 'F') && viewerView.style.display === 'flex' && !isDoodleMode) {
            e.preventDefault();
            fitModeBtn.click();
        }
        // 左右方向键翻页
        if (viewerView.style.display === 'flex') {
            if (e.key === 'ArrowLeft') {
                goToPrevPage();
            } else if (e.key === 'ArrowRight') {
                goToNextPage();
            }
        }
        // 上下方向键切换歌曲
        if (viewerView.style.display === 'flex') {
            if (e.key === 'ArrowUp') {
                goToPrevSong();
            } else if (e.key === 'ArrowDown') {
                goToNextSong();
            }
        }
    });

    // 清除搜索按钮点击事件
    clearSearchButton.addEventListener('click', () => {
        searchInput.value = '';
        searchResults.classList.remove('show');
        categoriesContainer.style.display = '';
        weeklyButton.style.display = '';
        versionPreferenceContainer.style.display = '';
        currentState.isSearchActive = false;
        clearSearchButton.classList.remove('visible');
        
        // 在主界面显示历史/收藏按钮和语言切换按钮
        historyButton.style.display = 'flex';
        document.getElementById('languageButton').style.display = 'flex';
        
        // 移除搜索激活标志
        document.body.classList.remove('search-active');
        
        // 清除后让搜索框重新获得焦点
        searchInput.focus();
    });
    
    // 搜索框获得焦点时如果有内容则显示清除按钮
    searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim() !== '') {
            clearSearchButton.classList.add('visible');
        }
    });

    // 清空最近查看按钮
    clearRecentlyViewed.addEventListener('click', () => {
        if (confirm(t('confirmClearHistory'))) {
            storageManager.clearRecentlyViewed();
            renderRecentlyViewed();
            showToast(currentLanguage === 'zh' ? '已清空最近查看' : 'Recently viewed cleared');
        }
    });
    
    // 收藏按钮点击事件
    favoriteButton.addEventListener('click', (e) => {
        e.stopPropagation(); // 防止事件冒泡
        if (!currentState.currentSong) return;
        const isFavorited = storageManager.toggleFavorite(
            currentState.currentSong, 
            currentState.currentCategory
        );
        // 更新按钮样式
        if (isFavorited) {
            favoriteButton.classList.add('active');
            showToast(currentLanguage === 'zh' ? '已添加到收藏' : 'Added to favorites');
        } else {
            favoriteButton.classList.remove('active');
            showToast(currentLanguage === 'zh' ? '已取消收藏' : 'Removed from favorites');
        }
        // 更新收藏列表（如果面板是打开的）
        if (historyPanel.classList.contains('show')) {
            renderFavorites();
        }
    });
    
    // 历史面板相关事件
    historyButton.addEventListener('click', () => {
        openHistoryPanel();
    });
    
    historyPanelClose.addEventListener('click', () => {
        closeHistoryPanel(true);
    });
    
    // 点击面板外部关闭面板
    document.addEventListener('click', (e) => {
        if (historyPanel.classList.contains('show') && 
            !historyPanel.contains(e.target) && 
            !historyButton.contains(e.target)) {
            closeHistoryPanel(true);
        }
    });
    
    // 标签切换
    recentTab.addEventListener('click', () => {
        recentTab.classList.add('active');
        favoritesTab.classList.remove('active');
        recentPanel.classList.add('active');
        favoritesPanel.classList.remove('active');
    });
    
    favoritesTab.addEventListener('click', () => {
        favoritesTab.classList.add('active');
        recentTab.classList.remove('active');
        favoritesPanel.classList.add('active');
        recentPanel.classList.remove('active');
    });
}

// 搜索功能
function setupSearchFunction() {
    searchInput.addEventListener('input', debounce(performSearch, 300));
    
    // 监听输入变化，控制清除按钮显示
    searchInput.addEventListener('input', () => {
        if (searchInput.value.trim() !== '') {
            clearSearchButton.classList.add('visible');
            
            // 当输入内容时，隐藏语言切换按钮
            document.getElementById('languageButton').style.display = 'none';
            
            // 添加搜索激活标志
            document.body.classList.add('search-active');
        } else {
            clearSearchButton.classList.remove('visible');
            
            // 当搜索框内容为空时，隐藏搜索结果并显示主界面内容
            searchResults.classList.remove('show');
            categoriesContainer.style.display = '';
            weeklyButton.style.display = '';
            versionPreferenceContainer.style.display = '';
            currentState.isSearchActive = false;
            
            // 显示历史/收藏按钮和语言切换按钮
            historyButton.style.display = 'flex';
            document.getElementById('languageButton').style.display = 'flex';
            
            // 移除搜索激活标志
            document.body.classList.remove('search-active');
        }
    });
    
    // 初始检查搜索框是否有内容
    if (searchInput.value.trim() !== '') {
        clearSearchButton.classList.add('visible');
    }
    
    // 点击其他区域隐藏搜索结果
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container') && 
            !e.target.closest('.search-results')) {
            if (currentState.isSearchActive) {
                // 保存搜索状态但不要立即隐藏
                currentState.isSearchActive = searchResults.classList.contains('show');
                currentState.lastSearchQuery = searchInput.value.trim();
            } else {
                searchResults.classList.remove('show');
                categoriesContainer.style.display = '';
                weeklyButton.style.display = '';
                versionPreferenceContainer.style.display = '';
            }
        }
    });
    
    // 搜索框失焦时，如果无搜索内容则恢复显示主界面内容
    searchInput.addEventListener('blur', () => {
        if (searchInput.value.trim() === '' && searchResults.classList.contains('show')) {
            setTimeout(() => {
                searchResults.classList.remove('show');
                categoriesContainer.style.display = '';
                weeklyButton.style.display = '';
                versionPreferenceContainer.style.display = '';
                currentState.isSearchActive = false;
                
                // 在主界面显示历史/收藏按钮和语言切换按钮
                historyButton.style.display = 'flex';
                document.getElementById('languageButton').style.display = 'flex';
                
                // 移除搜索激活标志
                document.body.classList.remove('search-active');
            }, 200);
        }
    });
    
    // 清除搜索并恢复主界面
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchInput.value = '';
            searchResults.classList.remove('show');
            categoriesContainer.style.display = '';
            weeklyButton.style.display = '';
            versionPreferenceContainer.style.display = '';
            searchInput.blur();
            currentState.isSearchActive = false;
            
            // 在主界面显示历史/收藏按钮和语言切换按钮
            historyButton.style.display = 'flex';
            document.getElementById('languageButton').style.display = 'flex';
            
            // 隐藏清除按钮
            clearSearchButton.classList.remove('visible');
            
            // 移除搜索激活标志
            document.body.classList.remove('search-active');
        }
    });
}

// 执行搜索
function performSearch() {
    const query = searchInput.value.trim().toLowerCase();
    if (query.length < 1) {
        searchResults.classList.remove('show');
        categoriesContainer.style.display = '';
        weeklyButton.style.display = '';
        versionPreferenceContainer.style.display = '';
        currentState.isSearchActive = false;
        historyButton.style.display = 'flex';
        document.body.classList.remove('search-active');
        return;
    }
    currentState.isSearchActive = true;
    currentState.lastSearchQuery = query;
    // 收集所有歌曲
    const allSongs = [];
    Object.keys(songsData.categories).forEach(categoryName => {
        const category = songsData.categories[categoryName];
        Object.keys(category.songs).forEach(id => {
            const song = category.songs[id];
            allSongs.push(Object.assign({
                category: categoryName,
                id: id
            }, song));
        });
    });
    // 过滤匹配的歌曲
    const matchedSongs = allSongs.filter(song => 
        song.title.toLowerCase().includes(query) || 
        song.id.toLowerCase().includes(query) ||
        song.category.toLowerCase().includes(query) || 
        (currentLanguage === 'en' && t(song.category, 'categories').toLowerCase().includes(query))
    );
    // 高亮函数
    function highlight(text) {
        if (!query) return text;
        // 支持中英文关键词高亮
        const reg = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(reg, '<span class="search-highlight">$1</span>');
    }
    // 显示搜索结果
    searchResultsList.innerHTML = '';
    if (matchedSongs.length > 0) {
        // 存储当前歌曲列表，用于导航
        currentState.currentSongList = matchedSongs;
        matchedSongs.forEach((song, index) => {
            const songElement = makeSongLink(song.category, song, `
                <div class="song-category">${highlight(t(song.category, 'categories') + ' ' + song.id)}</div>
                <div class="song-title">${highlight(song.title)}</div>
            `);
            searchResultsList.appendChild(songElement);
        });
    } else {
        const noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.textContent = t('noMatchingSongs');
        searchResultsList.appendChild(noResults);
    }
    searchResults.classList.add('show');
    // 隐藏主界面内容
    categoriesContainer.style.display = 'none';
    weeklyButton.style.display = 'none';
    versionPreferenceContainer.style.display = 'none';
    // 隐藏历史/收藏按钮
    historyButton.style.display = 'none';
    // 添加搜索激活标志
    document.body.classList.add('search-active');
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function() {
        const args = arguments, ctx = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(ctx, args), wait);
    };
}

// 渲染最近查看列表
function renderRecentlyViewed() {
    const recentData = storageManager.getRecentlyViewed();
    if (recentData.items.length === 0) {
        recentlyViewedList.innerHTML = `<div class="empty-list-message">${t('noRecords')}</div>`;
        return;
    }
    recentlyViewedList.innerHTML = '';
    recentData.items.forEach((item) => {
        const songElement = document.createElement('div');
        songElement.className = 'song-item';
        songElement.innerHTML = `
            <div class="song-category">${t(item.category, 'categories')} ${item.id}</div>
            <div class="song-title">${item.title}</div>
        `;
        songElement.addEventListener('click', () => {
            const category = songsData.categories[item.category];
            if (!category) return;
            const song = category.songs[item.id];
            if (!song) return;
            currentState.openedFrom = 'history';
            releaseHistoryPanelState();
            showSong(item.category, Object.assign({}, song, {id: item.id}));
            historyPanel.classList.remove('show');
        });
        recentlyViewedList.appendChild(songElement);
    });
}

// 渲染收藏列表
function renderFavorites() {
    const favoritesData = storageManager.getFavorites();
    if (favoritesData.items.length === 0) {
        favoritesList.innerHTML = `<div class="empty-list-message">${t('noFavorites')}</div>`;
        return;
    }
    favoritesList.innerHTML = '';
    favoritesData.items.forEach((item) => {
        const songElement = document.createElement('div');
        songElement.className = 'song-item favorite-item';
        const songInfo = document.createElement('div');
        songInfo.className = 'song-info';
        songInfo.innerHTML = `
            <div class="song-category">${t(item.category, 'categories')} ${item.id}</div>
            <div class="song-title">${item.title}</div>
        `;
        songInfo.addEventListener('click', () => {
            const category = songsData.categories[item.category];
            if (!category) return;
            const song = category.songs[item.id];
            if (!song) return;
            currentState.openedFrom = 'history';
            releaseHistoryPanelState();
            showSong(item.category, Object.assign({}, song, {id: item.id}));
            historyPanel.classList.remove('show');
        });
        const unfavoriteButton = document.createElement('button');
        unfavoriteButton.className = 'unfavorite-button';
        unfavoriteButton.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
            </svg>
        `;
        unfavoriteButton.addEventListener('click', (e) => {
            e.stopPropagation();
            const category = songsData.categories[item.category];
            if (!category) return;
            const song = category.songs[item.id];
            if (!song) return;
            storageManager.toggleFavorite(Object.assign({}, song, {id: item.id}), item.category);
            renderFavorites();
            if (currentState.currentSong && 
                currentState.currentSong.id === item.id && 
                currentState.currentCategory === item.category) {
                favoriteButton.classList.remove('active');
            }
            showToast(currentLanguage === 'zh' ? '已取消收藏' : 'Removed from favorites');
        });
        songElement.appendChild(songInfo);
        songElement.appendChild(unfavoriteButton);
        favoritesList.appendChild(songElement);
    });
}

// 启动应用
document.addEventListener('DOMContentLoaded', function() {
    loadSongsData();
});

// 预加载相关函数
function startWeeklyPreloadTimer() {
    // 清除之前的计时器
    if (weeklyPreloadTimer) {
        clearTimeout(weeklyPreloadTimer);
    }
    
    // 如果已经预加载过，直接返回
    if (weeklySongsPreloaded) {
        console.log('✅ 本周歌曲已预加载完成，无需重新预加载');
        return;
    }
    
    console.log('⏰ 启动本周歌曲预加载计时器 (10秒后开始预加载)...');
    
    // 设置10秒后预加载
    weeklyPreloadTimer = setTimeout(() => {
        preloadWeeklySongs();
    }, 10000);
}

function cancelWeeklyPreloadTimer() {
    if (weeklyPreloadTimer) {
        clearTimeout(weeklyPreloadTimer);
        weeklyPreloadTimer = null;
        console.log('⏹️ 本周歌曲预加载计时器已取消');
    }
}

function preloadWeeklySongs() {
    if (weeklySongsPreloaded) {
        console.log('✅ 本周歌曲已预加载完成，跳过重复预加载');
        return;
    }
    
    console.log('🚀 开始预加载本周歌曲的优先显示版本歌谱...');
    
    // 获取本周歌曲列表
    const weeklySongs = songsData.weeklySongs.songs;
    let loadedCount = 0;
    const totalSongs = weeklySongs.length;
    
    weeklySongs.forEach(item => {
        const category = songsData.categories[item.category];
        if (!category) return;
        
        const song = category.songs[item.id];
        if (!song) return;
        
        // 确定优先显示版本（贝司偏好无贝司版时回落吉他版）
        const preferredVersion = effectivePreferredVersion(song);

        // 可播谱进的是播放器而不是图片；补一份实际会显示的 JSON 谱预热。
        try {
            const baseEntry = (window.VP2UI && VP2UI.has(item.category, item.id))
                ? VP2UI.scoreFor(item.category, item.id) : null;
            if (baseEntry) {
                const vKey = versionCode(preferredVersion);
                const jsonEntry = (vKey && vKey !== 'o')
                    ? (VP2UI.versionScore(item.category, item.id, vKey) || baseEntry)
                    : baseEntry;
                if (jsonEntry && VP2UI.prefetchScore) {
                    VP2UI.prefetchScore(jsonEntry).then(ok => {
                        console.log(ok
                            ? `🎵 可播谱已预热: ${item.category} ${item.id} - ${song.title} (${preferredVersion}版本)`
                            : `⚠️ 可播谱预热失败: ${item.category} ${item.id} - ${song.title}`);
                    });
                }
            }
        } catch (e) {}
        
        let pageLoadCount = 0;
        const totalPages = song.pages;
        
        // 只为优先显示版本预加载所有页面
        for (let page = 1; page <= song.pages; page++) {
            const img = new Image();
            
            // 构建图片路径
            const base = `${item.category}_${item.id}_${song.title}`;
            
            let imagePath;
            if (preferredVersion === '原谱') {
                imagePath = `img/${item.category}/${base}_${page}.jpeg`;
            } else {
                imagePath = `img/${item.category}/${base}_${preferredVersion}_${page}.jpeg`;
            }
            
            img.onload = () => {
                pageLoadCount++;
                if (pageLoadCount === totalPages) {
                    loadedCount++;
                    console.log(`✅ 歌曲加载完成: ${item.category} ${item.id} - ${song.title} (${preferredVersion}版本, ${totalPages}页)`);
                    
                    if (loadedCount === totalSongs) {
                        weeklySongsPreloaded = true;
                        console.log(`🎉 本周歌曲优先显示版本预加载完成 (共${totalSongs}首歌曲)`);
                    }
                }
            };
            
            img.onerror = () => {
                pageLoadCount++;
                console.log(`❌ 歌曲加载失败: ${item.category} ${item.id} - ${song.title} (${preferredVersion}版本, 第${page}页)`);
                
                if (pageLoadCount === totalPages) {
                    loadedCount++;
                    console.log(`⚠️ 歌曲部分加载完成: ${item.category} ${item.id} - ${song.title} (${preferredVersion}版本, ${totalPages}页, 有加载失败的页面)`);
                    
                    if (loadedCount === totalSongs) {
                        weeklySongsPreloaded = true;
                        console.log(`🎉 本周歌曲优先显示版本预加载完成 (共${totalSongs}首歌曲)`);
                    }
                }
            };
            
            img.src = versionedImageUrl(imagePath);
        }
    });
}

// Toast 显示函数
function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 2000);
}

// 涂鸦相关元素
const doodleCanvas = document.getElementById('doodle-canvas');
const doodleEnterBtn = document.getElementById('doodleEnterBtn');
const doodleExitBtn = document.getElementById('doodleExitBtn');
const doodleClearBtn = document.getElementById('doodleClearBtn');
const doodleEraserBtn = document.getElementById('doodleEraserBtn');
const doodlePreviewCanvas = document.getElementById('doodle-preview-canvas');
let isDoodleMode = false;
let isDrawing = false;
let lastX = 0, lastY = 0;
let doodleKey = '';
let doodleColor = '#d32f2f'; // 红色
let doodleLineWidth = 3;
let isEraser = false;
const doodleUndoBtn = document.getElementById('doodleUndoBtn');
const doodleRedoBtn = document.getElementById('doodleRedoBtn');
let doodleUndoStack = [];
let doodleRedoStack = [];
let hasDrawn = false; // 新增：用于判断是否真的画了内容

// 同步canvas尺寸到图片
function syncDoodleCanvasSize() {
    if (!sheetImage.complete || sheetImage.naturalWidth === 0) return;
    // 最大分辨率
    const MAX_CANVAS_WIDTH = 875;
    const MAX_CANVAS_HEIGHT = 1400;
    let scale = Math.min(
        1,
        MAX_CANVAS_WIDTH / sheetImage.naturalWidth,
        MAX_CANVAS_HEIGHT / sheetImage.naturalHeight
    );
    // 缩放后的画布尺寸
    const canvasWidth = Math.round(sheetImage.naturalWidth * scale);
    const canvasHeight = Math.round(sheetImage.naturalHeight * scale);

    doodleCanvas.width = canvasWidth;
    doodleCanvas.height = canvasHeight;
    doodleCanvas.style.width = sheetImage.width + 'px';
    doodleCanvas.style.height = sheetImage.height + 'px';
    doodleCanvas.style.display = 'block'; // 始终显示
    doodleCanvas.style.pointerEvents = isDoodleMode ? 'auto' : 'none';
    // 预览canvas同步
    doodlePreviewCanvas.width = canvasWidth;
    doodlePreviewCanvas.height = canvasHeight;
    doodlePreviewCanvas.style.width = sheetImage.width + 'px';
    doodlePreviewCanvas.style.height = sheetImage.height + 'px';
    doodlePreviewCanvas.style.display = isDoodleMode ? 'block' : 'none';
    // 记录缩放比例
    doodleCanvas._scale = scale;
    // 重新加载本地涂鸦
    loadDoodleFromStorage();
}

// 监听窗口resize和图片加载
window.addEventListener('resize', syncDoodleCanvasSize);
sheetImage.addEventListener('load', syncDoodleCanvasSize);

// 涂鸦按钮逻辑
doodleEnterBtn.addEventListener('click', () => {
    isDoodleMode = true;
    document.body.classList.add('doodle-active');
    doodleCanvas.style.pointerEvents = 'auto';
    doodleEnterBtn.style.display = 'none';
    doodleExitBtn.style.display = 'inline-block';
    doodleClearBtn.style.display = 'inline-block';
    doodleEraserBtn.style.display = 'inline-block';
    doodleUndoBtn.style.display = 'inline-block';
    doodleRedoBtn.style.display = 'inline-block';
    doodleUndoStack = [];
    doodleRedoStack = [];
    saveDoodleState(); // 进入时保存初始状态
    updateUndoRedoButtons();
    isEraser = false;
    doodleEraserBtn.classList.remove('active');
    doodleEraserBtn.textContent = t('eraser');
    doodlePreviewCanvas.style.display = 'block';
    setDoodleRelatedButtonsDisabled(true);
    // 进入涂改模式时加载本地涂鸦
    loadDoodleFromStorage();
    // 禁用收藏按钮
    favoriteButton.disabled = true;
    favoriteButton.style.opacity = '0.4';
    showToast(t('penMode')); // 新增toast
});
doodleExitBtn.addEventListener('click', () => {
    isDoodleMode = false;
    document.body.classList.remove('doodle-active');
    doodleCanvas.style.pointerEvents = 'none';
    doodleEnterBtn.style.display = 'inline-block';
    doodleExitBtn.style.display = 'none';
    doodleClearBtn.style.display = 'none';
    doodleEraserBtn.style.display = 'none';
    doodleUndoBtn.style.display = 'none';
    doodleRedoBtn.style.display = 'none';
    doodlePreviewCanvas.style.display = 'none';
    isEraser = false;
    doodleEraserBtn.classList.remove('active');
    doodleEraserBtn.textContent = t('eraser');
    setDoodleRelatedButtonsDisabled(false);
    // 退出时保存涂鸦
    saveDoodleToStorage();
    // 恢复收藏按钮
    favoriteButton.disabled = false;
    favoriteButton.style.opacity = '';
});
doodleClearBtn.addEventListener('click', () => {
    const ctx = doodleCanvas.getContext('2d');
    ctx.clearRect(0, 0, doodleCanvas.width, doodleCanvas.height);
    // 清除本地保存
    clearDoodleStorage();
    // 清空撤回重做栈并保存空白状态
    doodleUndoStack = [];
    doodleRedoStack = [];
    saveDoodleState();
    updateUndoRedoButtons();
});
// 橡皮擦按钮逻辑
doodleEraserBtn.addEventListener('click', () => {
    isEraser = !isEraser;
    if (isEraser) {
        doodleEraserBtn.classList.add('active');
        doodleEraserBtn.textContent = t('pen');
        showToast(t('eraserMode')); // 新增toast
    } else {
        doodleEraserBtn.classList.remove('active');
        doodleEraserBtn.textContent = t('eraser');
        showToast(t('penMode')); // 新增toast
    }
});
// 设置涂改时禁用/恢复无关按钮
function setDoodleRelatedButtonsDisabled(disabled) {
    // 关闭按钮
    closeViewerButton.disabled = disabled;
    closeViewerButton.style.opacity = disabled ? '0.4' : '';
    // 翻页
    prevPageButton.style.pointerEvents = disabled ? 'none' : '';
    nextPageButton.style.pointerEvents = disabled ? 'none' : '';
    prevPageButton.style.opacity = disabled ? '0.3' : (currentState.currentPage > 1 ? '0.7' : '0.3');
    nextPageButton.style.opacity = disabled ? '0.3' : (currentState.currentPage < currentState.totalPages ? '0.7' : '0.3');
    // 歌曲导航
    prevSongButton.style.pointerEvents = disabled ? 'none' : '';
    nextSongButton.style.pointerEvents = disabled ? 'none' : '';
    prevSongButton.style.opacity = disabled ? '0.3' : (prevSongButton.classList.contains('disabled') ? '0.3' : '0.7');
    nextSongButton.style.opacity = disabled ? '0.3' : (nextSongButton.classList.contains('disabled') ? '0.3' : '0.7');
    // 版本切换
    versionToggleButton.disabled = disabled;
    versionToggleButton.style.opacity = disabled ? '0.4' : '';
    // 版本菜单
    versionButtonsContainer.style.pointerEvents = disabled ? 'none' : '';
    versionButtonsContainer.style.opacity = disabled ? '0.4' : '';
    // 全屏切换按钮
    fitModeBtn.disabled = disabled;
    fitModeBtn.style.opacity = disabled ? '0.4' : '';
}
// 生成当前图片的唯一key
function getDoodleKey() {
    if (!currentState.currentSong || !currentState.currentCategory) return '';
    let version = currentState.currentVersion || '原谱';
    let page = currentState.currentPage || 1;
    
    const baseIdentifier = `${currentState.currentCategory}_${currentState.currentSong.id}_${currentState.currentSong.title}`;

    return `doodle_${baseIdentifier}_${version}_${page}`;
}
// 保存canvas到localStorage
function saveDoodleToStorage() {
    doodleKey = getDoodleKey();
    if (!doodleKey) return;
    try {
        const data = doodleCanvas.toDataURL('image/png');
        localStorage.setItem(doodleKey, data);
    } catch (e) {}
}
// 加载canvas内容
function loadDoodleFromStorage() {
    doodleKey = getDoodleKey();
    if (!doodleKey) return;
    const ctx = doodleCanvas.getContext('2d');
    ctx.clearRect(0, 0, doodleCanvas.width, doodleCanvas.height);
    const data = localStorage.getItem(doodleKey);
    if (data) {
        const img = new window.Image();
        img.onload = function() {
            ctx.drawImage(img, 0, 0, doodleCanvas.width, doodleCanvas.height);
        };
        img.src = data;
    }
}
// 清除本地保存
function clearDoodleStorage() {
    doodleKey = getDoodleKey();
    if (!doodleKey) return;
    localStorage.removeItem(doodleKey);
}
// 每次翻页/切换版本/切换歌曲时加载涂鸦
function afterPageOrSongChange() {
    setTimeout(() => {
        loadDoodleFromStorage();
        doodleCanvas.style.pointerEvents = isDoodleMode ? 'auto' : 'none';
        doodleCanvas.style.display = 'block';
        // 重置撤回重做栈
        doodleUndoStack = [];
        doodleRedoStack = [];
        saveDoodleState();
        updateUndoRedoButtons();
    }, 100);
}
// 在loadImage后调用
const oldLoadImage = loadImage;
loadImage = function(page) {
    oldLoadImage(page);
    afterPageOrSongChange();
}
// 绘画事件
function getCanvasPos(e) {
    const rect = doodleCanvas.getBoundingClientRect();
    let x, y;
    let scale = doodleCanvas._scale || 1;
    if (e.touches) {
        x = (e.touches[0].clientX - rect.left) * (doodleCanvas.width / rect.width);
        y = (e.touches[0].clientY - rect.top) * (doodleCanvas.height / rect.height);
    } else {
        x = (e.clientX - rect.left) * (doodleCanvas.width / rect.width);
        y = (e.clientY - rect.top) * (doodleCanvas.height / rect.height);
    }
    return {x, y};
}
doodleCanvas.addEventListener('mousedown', function(e) {
    if (!isDoodleMode) return;
    isDrawing = true;
    hasDrawn = false;
    doodleRedoStack = [];
    updateUndoRedoButtons();
    const ctx = doodleCanvas.getContext('2d');
    if (isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = 20;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = doodleColor;
        ctx.lineWidth = doodleLineWidth;
    }
    const pos = getCanvasPos(e);
    lastX = pos.x; lastY = pos.y;
});
doodleCanvas.addEventListener('mousemove', function(e) {
    if (!isDoodleMode || !isDrawing) return;
    const ctx = doodleCanvas.getContext('2d');
    if (isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = 20;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = doodleColor;
        ctx.lineWidth = doodleLineWidth;
    }
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    const pos = getCanvasPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastX = pos.x; lastY = pos.y;
    hasDrawn = true; // 新增
});
doodleCanvas.addEventListener('mouseup', function(e) {
    if (!isDoodleMode) return;
    isDrawing = false;
    if (hasDrawn) {
        saveDoodleState();
        hasDrawn = false;
    }
});
doodleCanvas.addEventListener('mouseleave', function(e) {
    if (!isDoodleMode) return;
    isDrawing = false;
    if (hasDrawn) {
        saveDoodleState();
        hasDrawn = false;
    }
});
// 触摸
doodleCanvas.addEventListener('touchstart', function(e) {
    if (!isDoodleMode) return;
    isDrawing = true;
    hasDrawn = false; // 新增
    doodleRedoStack = []; // 关键：每次新画一笔时清空重做栈
    updateUndoRedoButtons();
    const ctx = doodleCanvas.getContext('2d');
    if (isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = 20;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = doodleColor;
        ctx.lineWidth = doodleLineWidth;
    }
    const pos = getCanvasPos(e);
    lastX = pos.x; lastY = pos.y;
    e.preventDefault();
}, {passive:false});
doodleCanvas.addEventListener('touchmove', function(e) {
    if (!isDoodleMode || !isDrawing) return;
    const ctx = doodleCanvas.getContext('2d');
    if (isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = 20;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = doodleColor;
        ctx.lineWidth = doodleLineWidth;
    }
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    const pos = getCanvasPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastX = pos.x; lastY = pos.y;
    hasDrawn = true; // 新增
    e.preventDefault();
}, {passive:false});
doodleCanvas.addEventListener('touchend', function(e) {
    if (!isDoodleMode) return;
    isDrawing = false;
    if (hasDrawn) {
        saveDoodleState();
        hasDrawn = false;
    }
    e.preventDefault();
}, {passive:false});
doodleCanvas.addEventListener('touchcancel', function(e) {
    if (!isDoodleMode) return;
    isDrawing = false;
    if (hasDrawn) {
        saveDoodleState();
        hasDrawn = false;
    }
    e.preventDefault();
}, {passive:false});

// 禁用方向键和点击乐谱外区域关闭
let doodleKeydownHandler = null;
let doodleViewerClickHandler = null;
function enableDoodleModeBlockers(enable) {
    if (enable) {
        // 禁用方向键
        doodleKeydownHandler = function(e) {
            if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Escape"].includes(e.key)) {
                e.stopPropagation();
                e.preventDefault();
            }
        };
        document.addEventListener('keydown', doodleKeydownHandler, true);
        // 禁用点击乐谱外区域关闭
        doodleViewerClickHandler = function(e) {
            if (e.target === viewerContent) {
                e.stopPropagation();
                e.preventDefault();
            }
        };
        viewerContent.addEventListener('click', doodleViewerClickHandler, true);
    } else {
        if (doodleKeydownHandler) document.removeEventListener('keydown', doodleKeydownHandler, true);
        if (doodleViewerClickHandler) viewerContent.removeEventListener('click', doodleViewerClickHandler, true);
    }
}
// 在涂改按钮切换时调用
doodleEnterBtn.addEventListener('click', () => { enableDoodleModeBlockers(true); });
doodleExitBtn.addEventListener('click', () => { enableDoodleModeBlockers(false); });

// 画笔/橡皮擦预览
function drawDoodlePreview(x, y) {
    const ctx = doodlePreviewCanvas.getContext('2d');
    ctx.clearRect(0, 0, doodlePreviewCanvas.width, doodlePreviewCanvas.height);
    if (!isDoodleMode) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4); // 45度

    if (isEraser) {
        // 橡皮擦：白色椭圆，灰色边框
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 6, 0, 0, 2 * Math.PI); // 长轴14，短轴6
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#888';
        ctx.stroke();
        // 画出橡皮擦的"斜切面"效果
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 6, 0, Math.PI * 0.1, Math.PI * 0.9);
        ctx.strokeStyle = '#bbb';
        ctx.stroke();
    } else {
        // 画笔：红色椭圆，深色边框
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 4, 0, 0, 2 * Math.PI); // 长轴10，短轴4
        ctx.fillStyle = '#d32f2f';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#a31515';
        ctx.stroke();
        // 画出笔尖的"高光"
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.ellipse(-2, -1, 3, 1.2, 0, 0, 2 * Math.PI);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }
    ctx.restore();
}
function clearDoodlePreview() {
    const ctx = doodlePreviewCanvas.getContext('2d');
    ctx.clearRect(0, 0, doodlePreviewCanvas.width, doodlePreviewCanvas.height);
}
// 鼠标预览
doodleCanvas.addEventListener('mousemove', function(e) {
    if (!isDoodleMode) return;
    const rect = doodleCanvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (doodleCanvas.width / rect.width);
    const y = (e.clientY - rect.top) * (doodleCanvas.height / rect.height);
    drawDoodlePreview(x, y);
});
doodleCanvas.addEventListener('mouseleave', function(e) {
    clearDoodlePreview();
});
doodleCanvas.addEventListener('mouseenter', function(e) {
    if (!isDoodleMode) return;
    const rect = doodleCanvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (doodleCanvas.width / rect.width);
    const y = (e.clientY - rect.top) * (doodleCanvas.height / rect.height);
    drawDoodlePreview(x, y);
});
// 触摸预览
doodleCanvas.addEventListener('touchmove', function(e) {
    if (!isDoodleMode) return;
    const rect = doodleCanvas.getBoundingClientRect();
    const x = (e.touches[0].clientX - rect.left) * (doodleCanvas.width / rect.width);
    const y = (e.touches[0].clientY - rect.top) * (doodleCanvas.height / rect.height);
    drawDoodlePreview(x, y);
}, {passive:false});
doodleCanvas.addEventListener('touchend', function(e) {
    clearDoodlePreview();
}, {passive:false});
doodleCanvas.addEventListener('touchcancel', function(e) {
    clearDoodlePreview();
}, {passive:false});

// 撤回/重做按钮事件
function restoreDoodleState(dataUrl, callback) {
    const ctx = doodleCanvas.getContext('2d');
    const img = new window.Image();
    img.onload = function() {
        ctx.clearRect(0, 0, doodleCanvas.width, doodleCanvas.height);
        ctx.drawImage(img, 0, 0, doodleCanvas.width, doodleCanvas.height);
        if (callback) callback();
    };
    img.src = dataUrl;
}

// 撤回
doodleUndoBtn.addEventListener('click', () => {
    if (doodleUndoStack.length > 1) {
        const last = doodleUndoStack.pop();
        doodleRedoStack.push(last);
        restoreDoodleState(doodleUndoStack[doodleUndoStack.length - 1], updateUndoRedoButtons);
    }
});
// 重做
doodleRedoBtn.addEventListener('click', () => {
    if (doodleRedoStack.length > 0) {
        const redoState = doodleRedoStack.pop();
        doodleUndoStack.push(redoState);
        restoreDoodleState(redoState, updateUndoRedoButtons);
    }
});

// 撤回/重做相关函数
function saveDoodleState() {
    try {
        doodleUndoStack.push(doodleCanvas.toDataURL());
        if (doodleUndoStack.length > 30) doodleUndoStack.shift(); // 限制栈大小
    } catch (e) {}
    updateUndoRedoButtons();
}
function updateUndoRedoButtons() {
    doodleUndoBtn.disabled = doodleUndoStack.length <= 1;
    doodleUndoBtn.style.opacity = doodleUndoBtn.disabled ? '0.3' : '0.9';
    doodleRedoBtn.disabled = doodleRedoStack.length === 0;
    doodleRedoBtn.style.opacity = doodleRedoBtn.disabled ? '0.3' : '0.9';
}

function showVersionModal() {
    const modal = document.getElementById('version-modal');
    const btnList = document.getElementById('modalVersionBtnList');
    const title = document.getElementById('modalVersionTitle');
    btnList.innerHTML = '';
    // 设置标题多语言
    title.textContent = t('selectPreferredVersion');
    // 填充所有版本为按钮
    getAllVersions().forEach(version => {
        const btn = document.createElement('button');
        btn.textContent = t(version, 'versions');
        btn.value = version;
        // 使用类而不是内联样式，方便为“原谱”添加特殊样式
        btn.className = 'modal-version-btn';
        // 如果是“原谱”，添加突出显示的类
        if (version === '原谱') {
            btn.classList.add('primary-version-btn');
        }
        btn.onclick = function() {
            currentState.preferredVersion = version;
            renderVersionPreference();
            hideVersionModal();
        };
        btnList.appendChild(btn);
    });
    modal.style.display = 'flex';
    // 禁止页面滚动和交互
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    document.body.addEventListener('wheel', preventScroll, { passive: false });
    document.body.addEventListener('touchmove', preventScroll, { passive: false });
    document.body.addEventListener('keydown', preventKeyScroll, true);
}
function hideVersionModal() {
    document.getElementById('version-modal').style.display = 'none';
    // 恢复页面滚动和交互
    document.body.style.overflow = '';
    document.body.style.touchAction = '';
    document.body.removeEventListener('wheel', preventScroll, { passive: false });
    document.body.removeEventListener('touchmove', preventScroll, { passive: false });
    document.body.removeEventListener('keydown', preventKeyScroll, true);
}
function preventScroll(e) { e.preventDefault(); }
function preventKeyScroll(e) {
    // 禁止方向键、空格、PageUp/PageDown等
    if ([32,33,34,35,36,37,38,39,40].includes(e.keyCode)) {
        e.preventDefault();
    }
}

document.getElementById('modalVersionBtnList').onclick = function() {
    const select = document.getElementById('versionSelect');
    currentState.preferredVersion = select.value;
    renderVersionPreference();
    hideVersionModal();
};

// 适应模式切换
const fitModeBtn = document.getElementById('fitModeBtn');
const fitModeIconExpand = document.getElementById('fitModeIconExpand');
const fitModeIconCollapse = document.getElementById('fitModeIconCollapse');
let isFitHeight = false;
fitModeBtn.addEventListener('click', function() {
    isFitHeight = !isFitHeight;
    updateSheetFitMode();
});
function updateSheetFitMode() {
    /* 适应高度时图片可能宽于屏幕，才给容器开启横向滚动；
       正常宽度适应时保持 visible，避免 iOS 首次纵向滑动被横向滚动层吞掉。 */
    const sheetWrap = sheetImage.closest('.sheet-container');
    if (isFitHeight) {
        sheetImage.style.width = 'auto';
        sheetImage.style.height = '100vh';
        sheetImage.style.maxWidth = 'unset';
        sheetImage.style.maxHeight = '100vh';
        fitModeIconExpand.style.display = 'none';
        fitModeIconCollapse.style.display = 'block';
        sheetImage.classList.add('fit-height-mode');
        if (sheetWrap) sheetWrap.classList.add('fit-height');
    } else {
        sheetImage.style.width = '100%';
        sheetImage.style.height = 'auto';
        sheetImage.style.maxWidth = '100%';
        sheetImage.style.maxHeight = 'unset';
        fitModeIconExpand.style.display = 'block';
        fitModeIconCollapse.style.display = 'none';
        sheetImage.classList.remove('fit-height-mode');
        if (sheetWrap) sheetWrap.classList.remove('fit-height');
    }
    // 画布同步
    syncDoodleCanvasSize();
}
// 每次图片加载后自动同步适应模式
sheetImage.addEventListener('load', updateSheetFitMode);
window.__vpLoadImage = loadImage;
window.__vpSetImageMode = function(on){
    currentState.v2ImageMode = !!on;
    if (on){ currentState.currentPage = 1; loadImage(1); updatePageIndicator(); }
};
