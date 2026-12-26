import { createHash } from 'node:crypto'
import gulp from 'gulp'
import KEYS from 'jsdom-global/keys.js'
import { gulpDom } from './gulpDom.mts'
import { renderHardwareSection } from './renderHardware.mts'
import { renderProjectsSections } from './renderProjects.mts'
import { withTemporaryGlobals } from './windowGlobals.mts'
import { contactPoints } from '../data/contactPoints.mjs'
import { desktops, servers } from '../data/hardware.mjs'
import { projectSections } from '../data/projects.mjs'
import type { DOMWindow } from 'jsdom'
import type { apply as ApplyFunction, ApplyOptions } from 'microdata-tooling'
import type { ContactPoint } from '../data/schema'
import type { SimpleIconBadge, ShieldIOStaticBadge } from 'shieldsio-elements'

function scriptHash(scriptText: string): string {
    return `'sha256-${createHash('sha256').update(scriptText, 'utf8').digest('base64')}'`;
}

function injectHomepageCsp(document: Document): void {
    const inlineScriptHashes = Array.from(document.querySelectorAll('script:not([src])'))
        .map((el) => el.textContent ?? '')
        .filter((text) => text.length > 0)
        .map(scriptHash);

    const scriptSrc = ["'self'", 'https://unpkg.com', ...inlineScriptHashes].join(' ');
    const policy = [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "connect-src 'self' https://api.dropinblog.com https://unpkg.com",
        "img-src 'self' https: data:",
        "style-src 'self' 'unsafe-inline' https://unpkg.com",
        "font-src 'self' https://unpkg.com data:",
        `script-src ${scriptSrc}`
    ].join('; ');

    const head = document.head;
    const existing = head.querySelector('meta[http-equiv="Content-Security-Policy"]');
    const meta = existing ?? document.createElement('meta');
    meta.setAttribute('http-equiv', 'Content-Security-Policy');
    meta.setAttribute('content', policy);
    if (!existing) {
        const charset = head.querySelector('meta[charset]');
        if (charset?.nextSibling) {
            head.insertBefore(meta, charset.nextSibling);
        } else {
            head.prepend(meta);
        }
    }
}

/**
 * Changes input HTML DOM.
 */
async function renderHtml(document: Document, window: DOMWindow): Promise<string | null | undefined> {
    const overrides: Record<string, unknown> = {};
    KEYS.forEach(function (key: string) {
        if (key in window) {
            overrides[key] = (window as any)[key];
        }
    });
    overrides['customElements'] = window.customElements;
    overrides['document'] = window.document;
    overrides['window'] = window;
    (window as any).console = global.console;

    await withTemporaryGlobals(global as Record<string, any>, overrides, async () => {
        const apply = (await import('microdata-tooling')).apply;
        await renderContactPoints(document, apply);
        renderHardware(document);
        renderProjects(document);
    });

    document.querySelector("meta[name=datetime]")!.setAttribute("content", new Date().toISOString());
    injectHomepageCsp(document);
    return undefined;
}

async function renderContactPoints(document: Document, apply: typeof ApplyFunction): Promise<void> {
    const icons: Record<string, any> = (await import('shieldsio-elements')).icons;

    const contactOptions: ApplyOptions = {
        typeHelpers: {
            "ContactPoint": function (data: any, element: Element) {
                const contact = data as ContactPoint | null;
                if (contact?.contactType) {
                    let widget: SimpleIconBadge | ShieldIOStaticBadge;
                    if (icons[contact.contactType]) {
                        widget = document.createElement("simpleicon-badge") as unknown as SimpleIconBadge;
                        widget.logo = contact.contactType;
                    } else {
                        widget = document.createElement("shieldio-badge") as unknown as ShieldIOStaticBadge;
                        widget.message = contact.contactType;
                    }
                    widget.badgeStyle = "for-the-badge";
                    (widget as unknown as HTMLElement).textContent = contact.contactType;
                    const link = document.createElement("a");
                    link.target = "_blank";
                    link.style.textDecoration = "none";
                    link.href = contact.url || "";
                    link.rel = "me noopener";
                    link.title = contact.contactType;
                    link.setAttribute("aria-label", contact.contactType);
                    link.appendChild(widget as unknown as Node);
                    element.appendChild(link);
                }

                return false;
            }
        }
    }

    const contactsElement = document.querySelector("section[itemprop=contactPoint]")!;
    apply(contactPoints, contactsElement, contactOptions);
    contactsElement.removeChild(contactsElement.querySelector("template")!);
}

function renderHardware(document: Document): void {
    renderHardwareSection(document, 'wa-tab-panel[name="hardware"] > section.desktops', desktops);
    renderHardwareSection(document, 'wa-tab-panel[name="hardware"] > section.servers', servers);
}

function renderProjects(document: Document): void {
    renderProjectsSections(document, 'wa-tab-panel[name="projects"]', projectSections);
}

/**
 * Modifies HTML to "render" content and then copies output to build folder.
 */
export function buildHtml(): NodeJS.ReadWriteStream {
    return gulp.src("src/*.htm").
        pipe(gulpDom(renderHtml)).
        pipe(gulp.dest("dist"));
}