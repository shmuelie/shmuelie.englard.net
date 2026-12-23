import type { SoftwareSourceCode } from '../data/schema';

export function renderProjectsSection(
    document: Document,
    sectionSelector: string,
    data: SoftwareSourceCode[]
): void {
    const section = document.querySelector(sectionSelector)!;
    const container = section.querySelector('div')!;
    const template = container.querySelector('template');

    for (const project of data) {
        const card = document.createElement('wa-card');
        card.setAttribute('itemscope', '');
        card.setAttribute('itemtype', 'https://schema.org/SoftwareSourceCode');

        const heading = document.createElement('h2');
        heading.setAttribute('itemprop', 'name');
        heading.textContent = (project.name as string) ?? '';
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
            link.setAttribute('aria-label', `View project: ${project.name}`);
            card.appendChild(link);
        }

        container.appendChild(card);
    }

    if (template) {
        container.removeChild(template);
    }
}
