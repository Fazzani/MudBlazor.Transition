window.previewPreferences = {
    isDark: () => !document.cookie.split('; ').includes('preview-theme=light'),
    setDark: dark => {
        document.cookie = `preview-theme=${dark ? 'dark' : 'light'}; Path=/; Max-Age=31536000; SameSite=Lax`;
    },
    setLanguage: language => {
        const culture = encodeURIComponent(`c=${language}|uic=${language}`);
        document.cookie = `.AspNetCore.Culture=${culture}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
};
