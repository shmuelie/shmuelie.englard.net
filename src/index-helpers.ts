/**
 * Parse the `p` (post slug) query parameter from a URL search string.
 * @param search The `location.search` string (e.g. `?p=my-post`).
 * @returns The slug if present, otherwise `null`.
 */
export function parsePostSlug(search: string): string | null {
    return new URLSearchParams(search).get("p");
}

/**
 * If a `?p=<slug>` query parameter is present and a blog element exists, activate
 * the blog tab and hand the slug off to the element via its `current-slug`
 * attribute.
 * @param search The `location.search` string to parse.
 * @param blogElement The `blog-element` to update, or `null` if none is present.
 * @param activateBlogTab Callback invoked to switch the UI to the blog tab.
 * @returns The slug that was applied, or `null` when nothing was done.
 */
export function openBlogPostFromQuery(
    search: string,
    blogElement: Element | null,
    activateBlogTab: () => void
): string | null {
    const postSlug = parsePostSlug(search);
    if (postSlug && blogElement) {
        activateBlogTab();
        blogElement.setAttribute("current-slug", postSlug);
        return postSlug;
    }
    return null;
}

export type ColorTheme = "light" | "dark";

export function applyTheme(root: HTMLElement, theme: ColorTheme): void {
    const isDark = theme === "dark";
    root.classList.toggle("wa-dark", isDark);
    root.classList.toggle("wa-light", !isDark);
    root.style.colorScheme = theme;
}

function getDefaultStorage(): Pick<Storage, "getItem" | "setItem"> | null {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

export function initThemeToggle(
    button: HTMLButtonElement | null,
    root: HTMLElement = document.documentElement,
    storage?: Pick<Storage, "getItem" | "setItem"> | null
): void {
    if (!button) {
        return;
    }

    const resolvedStorage = storage === undefined ? getDefaultStorage() : storage;

    const syncButton = () => {
        const isDark = root.classList.contains("wa-dark");
        const label = isDark ? "Switch to light mode" : "Switch to dark mode";
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-pressed", String(isDark));
        button.title = label;
    };

    syncButton();

    button.addEventListener("click", () => {
        const nextTheme: ColorTheme = root.classList.contains("wa-dark") ? "light" : "dark";
        applyTheme(root, nextTheme);
        try {
            resolvedStorage?.setItem("theme", nextTheme);
        } catch {
            // Ignore storage errors (e.g. private browsing restrictions).
        }
        syncButton();
    });

    if (typeof window.matchMedia === "function") {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
            syncButton();
        });
    }
}
