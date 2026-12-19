import WebApp from '@twa-dev/sdk';

export function initializeTelegram(): { isTelegram: boolean; displayName: string } {
  try {
    WebApp.ready();
    WebApp.expand();
    WebApp.setHeaderColor('#25104d');
    WebApp.setBackgroundColor('#160b2d');
    WebApp.enableClosingConfirmation();

    const user = WebApp.initDataUnsafe?.user;
    const displayName = user?.first_name
      ? [user.first_name, user.last_name].filter(Boolean).join(' ')
      : 'Adventurer';

    return { isTelegram: Boolean(WebApp.initData), displayName };
  } catch (error) {
    console.warn('Telegram WebApp SDK unavailable; running in browser preview.', error);
    return { isTelegram: false, displayName: 'Adventurer' };
  }
}
