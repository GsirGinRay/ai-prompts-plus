const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'GPTprompt');
const content = fs.readFileSync(path.join(root, 'content.js'), 'utf8');
const background = fs.readFileSync(path.join(root, 'background.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'content.css'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

test('quick access button cannot submit a host form by default', () => {
  assert.match(content, /createElement\('button'\);\s*button\.type = 'button';\s*button\.id = 'prompt-manager-quick-btn'/);
  assert.match(content, /event\.preventDefault\(\);\s*event\.stopPropagation\(\);/);
});
test('selector configuration keeps a distinct entry for every supported platform', () => {
  const selectorConfig = content.slice(
    content.indexOf('const PLATFORM_SELECTORS ='),
    content.indexOf('function detectPlatform')
  );
  const platformEntries = selectorConfig.match(/\[PLATFORMS\.(?:CHATGPT|CLAUDE|GEMINI|GROK)\]:/g) || [];
  assert.equal(platformEntries.length, 4);
  ['CHATGPT', 'CLAUDE', 'GEMINI', 'GROK'].forEach(platform => {
    assert.ok(selectorConfig.includes(`[PLATFORMS.${platform}]:`));
  });
});

test('platform selector lookup fails safely and restores the 2.0.6 composer placement', () => {
  assert.doesNotMatch(content, /PLATFORM_SELECTORS\[platform\]\.inputContainer/);
  assert.match(content, /PLATFORM_SELECTORS\[platform\]\?\.inputContainer \|\| \[\]/);
  assert.match(content, /function insertButtonForChatGPT\(button\) \{[\s\S]*composerForm\.insertBefore\(button, composerForm\.firstElementChild\)/);
  assert.match(content, /function insertButtonForClaude\(button\) \{[\s\S]*container\.insertBefore\(button, container\.firstElementChild\)/);
  assert.match(content, /function insertButtonForGemini\(button\) \{[\s\S]*inputArea\.parentElement\.insertBefore\(button, inputArea\)/);
  assert.match(content, /function insertButtonForGrok\(button\) \{[\s\S]*queryBar\.insertBefore\(button, queryBar\.firstElementChild\)/);
});
test('all prompt actions insert for review and never trigger host submission', () => {
  assert.doesNotMatch(content, /insertAndSend|prompt-send-btn|sendImmediately/);
  assert.doesNotMatch(content, /clickSendButton|findScopedSendButton|new KeyboardEvent/);
  assert.match(content, /async function performPromptAction\(content\)[\s\S]*PanelUtils\.runPromptAction/);
  assert.match(content, /prompt-insert-btn[\s\S]*insertPrompt/);
});
test('contenteditable insertion always synchronizes an input event', () => {
  assert.match(content, /if \(!inserted\) \{[\s\S]*?selection\.addRange\(range\);\s*\}\s*dispatchComposerInput\(composer, content\);/);
});

test('debounced search captures the input value before shadow event retargeting', () => {
  // The debounced callback reads the search element itself, never the retargeted event.target.
  assert.match(content, /function getSearchQuery\(\) \{\s*const queryValue = String\(getPanelElement\('#prompt-search'\)\?\.value \|\| ''\);/);
  assert.match(content, /searchDebounceTimer = window\.setTimeout\(\(\) => \{\s*visiblePromptCount = 100;\s*refreshPromptList\(getFilteredPrompts\(\)\);/);
  assert.doesNotMatch(content, /setTimeout\(\(\) => \{\s*let query = event\.target\.value/);
});
test('prompt mutations invalidate preload cache and storage sync preserves search', () => {
  assert.match(content, /function loadPromptsData\(force = false\)/);
  assert.match(content, /if \(force\) promptsLoadPromise = null/);
  assert.ok((content.match(/await loadPromptsData\(true\)/g) || []).length >= 3);
  assert.match(content, /function refreshPromptListForCurrentSearch\(\) \{[\s\S]*getPanelElement\('#prompt-search'\)/);
  assert.ok((content.match(/refreshPromptListForCurrentSearch\(\)/g) || []).length >= 6);
  assert.match(content, /chrome\.storage\.onChanged[\s\S]*refreshPromptListForCurrentSearch\(\)/);
});
test('prompt data preloads before the first panel click', () => {
  assert.match(content, /let promptsLoadPromise = null/);
  assert.match(content, /function loadPromptsData\(force = false\)/);
  assert.match(content, /async function init\(\) \{[\s\S]*loadPromptsData\(\)/);
  assert.match(content, /async function createPromptPanel\(\) \{[\s\S]*await loadPromptsData\(\)/);
});
test('non-essential promotion lookup does not block the initial panel render', () => {
  const createPanelSource = content.slice(content.indexOf('async function createPromptPanel()'), content.indexOf('function findFirstMatch'));
  const mountIndex = createPanelSource.indexOf('PanelUtils.mountPanel(promptPanel, promptPanelRoot)');
  const promoIndex = createPanelSource.indexOf('loadPromoBannerWhenReady(promptPanel)');
  assert.ok(mountIndex >= 0 && promoIndex > mountIndex);
  assert.doesNotMatch(createPanelSource.slice(0, mountIndex), /await shouldShowPromoBanner\(\)/);
  assert.match(content, /function loadPromoBannerWhenReady\(panel\)[\s\S]*shouldShowPromoBanner\(\)\.then/);
});
test('panel stylesheet host preloads while hidden without display none deferral', () => {
  assert.match(content, /function ensurePromptPanelHost\(\)/);
  assert.match(content, /function scheduleInitialButtonCreation\(\) \{[\s\S]*ensurePromptPanelHost\(\)/);
  assert.match(content, /promptPanelHost\.style\.visibility = 'hidden'/);
  assert.match(content, /function showPromptPanelHost\(\)[\s\S]*visibility = 'visible'/);
  assert.doesNotMatch(content, /promptPanelHost\.style\.display = 'none'/);
  assert.match(content, /promptPanelRoot\.appendChild\(stylesheet\)/);
});
test('prompt data UI is isolated in a closed shadow root', () => {
  assert.match(content, /attachShadow\(\{ mode: 'closed' \}\)/);
  assert.match(content, /PanelUtils\.mountPanel\(promptPanel, promptPanelRoot\)/);
});

test('content and popup prompt writes go through the background queue', () => {
  assert.doesNotMatch(content, /chrome\.storage\.local\.(?:get|set)\([^\n]*prompts/);
  assert.match(background, /let promptOperationQueue = Promise\.resolve\(\)/);
  assert.match(background, /PromptStore\.applyOperation/);
});

test('panel positioning does not subscribe to page scroll or mutation geometry', () => {
  assert.match(content, /promptPanelHost\.style\.top = '16px'/);
  assert.match(content, /promptPanelHost\.style\.right = '16px'/);
  assert.doesNotMatch(content, /addEventListener\('scroll', schedulePromptPanelPosition/);
});

test('initial composer button injection waits until hydration is complete', () => {
  assert.match(content, /let buttonInjectionReady = false/);
  assert.match(content, /window\.addEventListener\('load', scheduleInitialButtonCreation/);
  assert.match(content, /window\.setTimeout\(\(\) => \{[\s\S]*buttonInjectionReady = true;[\s\S]*retryCreateButton\(\);[\s\S]*\}, 750\)/);
  assert.match(content, /scheduleButtonRecovery[\s\S]*if \(!buttonInjectionReady\) return/);
});
test('2.0.6 composer placement keeps the new click-safety protections', () => {
  assert.match(content, /button\.type = 'button'/);
  assert.match(content, /button\.addEventListener\('pointerdown', event => \{[\s\S]*event\.preventDefault\(\);[\s\S]*event\.stopPropagation\(\)/);
  assert.match(content, /applyCenteredButtonStyle\(button/);
  assert.doesNotMatch(content, /function positionComposerOverlayButton/);
  assert.doesNotMatch(content, /insertComposerOverlayButton/);
  assert.match(content, /function scheduleInitialButtonCreation\(\) \{[\s\S]*ensurePromptPanelHost\(\);[\s\S]*retryCreateButton\(\)/);
  assert.doesNotMatch(content, /async function init\(\) \{\s*ensurePromptPanelHost\(\)/);
});
test('button and preload host recovery cover all matched platforms within one second', () => {
  assert.match(content, /setInterval\(scheduleButtonRecovery, 750\)/);
  assert.match(content, /scheduleButtonRecovery[\s\S]*ensurePromptPanelHost\(\)/);
  assert.match(content, /!document\.getElementById\('ai-prompts-plus-panel-host'\)/);
  assert.equal((content.match(/new MutationObserver/g) || []).length, 1);
});

test('promotion link suppresses opener and referrer data', () => {
  assert.match(content, /rel="noopener noreferrer" referrerpolicy="no-referrer"/);
});

test('manifest keeps the minimal permission and exposes only local panel CSS', () => {
  assert.deepEqual(manifest.permissions, ['storage']);
  assert.equal(manifest.version, '2.1.0');
  assert.deepEqual(manifest.web_accessible_resources[0].resources, ['content.css']);
  assert.ok(manifest.content_scripts[0].js.includes('storage.js'));
});

test('shadow host hit testing does not leak panel clicks into the AI composer', () => {
  assert.match(
    content,
    /promptPanelHost\.style\.width = panelExpanded\s*\? 'min\(960px, calc\(100vw - 32px\)\)'\s*: 'min\(480px, calc\(100vw - 32px\)\)'/
  );
  assert.match(css, /\.prompt-panel\s*\{[^}]*position: relative;[^}]*pointer-events: auto;/s);
});

test('logged-out ChatGPT grid composer keeps the prompt button above the composer box', () => {
  const chatgptInserter = content.slice(
    content.indexOf('function insertButtonForChatGPT'),
    content.indexOf('function insertButtonForGemini')
  );
  assert.match(
    chatgptInserter,
    /getComputedStyle\(composerForm\)\.display === 'grid'[\s\S]*composerForm\.parentElement\.insertBefore\(button, composerForm\)/
  );
});

test('panel lets users read whole prompts without opening the editor', () => {
  assert.match(content, /class="prompt-item-expand" aria-expanded="false"/);
  assert.match(content, /contentElement\.textContent = expanded \? prompt\.content/);
  assert.match(content, /class="prompt-action-preview prompt-variable-full-preview"/);
  assert.match(content, /fullPreview\.textContent = VariableUtils\.replaceVariables\(prompt\.content, values\)/);
  assert.match(content, /chrome\.storage\.local\.set\(\{ \[PANEL_EXPANDED_STORAGE_KEY\]: panelExpanded \}\)/);
});

test('Alt+P command toggles the panel through the background service', () => {
  assert.equal(manifest.commands['toggle-prompt-panel'].suggested_key.default, 'Alt+P');
  assert.match(content, /request\.action === 'togglePromptPanel'[\s\S]*togglePromptPanel\(\);/);
});

test('panel offers category filters, sorting, duplicates, and remembered variables', () => {
  assert.ok(manifest.content_scripts[0].js.indexOf('prompt-utils.js') < manifest.content_scripts[0].js.indexOf('content.js'));
  assert.match(content, /PromptUtils\.sortPrompts\(prompts, sortMode\)/);
  assert.match(content, /PromptUtils\.filterByCategory\(matches, activeCategory\)/);
  assert.match(content, /class="prompt-item-duplicate"/);
  assert.match(content, /variableHistory\.load\(prompt\.id\)/);
  assert.match(content, /await variableHistory\.save\(promptId, values\)/);
  assert.match(css, /\.prompt-panel-search input \{\s*width: 100%;\s*box-sizing: border-box;/);
});

test('the panel can be driven from the keyboard and keeps line breaks in pasted values', () => {
  assert.match(content, /loadPromoBannerWhenReady\(promptPanel\);\s*searchInput\.focus\(\);/);
  assert.match(content, /\[firstPrompt\] = PromptUtils\.sortPrompts\(getFilteredPrompts\(\), sortMode\)/);
  assert.match(content, /const input = document\.createElement\('textarea'\)/);
  assert.match(content, /PanelUtils\.isSubmitKey\(e\)/);
});

test('Claude and Grok keep the prompt button outside the composer box', () => {
  assert.match(content, /function insertButtonForClaude\(button\) \{[\s\S]*?closest\('fieldset'\)[\s\S]*?insertButtonAbove\(button, composerBox\)/);
  assert.match(content, /function insertButtonForGrok\(button\) \{[\s\S]*?closest\('form'\)[\s\S]*?insertButtonAbove\(button, composerForm\)/);
});
