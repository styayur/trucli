import { defineBackground } from 'wxt/utils/define-background';
import { browser } from 'wxt/browser';
import { openCarsi, openWebvpn } from '../core/browser';
import { registerMenus } from '../core/menus';

export default defineBackground(() => {
  registerMenus(browser, openWebvpn, openCarsi);
});
