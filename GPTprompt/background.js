/** Background service worker: serializes every prompt collection operation. */
importScripts('prompt-store.js', 'default-prompts.js');

let promptOperationQueue = Promise.resolve();

chrome.runtime.onInstalled.addListener(async details => {
  if (details.reason === 'install') await enqueuePromptOperation(initializeStorage);
});

/** Seed the starter prompts at install time so the in-page panel is never empty on first use. */
async function initializeStorage() {
  const stored = await chrome.storage.local.get(['prompts', 'language', 'defaultPromptsLoaded']);
  const language = stored.language || (chrome.i18n.getUILanguage().startsWith('zh') ? 'zh-TW' : 'en');
  const prompts = Array.isArray(stored.prompts) ? stored.prompts : [];
  const updates = { language, prompts };

  if (!prompts.length && !stored.defaultPromptsLoaded) {
    const jsonData = JSON.stringify({ prompts: DefaultPrompts.getDefaultPrompts(language) });
    updates.prompts = PromptStore.applyOperation([], 'prompt.import', { jsonData }, {
      generateId: generatePromptId
    }).prompts;
    updates.defaultPromptsLoaded = true;
  }
  await chrome.storage.local.set(updates);
}

function enqueuePromptOperation(operation) {
  const pending = promptOperationQueue.then(operation, operation);
  promptOperationQueue = pending.catch(() => undefined);
  return pending;
}

function generatePromptId() {
  const randomPart = typeof crypto?.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 11);
  return `prompt_${Date.now()}_${randomPart}`;
}

async function handlePromptRequest(action, payload) {
  const stored = await chrome.storage.local.get('prompts');
  const prompts = Array.isArray(stored.prompts) ? stored.prompts : [];
  if (action === 'prompt.list') return prompts;

  const operation = PromptStore.applyOperation(prompts, action, payload, {
    generateId: generatePromptId
  });
  await chrome.storage.local.set({ prompts: operation.prompts });
  return operation.result;
}

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (typeof request?.action !== 'string' || !request.action.startsWith('prompt.')) {
    return undefined;
  }

  enqueuePromptOperation(() => handlePromptRequest(request.action, request.payload || {}))
    .then(data => sendResponse({ success: true, data }))
    .catch(error => sendResponse({
      success: false,
      error: error instanceof Error ? error.message : 'Prompt operation failed.'
    }));
  return true;
});

chrome.commands.onCommand.addListener(async command => {
  if (command !== 'toggle-prompt-panel') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  // Pages without the content script (e.g. chrome:// tabs) have no receiver; ignore them.
  chrome.tabs.sendMessage(tab.id, { action: 'togglePromptPanel' }).catch(() => {});
});
