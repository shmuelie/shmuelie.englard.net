import type { SoftwareSourceCode } from '../data/schema';

export interface ProjectSection {
    id: string;
    title: string;
    description?: string;
    projects: SoftwareSourceCode[];
}

function resolveImageUrl(image: SoftwareSourceCode['image']): string | null {
    if (typeof image === 'string') {
        const trimmed = image.trim();
        return trimmed.length > 0 ? trimmed : null;
    }
    if (image && typeof image === 'object' && !Array.isArray(image)) {
        const candidate = (image as { contentUrl?: unknown; url?: unknown }).contentUrl
            ?? (image as { url?: unknown }).url;
        if (typeof candidate === 'string') {
            const trimmed = candidate.trim();
            return trimmed.length > 0 ? trimmed : null;
        }
    }
    return null;
}

function renderProjectCard(document: Document, project: SoftwareSourceCode): HTMLElement {
    const card = document.createElement('wa-card');
    card.setAttribute('itemscope', '');
    card.setAttribute('itemtype', 'https://schema.org/SoftwareSourceCode');

    const imageUrl = resolveImageUrl(project.image);
    if (imageUrl) {
        const img = document.createElement('img');
        img.setAttribute('slot', 'media');
        img.setAttribute('itemprop', 'image');
        img.src = imageUrl;
        img.alt = '';
        img.setAttribute('loading', 'lazy');
        img.setAttribute('decoding', 'async');
        card.appendChild(img);
    }

    const projectName = typeof project.name === 'string' ? project.name.trim() : '';

    const heading = document.createElement('h3');
    heading.setAttribute('itemprop', 'name');
    heading.textContent = projectName;
    card.appendChild(heading);

    if (project.description) {
        const description = document.createElement('p');
        description.setAttribute('itemprop', 'description');
        description.textContent = project.description as string;
        card.appendChild(description);
    }

    if (project.url) {
        const link = document.createElement('a');
        link.setAttribute('slot', 'footer');
        link.setAttribute('itemprop', 'url');
        link.href = project.url as string;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'View project';
        if (projectName) {
            link.setAttribute('aria-label', `View project: ${projectName}`);
        }
        card.appendChild(link);
    }

    return card;
}

export function renderProjectsSections(
    document: Document,
    panelSelector: string,
    sections: ProjectSection[]
): void {
    const panel = document.querySelector(panelSelector)!;
    const seenIds = new Set<string>();

    for (const sectionData of sections) {
        if (sectionData.projects.length === 0) {
            continue;
        }

        const id = sectionData.id.trim();
        if (!id || seenIds.has(id)) {
            throw new Error(`Project section id must be unique and non-empty: "${sectionData.id}"`);
        }
        seenIds.add(id);

        const headingId = `projects-${id}`;
        const section = document.createElement('section');
        section.className = 'projects-section';
        section.setAttribute('aria-labelledby', headingId);

        const heading = document.createElement('h2');
        heading.id = headingId;
        heading.textContent = sectionData.title;
        section.appendChild(heading);

        if (sectionData.description) {
            const description = document.createElement('p');
            description.className = 'section-description';
            description.textContent = sectionData.description;
            section.appendChild(description);
        }

        const grid = document.createElement('div');
        grid.className = 'projects-grid';
        for (const project of sectionData.projects) {
            grid.appendChild(renderProjectCard(document, project));
        }
        section.appendChild(grid);

        panel.appendChild(section);
    }
}
