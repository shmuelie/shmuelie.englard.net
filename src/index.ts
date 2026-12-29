import 'https://unpkg.com/@awesome.me/webawesome@3.16.0/dist/components/tab-group/tab-group.js'
import 'https://unpkg.com/@awesome.me/webawesome@3.16.0/dist/components/tab/tab.js'
import 'https://unpkg.com/@awesome.me/webawesome@3.16.0/dist/components/tab-panel/tab-panel.js'
import 'https://unpkg.com/@awesome.me/webawesome@3.16.0/dist/components/card/card.js'
import 'https://unpkg.com/@awesome.me/webawesome@3.16.0/dist/components/spinner/spinner.js'
import 'https://unpkg.com/@awesome.me/webawesome@3.16.0/dist/components/icon/icon.js'
import { register } from 'https://unpkg.com/hashed-es6@2.0.0'
import { initThemeToggle, openBlogPostFromQuery } from './index-helpers.js'
import './blog/BlogElement.js'

// Load decorative Shields.io badge components non-blockingly so a CDN failure
// cannot prevent theme controls, tab routing, or blog deep-links from booting.
import('https://unpkg.com/shieldsio-elements@1.1.2').catch(() => {});

initThemeToggle(document.querySelector<HTMLButtonElement>("#theme-toggle"));

const skipLink = document.querySelector<HTMLAnchorElement>("a.skip-link");
const mainContent = document.querySelector<HTMLElement>("#main-content");
if (skipLink && mainContent) {
    skipLink.addEventListener("click", function (e: MouseEvent) {
        e.preventDefault();
        mainContent.focus();
    });
}

const rootTabs = document.querySelector("wa-tab-group")!;
// Ensure the scrollable tab-group body is explicitly keyboard-focusable across
// browsers (including Safari and older browsers that do not auto-focus scroll
// containers) so keyboard-only users can scroll tab content with Arrow/Page keys.
customElements.whenDefined("wa-tab-group").then(async function () {
    await (rootTabs as any).updateComplete;
    const body = rootTabs.shadowRoot?.querySelector<HTMLElement>('[part~="body"]');
    if (body) {
        body.tabIndex = 0;
        body.setAttribute("role", "region");
        body.setAttribute("aria-label", "Tab content");
    }
});
const updateRootTabsState = register({
    ["rootTabs"]: rootTabs.getAttribute("active") ?? ""
}, function (values: Record<string, any>) {
    const active = values['rootTabs'];
    if (active) {
        (rootTabs as any).active = active;
    }
});
rootTabs.addEventListener("wa-tab-show", function (e: Event) {
    const detail = (e as CustomEvent).detail;
    if (detail?.name) {
        updateRootTabsState({
            ["rootTabs"]: detail.name
        });
    }
});

openBlogPostFromQuery(
    window.location.search,
    document.querySelector("blog-element"),
    function () {
        (rootTabs as any).active = "blog";
        updateRootTabsState({ ["rootTabs"]: "blog" });
    }
);