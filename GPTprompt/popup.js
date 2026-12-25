/**
 * Popup 介面邏輯
 * 處理使用者介面互動和提示詞管理
 */

// DOM 元素
const searchInput = document.getElementById('searchInput');
const promptList = document.getElementById('promptList');
const emptyState = document.getElementById('emptyState');
const addPromptBtn = document.getElementById('addPromptBtn');
const editModal = document.getElementById('editModal');
const variableModal = document.getElementById('variableModal');
const closeModal = document.getElementById('closeModal');
const closeVariableModal = document.getElementById('closeVariableModal');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const fileInput = document.getElementById('fileInput');
const langBtn = document.getElementById('langBtn');
const loadDefaultBtn = document.getElementById('loadDefaultBtn');

// 當前編輯的提示詞 ID
let currentEditingId = null;
let currentInsertingPrompt = null;
let pendingVariableSelection = null;
let promptHighlightFrame = null;
let promptInputComposing = false;
let promptResizeObserver = null;
let allPrompts = [];
let activeCategory = '';
let sortMode = 'usage';
const LIST_PREFERENCES_STORAGE_KEY = 'promptListPreferences';
const isPageView = new URLSearchParams(location.search).get('view') === 'page';
const variableHistory = PromptUtils.createVariableHistory(chrome.storage.local);

/**
 * 初始化
 */
document.addEventListener('DOMContentLoaded', async () => {
  // 初始化語言設定
  await I18n.init();
  I18n.updatePageTranslations();

  document.body.classList.toggle('page-view', isPageView);
  sortMode = await loadSortMode();
  document.getElementById('sortSelect').value = sortMode;

  // 檢查是否是第一次使用，如果是則載入預設提示詞
  await initializeDefaultPrompts();

  await loadPrompts();
  setupEventListeners();
});

/**
 * 初始化預設提示詞（僅在第一次使用時）
 */
async function initializeDefaultPrompts() {
  try {
    const settings = await chrome.storage.local.get('defaultPromptsLoaded');
    const existingPrompts = await StorageManager.getAllPrompts();
    if (settings.defaultPromptsLoaded || existingPrompts.length > 0) return;

    const defaultPrompts = DefaultPrompts.getDefaultPrompts(I18n.currentLang);
    await StorageManager.importPrompts(JSON.stringify({ prompts: defaultPrompts }), true);
    await chrome.storage.local.set({ defaultPromptsLoaded: true });
  } catch (error) {
    console.error('Unable to initialize default prompts:', error);
  }
}

/**
 * 插入變數到文字區域
 */
function closeVariableCreator() {
  const creator = document.getElementById('variableCreator');
  creator.hidden = true;
  document.getElementById('variableName').value = '';
  document.getElementById('variableDefault').value = '';
  updateVariableCreatorPreview();
  pendingVariableSelection = null;
}

function renderHighlightedPromptContent(content) {
  const parts = VariableUtils.createHighlightedContentParts(content);
  const markup = parts.map(part => {
    if (part.type === 'text') return escapeHtml(part.text);
    return `<span class="variable-token-${part.type}">${escapeHtml(part.text)}</span>`;
  }).join('');

  return markup + (content.endsWith('\n') ? ' ' : '');
}

function updatePromptContentHighlight() {
  if (promptHighlightFrame !== null || promptInputComposing) return;
  promptHighlightFrame = requestAnimationFrame(() => {
    promptHighlightFrame = null;
    const textarea = document.getElementById('promptContent');
    const highlight = document.getElementById('promptContentHighlight');
    highlight.innerHTML = renderHighlightedPromptContent(textarea.value);
    syncPromptContentHighlightScroll();
  });
}

function fitPromptContentTextarea() {
  const textarea = document.getElementById('promptContent');
  const modalBody = textarea.closest('.modal-body');
  const modalScrollTop = modalBody?.scrollTop ?? 0;
  textarea.style.height = 'auto';
  const maxHeight = isPageView ? Math.max(320, Math.round(window.innerHeight * 0.55)) : 320;
  textarea.style.height = `${Math.min(textarea.scrollHeight + 2, maxHeight)}px`;
  if (modalBody) modalBody.scrollTop = modalScrollTop;
}

function syncPromptContentHighlightScroll() {
  const textarea = document.getElementById('promptContent');
  const highlight = document.getElementById('promptContentHighlight');
  highlight.style.width = `${textarea.clientWidth + 2}px`;
  highlight.style.height = `${textarea.clientHeight + 2}px`;
  highlight.scrollTop = textarea.scrollTop;
  highlight.scrollLeft = textarea.scrollLeft;
}

function renderVariableTag(variable) {
  const parts = VariableUtils.createVariableDisplayParts(variable);
  const label = parts.map(part => part.text).join('');

  if (!parts.length) return '';

  return `
    <span class="variable-tag" aria-label="${escapeHtml(label)}">
      ${parts.map(part => `<span class="variable-token-${part.type}">${escapeHtml(part.text)}</span>`).join('')}
    </span>
  `;
}

function updateVariableCreatorPreview() {
  const preview = document.getElementById('variablePreview');
  const name = document.getElementById('variableName').value;
  const defaultValue = document.getElementById('variableDefault').value;
  const markup = renderVariableTag({ name, defaultValue });

  preview.hidden = !markup;
  preview.innerHTML = markup;
}

function insertVariableToTextarea(name = '', defaultValue = '') {
  const textarea = document.getElementById('promptContent');
  const selectionStart = pendingVariableSelection?.start ?? textarea.selectionStart;
  const selectionEnd = pendingVariableSelection?.end ?? textarea.selectionEnd;
  const result = VariableUtils.insertVariable(
    textarea.value,
    selectionStart,
    selectionEnd,
    name,
    defaultValue
  );

  if (!result) return false;

  textarea.value = result.content;
  fitPromptContentTextarea();
  updatePromptContentHighlight();
  textarea.focus();
  textarea.setSelectionRange(result.selectionStart, result.selectionEnd);
  closeVariableCreator();
  return true;
}

function handleMarkVariable() {
  const textarea = document.getElementById('promptContent');
  const nameInput = document.getElementById('variableName');
  const defaultInput = document.getElementById('variableDefault');
  const draft = VariableUtils.createVariableDraft(
    textarea.value,
    textarea.selectionStart,
    textarea.selectionEnd
  );

  pendingVariableSelection = { start: draft.selectionStart, end: draft.selectionEnd };
  nameInput.value = draft.name;
  defaultInput.value = draft.defaultValue;
  document.getElementById('variableCreator').hidden = false;
  updateVariableCreatorPreview();
  (draft.name ? defaultInput : nameInput).focus();
}

function confirmVariableCreation() {
  const nameInput = document.getElementById('variableName');
  const defaultValue = document.getElementById('variableDefault').value;

  if (!insertVariableToTextarea(nameInput.value, defaultValue)) {
    nameInput.focus();
  }
}

/**
 * 設置事件監聽器
 */
function setupEventListeners() {
  // 語言切換
  langBtn.addEventListener('click', handleLanguageSwitch);

  // 載入預設提示詞
  loadDefaultBtn.addEventListener('click', handleLoadDefaultPrompts);

  // 搜尋
  searchInput.addEventListener('input', debounce(handleSearch, 300));

  // 新增提示詞
  addPromptBtn.addEventListener('click', () => openEditModal());

  // 模態框關閉
  closeModal.addEventListener('click', closeEditModal);
  closeVariableModal.addEventListener('click', closeVariableModalFunc);
  cancelBtn.addEventListener('click', closeEditModal);
  document.getElementById('cancelVariableBtn').addEventListener('click', closeVariableModalFunc);

  // 儲存提示詞
  saveBtn.addEventListener('click', handleSavePrompt);

  document.getElementById('markVariableBtn').addEventListener('click', handleMarkVariable);
  document.getElementById('confirmVariableCreation').addEventListener('click', confirmVariableCreation);
  document.getElementById('cancelVariableCreation').addEventListener('click', closeVariableCreator);
  document.getElementById('variableName').addEventListener('keydown', event => {
    if (event.key === 'Enter') confirmVariableCreation();
    if (event.key === 'Escape') closeVariableCreator();
  });
  document.getElementById('variableDefault').addEventListener('keydown', event => {
    if (event.key === 'Enter') confirmVariableCreation();
    if (event.key === 'Escape') closeVariableCreator();
  });
  document.getElementById('variableName').addEventListener('input', updateVariableCreatorPreview);
  document.getElementById('variableDefault').addEventListener('input', updateVariableCreatorPreview);
  const promptContent = document.getElementById('promptContent');
  promptContent.addEventListener('input', () => {
    fitPromptContentTextarea();
    updatePromptContentHighlight();
  });
  promptContent.addEventListener('compositionstart', () => { promptInputComposing = true; });
  promptContent.addEventListener('compositionend', () => {
    promptInputComposing = false;
    updatePromptContentHighlight();
  });
  promptContent.addEventListener('scroll', syncPromptContentHighlightScroll);
  if (typeof ResizeObserver !== 'undefined') {
    promptResizeObserver = new ResizeObserver(syncPromptContentHighlightScroll);
    promptResizeObserver.observe(promptContent);
  }

  // 分類篩選、排序、在新分頁開啟
  document.getElementById('categoryChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.category-chip');
    if (!chip) return;
    activeCategory = decodeURIComponent(chip.dataset.category || '');
    loadPrompts().then(() => {
      document.querySelector('.category-chip[aria-pressed="true"]')?.focus();
    });
  });
  document.getElementById('sortSelect').addEventListener('change', (e) => {
    sortMode = e.target.value;
    chrome.storage.local.set({ [LIST_PREFERENCES_STORAGE_KEY]: { sortMode } }).catch(() => {});
    loadPrompts();
  });
  document.getElementById('openInTabBtn').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('popup.html?view=page') });
    window.close();
  });

  // 匯出/匯入
  exportBtn.addEventListener('click', handleExport);
  importBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', handleImport);

  // 插入提示詞
  document.getElementById('insertPromptBtn').addEventListener('click', handleInsertPrompt);

  // 點擊模態框背景關閉
  editModal.addEventListener('click', (e) => {
    if (e.target === editModal) closeEditModal();
  });
  variableModal.addEventListener('click', (e) => {
    if (e.target === variableModal) closeVariableModalFunc();
  });
}

/**
 * 處理語言切換
 */
async function handleLanguageSwitch() {
  const newLang = I18n.currentLang === 'zh-TW' ? 'en' : 'zh-TW';
  await I18n.setLanguage(newLang);
  I18n.updatePageTranslations();

  // 重新載入提示詞列表（如果需要更新動態內容）
  await loadPrompts(searchInput.value);
}

/**
 * 獲取多語言訊息
 */
function getLocalizedMessage(zhMessage, enMessage) {
  return I18n.currentLang === 'zh-TW' ? zhMessage : enMessage;
}

/**
 * 處理載入預設提示詞
 */
async function handleLoadDefaultPrompts() {
  const browserLang = navigator.language || navigator.userLanguage || 'en';
  const isChineseBrowser = browserLang.startsWith('zh');
  let loadLang = I18n.currentLang;

  // 如果界面語言和瀏覽器語言不一致，詢問用戶
  const needAsk = (I18n.currentLang === 'zh-TW' && !isChineseBrowser) ||
                  (I18n.currentLang === 'en' && isChineseBrowser);

  if (needAsk) {
    const askMessage = getLocalizedMessage(
      '您的瀏覽器是英文，要載入英文版預設提示詞嗎？\n\n點擊「確定」載入英文版\n點擊「取消」載入中文版',
      'Your browser is Chinese, load Chinese prompts?\n\nOK = Chinese version\nCancel = English version'
    );
    const useEnglish = confirm(askMessage);
    loadLang = useEnglish ? 'en' : 'zh-TW';
  }

  const defaultPrompts = DefaultPrompts.getDefaultPrompts(loadLang);
  const langLabel = loadLang === 'zh-TW' ? getLocalizedMessage('中文版', 'Chinese') : getLocalizedMessage('英文版', 'English');
  const message = getLocalizedMessage(
    `要載入 ${defaultPrompts.length} 個預設提示詞嗎？(${langLabel})\n\n這不會刪除你現有的提示詞，會合併在一起。`,
    `Load ${defaultPrompts.length} default prompts? (${langLabel} version)\n\nThis will not delete your existing prompts, they will be merged.`
  );

  if (!confirm(message)) {
    return;
  }

  try {
    const existingPrompts = await StorageManager.getAllPrompts();

    const existingKeys = new Set(existingPrompts.map(prompt => `${prompt.name}\u0000${prompt.content}`));
    const newPrompts = defaultPrompts.filter(prompt =>
      !existingKeys.has(`${prompt.name}\u0000${prompt.content}`)
    );

    if (newPrompts.length === 0) {
      alert(getLocalizedMessage('所有預設提示詞都已經存在了！', 'All default prompts already exist!'));
      return;
    }

    await StorageManager.importPrompts(JSON.stringify({ prompts: newPrompts }), true);
    await chrome.storage.local.set({ defaultPromptsLoaded: true });

    await loadPrompts(searchInput.value);
    alert(getLocalizedMessage(
      `成功載入 ${newPrompts.length} 個預設提示詞！`,
      `Successfully loaded ${newPrompts.length} default prompts!`
    ));
  } catch (error) {
    alert(getLocalizedMessage('載入失敗，請重試', 'Load failed, please try again'));
  }
}

/**
 * 載入並顯示提示詞
 */
async function loadPrompts(query = searchInput.value) {
  try {
    allPrompts = await StorageManager.getAllPrompts();
    renderCategoryChips();
    const matches = PanelUtils.filterPrompts(allPrompts, query);
    const visible = PromptUtils.filterByCategory(matches, activeCategory);
    renderPrompts(PromptUtils.sortPrompts(visible, sortMode));
  } catch (error) {
    // 靜默處理
  }
}

async function loadSortMode() {
  try {
    const stored = await chrome.storage.local.get(LIST_PREFERENCES_STORAGE_KEY);
    const mode = stored[LIST_PREFERENCES_STORAGE_KEY]?.sortMode;
    return PromptUtils.SORT_MODES.includes(mode) ? mode : 'usage';
  } catch (_error) {
    return 'usage';
  }
}

function renderCategoryChips() {
  const container = document.getElementById('categoryChips');
  const categories = PromptUtils.getCategories(allPrompts);
  if (!categories.includes(activeCategory)) activeCategory = '';
  container.hidden = categories.length === 0;
  container.innerHTML = ['', ...categories].map(category => `
    <button type="button" class="category-chip" data-category="${encodeURIComponent(category)}" aria-pressed="${category === activeCategory}">
      ${escapeHtml(category || I18n.t('allCategories'))}
    </button>
  `).join('');
}

async function duplicatePrompt(prompt) {
  try {
    await StorageManager.savePrompt(PromptUtils.createDuplicateDraft(prompt, I18n.t('copySuffix')));
    await loadPrompts();
  } catch (_error) {
    alert(I18n.t('duplicateFailed'));
  }
}

/**
 * 渲染提示詞列表
 */
function renderPrompts(prompts) {
  promptList.innerHTML = '';

  if (prompts.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  prompts.forEach(prompt => {
    const card = createPromptCard(prompt);
    promptList.appendChild(card);
  });
}

function isLongPromptContent(content) {
  return content.length > 100 || content.split('\n').length > 3;
}

/**
 * 建立提示詞卡片
 */
function createPromptCard(prompt) {
  const card = document.createElement('div');
  card.className = 'prompt-card';
  card.dataset.id = prompt.id;

  const variables = VariableUtils.parseVariables(prompt.content);

  card.innerHTML = `
    <div class="prompt-card-header">
      <div>
        <div class="prompt-card-title">${escapeHtml(prompt.name)}</div>
        ${prompt.category ? `<span class="prompt-card-category">${escapeHtml(prompt.category)}</span>` : ''}
      </div>
      <div class="prompt-card-actions">
        <button class="duplicate-btn" title="${escapeHtml(I18n.t('duplicate'))}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
        </button>
        <button class="edit-btn" title="編輯">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="delete-btn" title="刪除">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
    <div class="prompt-card-content">${escapeHtml(prompt.content)}</div>
    ${isLongPromptContent(prompt.content) ? `
      <button type="button" class="card-expand-btn" aria-expanded="false">${I18n.t('expandContent')}</button>
    ` : ''}
    ${variables.length > 0 ? `
      <div class="prompt-card-footer">
        ${variables.map(renderVariableTag).join('')}
      </div>
    ` : ''}
  `;

  // 點擊卡片使用提示詞
  card.addEventListener('click', (e) => {
    if (!e.target.closest('.prompt-card-actions, .card-expand-btn')) {
      usePrompt(prompt);
    }
  });

  // 展開／收合完整內容
  card.querySelector('.card-expand-btn')?.addEventListener('click', (e) => {
    const button = e.currentTarget;
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    card.querySelector('.prompt-card-content').classList.toggle('is-expanded', expanded);
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = I18n.t(expanded ? 'collapseContent' : 'expandContent');
  });

  // 建立副本
  card.querySelector('.duplicate-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    duplicatePrompt(prompt);
  });

  // 編輯按鈕
  card.querySelector('.edit-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    openEditModal(prompt);
  });

  // 刪除按鈕
  card.querySelector('.delete-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    deletePrompt(prompt.id);
  });

  return card;
}

/**
 * 開啟編輯模態框
 */
function openEditModal(prompt = null) {
  currentEditingId = prompt ? prompt.id : null;

  document.getElementById('modalTitle').textContent = prompt ? I18n.t('editPromptTitle') : I18n.t('addPromptTitle');
  closeVariableCreator();
  document.getElementById('promptName').value = prompt ? prompt.name : '';
  document.getElementById('promptCategory').value = prompt ? (prompt.category || '') : '';
  document.getElementById('promptContent').value = prompt
    ? VariableUtils.normalizeVariableTokens(prompt.content)
    : '';

  editModal.style.display = 'flex';
  fitPromptContentTextarea();
  updatePromptContentHighlight();
  document.getElementById('promptName').focus();
}

/**
 * 關閉編輯模態框
 */
function closeEditModal() {
  closeVariableCreator();
  editModal.style.display = 'none';
  currentEditingId = null;
}

/**
 * 關閉變數輸入模態框
 */
function closeVariableModalFunc() {
  variableModal.style.display = 'none';
  currentInsertingPrompt = null;
}

/**
 * 儲存提示詞
 */
async function handleSavePrompt() {
  const name = document.getElementById('promptName').value.trim();
  const category = document.getElementById('promptCategory').value.trim();
  const content = VariableUtils.normalizeVariableTokens(
    document.getElementById('promptContent').value.trim()
  );

  if (!name || !content) {
    alert(I18n.t('fillRequired'));
    return;
  }

  const prompt = {
    name,
    category,
    content
  };

  if (currentEditingId) {
    prompt.id = currentEditingId;
  }

  try {
    await StorageManager.savePrompt(prompt);
    closeEditModal();
    await loadPrompts(searchInput.value);
  } catch (error) {
    alert(I18n.t('saveFailed'));
  }
}

/**
 * 刪除提示詞
 */
async function deletePrompt(id) {
  if (!confirm(I18n.t('confirmDelete'))) {
    return;
  }

  try {
    await StorageManager.deletePrompt(id);
    await variableHistory.remove(id);
    await loadPrompts(searchInput.value);
  } catch (error) {
    alert(I18n.t('deleteFailed'));
  }
}

/**
 * 使用提示詞
 */
async function usePrompt(prompt) {
  const variables = VariableUtils.parseVariables(prompt.content);

  if (variables.length === 0) {
    // 沒有變數，直接插入
    const inserted = await insertToPage(prompt.content);
    if (inserted) await StorageManager.incrementUsageCount(prompt.id);
  } else {
    // 有變數，顯示輸入框
    currentInsertingPrompt = prompt;
    showVariableModal(variables);
  }
}

/**
 * 顯示變數輸入模態框
 */
function showVariableModal(variables) {
  const container = document.getElementById('variableInputs');
  container.innerHTML = '';

  variables.forEach((variable, index) => {
    const div = document.createElement('div');
    div.className = 'form-group';

    const label = document.createElement('label');
    // A textarea keeps the line breaks of pasted reports and transcripts.
    const input = document.createElement('textarea');
    input.rows = 1;
    input.id = `var-${index}`;
    input.dataset.variable = variable.name;
    input.dataset.defaultValue = variable.defaultValue || '';
    input.placeholder = I18n.t('enterVariable', { variable: variable.name });
    input.value = variable.defaultValue || '';
    label.htmlFor = input.id;
    label.textContent = variable.name;

    div.append(label, input);
    container.appendChild(div);
  });

  // 功能1：使用事件委託，在 container 上監聽 Enter 鍵
  container.onkeydown = function(e) {
    if (PanelUtils.isSubmitKey(e)) {
      e.preventDefault();
      handleInsertPrompt();
    }
  };

  variableModal.style.display = 'flex';
  const firstInput = container.querySelector('textarea');
  if (firstInput) firstInput.focus();

  // 帶入上次填寫的變數值（使用者已經開始輸入的欄位不覆蓋）
  const prompt = currentInsertingPrompt;
  variableHistory.load(prompt.id).then(remembered => {
    if (currentInsertingPrompt !== prompt) return;
    const merged = PromptUtils.mergeVariableValues(variables, remembered);
    container.querySelectorAll('textarea').forEach(input => {
      if (input.value === input.dataset.defaultValue) input.value = merged[input.dataset.variable];
    });
  });
}

/**
 * 處理插入提示詞
 */
async function handleInsertPrompt() {
  if (!currentInsertingPrompt) return;

  const inputs = document.querySelectorAll('#variableInputs textarea');
  const values = new Map();

  for (const input of inputs) {
    const variable = input.dataset.variable;
    const value = input.value.trim();
    const defaultValue = input.dataset.defaultValue;
    if (!value && !defaultValue) {
      alert(I18n.t('fillVariable', { variable }));
      input.focus();
      return;
    }
    values.set(variable, value || defaultValue);
  }

  const finalContent = StorageManager.replaceVariables(currentInsertingPrompt.content, values);
  const inserted = await insertToPage(finalContent);
  if (!inserted) return;
  await variableHistory.save(currentInsertingPrompt.id, values);
  await StorageManager.incrementUsageCount(currentInsertingPrompt.id);
  closeVariableModalFunc();
}

/**
 * 使用備用方式複製到剪貼簿
 */
function copyWithFallback(content) {
  const textarea = document.createElement('textarea');
  textarea.value = content;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);
  return copied;
}

/**
 * 複製內容到剪貼簿
 */
async function insertToPage(content) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(content);
    } else if (!copyWithFallback(content)) {
      throw new Error('Clipboard copy failed.');
    }
    showCopySuccess(getLocalizedMessage('已複製到剪貼簿！', 'Copied to clipboard!'));
    return true;
  } catch (error) {
    alert(getLocalizedMessage('複製失敗，請重試', 'Copy failed, please try again'));
    return false;
  }
}
/**
 * 顯示複製成功提示
 */
function showCopySuccess(message) {
  // 建立提示元素
  const toast = document.createElement('div');
  toast.className = 'copy-toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  // 動畫顯示
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  // 1秒後關閉 popup；完整管理頁保持開啟，只移除提示
  setTimeout(() => {
    if (isPageView) toast.remove();
    else window.close();
  }, 1000);
}

/**
 * 搜尋處理
 */
async function handleSearch(e) {
  await loadPrompts(e.target.value);
}

/**
 * 匯出提示詞
 */
async function handleExport() {
  try {
    const jsonData = await StorageManager.exportPrompts();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatgpt-prompts-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    alert(I18n.t('exportFailed'));
  }
}

/**
 * 匯入提示詞
 */
async function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    alert(I18n.t('importFailed'));
    fileInput.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = async (event) => {
    try {
      const result = await StorageManager.importPrompts(event.target.result, true);
      const messageKey = result.libraryId ? 'libraryImportSuccess' : 'importSuccess';
      alert(I18n.t(messageKey, result));
      await loadPrompts();
      fileInput.value = ''; // 清空文件輸入
    } catch (error) {
      alert(I18n.t('importFailed'));
    }
  };
  reader.readAsText(file);
}

/**
 * 防抖函數
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * HTML 轉義
 */
function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

window.addEventListener('unload', () => {
  promptResizeObserver?.disconnect();
  if (promptHighlightFrame !== null) cancelAnimationFrame(promptHighlightFrame);
});
