import gulp from 'gulp'
import sourcemaps from 'gulp-sourcemaps'
import KEYS from 'jsdom-global/keys.js'
import { gulpDom } from './gulpDom.mts'
import { renderHardwareSection } from './renderHardware.mts'
import { renderProjectsSection } from './renderProjects.mts'
import { withTemporaryGlobals } from './windowGlobals.mts'
import { contactPoints } from '../data/contactPoints.mjs'
import { desktops, servers } from '../data/hardware.mjs'
import { projects } from '../data/projects.mjs'
import type { DOMWindow } from 'jsdom'
import type { apply as ApplyFunction, ApplyOptions } from 'microdata-tooling'
import type { ContactPoint } from '../data/schema'
import type { SimpleIconBadge, ShieldIOStaticBadge } from 'shieldsio-elements'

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
                    const link = document.createElement("a");
                    link.target = "_blank";
                    link.style.textDecoration = "none";
                    link.href = contact.url || ""
                    link.rel = "me noopener";
                    link.title = contact.contactType || "";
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
    renderProjectsSection(document, 'wa-tab-panel[name="projects"] > section.projects', projects);
}

/**
 * Modifies HTML to "render" content and then copies output to build folder.
 */
export function buildHtml(): NodeJS.ReadWriteStream {
    return gulp.src("src/*.htm").
        pipe(sourcemaps.init()).
        pipe(gulpDom(renderHtml)).
        pipe(sourcemaps.write(".")).
        pipe(gulp.dest("dist"));
}